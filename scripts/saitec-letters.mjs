import fs from 'node:fs'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import draco3d from 'draco3dgltf'
import { FontLoader } from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'

const WORD = 'SAITEC', H = 1.4474, D = 0.46, GAP = 0.14
const font = new FontLoader().parse(JSON.parse(fs.readFileSync('scripts/fonts/helvetiker_bold.typeface.json', 'utf8')))
const make = (ch) => { const g = new TextGeometry(ch, { font, size: 1, depth: 1, curveSegments: 5, bevelEnabled: false }); g.computeBoundingBox(); return g }
const ref = make('T'); const s = H / (ref.boundingBox.max.y - ref.boundingBox.min.y)
const letters = [...WORD].map(ch =>
{
    const g = make(ch).toNonIndexed(); const b = g.boundingBox
    g.translate(-(b.max.x + b.min.x) / 2, -(ref.boundingBox.max.y + ref.boundingBox.min.y) / 2, -0.5)
    g.scale(s, s, D); g.computeVertexNormals(); g.computeBoundingBox()
    return { g, w: g.boundingBox.max.x - g.boundingBox.min.x, h: g.boundingBox.max.y - g.boundingBox.min.y }
})
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() })
for(const [input, output] of [[process.argv[2], 'static/areas/areas.glb'], [process.argv[3], 'static/areas/areas-compressed.glb']])
{
    const doc = await io.read(input)
    const nodes = doc.getRoot().listNodes().filter(n => n.getName().startsWith('refLettersPhysicalDynamic')).sort((a, b) => a.getTranslation()[0] - b.getTranslation()[0])
    const first = nodes[0].getTranslation(), last = nodes[nodes.length - 1].getTranslation()
    const center = [(first[0] + last[0]) / 2, first[1], (first[2] + last[2]) / 2]
    const len = Math.hypot(last[0] - first[0], last[2] - first[2]), dir = [(last[0] - first[0]) / len, (last[2] - first[2]) / len]
    const total = letters.reduce((a, l) => a + l.w, 0) + GAP * (letters.length - 1)
    const buffer = doc.getRoot().listBuffers()[0]
    let cursor = -total / 2
    console.log(output, 'letters found', nodes.length, 'span', len.toFixed(2), 'word width', total.toFixed(2))
    nodes.forEach((node, i) =>
    {
        if(i >= letters.length) { node.listChildren().forEach(c => c.dispose()); node.dispose(); return }
        const l = letters[i], prim = node.getMesh().listPrimitives()[0]
        const uv = prim.getAttribute('TEXCOORD_0').getElement(0, [])
        const count = l.g.attributes.position.count
        const uvs = new Float32Array(count * 2); for(let k = 0; k < count; k++) { uvs[k * 2] = uv[0]; uvs[k * 2 + 1] = uv[1] }
        prim.setIndices(null)
        prim.setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(l.g.attributes.position.array)).setBuffer(buffer))
        prim.setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(new Float32Array(l.g.attributes.normal.array)).setBuffer(buffer))
        prim.setAttribute('TEXCOORD_0', doc.createAccessor().setType('VEC2').setArray(uvs).setBuffer(buffer))
        const offset = cursor + l.w / 2; cursor += l.w + GAP
        node.setTranslation([center[0] + dir[0] * offset, center[1] + (l.g.boundingBox.max.y + l.g.boundingBox.min.y) / 2 * 0, center[2] + dir[1] * offset])
        const cuboid = node.listChildren()[0]
        cuboid.setTranslation([0, (l.g.boundingBox.max.y + l.g.boundingBox.min.y) / 2, 0]).setScale([l.w, l.h, D])
    })
    await io.write(output, doc)
    console.log(' written', fs.statSync(output).size)
}
