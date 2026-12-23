// Entirely procedural Hong Kong streetscape. Each strip of the raised lettering is
// constructed from the same stroke outline as the exported TrueType glyph.
import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import {
  studio,
  paint,
  fitCamera,
  ink,
  v3,
  atScreen,
  glow,
  rng,
  studioLights,
  handleOrbit,
} from './workshop.js'
import { glyph, hull, letterMeshData } from './glyphs.js'
import { row } from './sign.js'
import { grad, clamp, rect, label, dot, line, prepare, reduce } from '../ui.js'
const W = 800,
  H = 405,
  ySign = 5.4
const styles = [
  {
    case: '#095651',
    rim: '#b9965d',
    edge: '#ff7951',
    inner: '#ffe4a0',
    front: '#ffe8b6',
    side: '#da6a3c',
    ground: '#073236',
    glow: '#ffb557',
  },
  {
    case: '#ac3a27',
    rim: '#835338',
    edge: '#a43624',
    inner: '#bb4431',
    front: '#a32c1c',
    side: '#59231e',
    ground: '#ffeac7',
    glow: '#f6d7ac',
  },
  {
    case: '#146149',
    rim: '#b1baa1',
    edge: '#c7efcc',
    inner: '#b6dec0',
    front: '#f8f5df',
    side: '#a8bd9c',
    ground: '#0b624e',
    glow: '#b1eaa6',
  },
]
function glowMap(color) {
  return paint(128, 128, (c) => glow(c, 64, 64, 64, color)).tex
}
// A shallow wet-road reflection stays attached to the actual sign as the
// lettering, perspective and light change. The surface also covers the far kerb.
function streetSurface(s) {
  const road = new Reflector(new T.PlaneGeometry(112, 49.6), {
    textureWidth: 720,
    textureHeight: 366,
    multisample: 0,
    clipBias: 0.002,
  })
  if (
    !s.renderer.extensions.has('EXT_color_buffer_float') &&
    !s.renderer.extensions.has('EXT_color_buffer_half_float')
  ) {
    road.getRenderTarget().texture.type = T.UnsignedByteType
  }
  const m = road.material
  m.vertexShader = m.vertexShader
    .replace('uniform mat4 textureMatrix;', 'uniform mat4 textureMatrix; varying vec2 lane;')
    .replace('vUv = textureMatrix', 'lane = position.xy; vUv = textureMatrix')
  m.fragmentShader = m.fragmentShader
    .replace(
      'uniform vec3 color;',
      `
   uniform vec3 color;
   varying vec2 lane;
   float dotGrit(vec2 x) {
     vec3 p=fract(x.xyx * vec3(.1031,.11369,.13787));
     p+=dot(p,p.yzx+19.19);
     return fract((p.x+p.y)*p.z);
   }
  `,
    )
    .replace(
      /vec4 base = texture2DProj[^}]+?(?=#include <tonemapping_fragment>)/,
      `
    vec2 uv=vUv.xy/vUv.w;
    float grit=dotGrit(floor(lane*vec2(6.,18.)));
    float fine=dotGrit(floor(lane*36.));
    float pool=.5+.25*cos(lane.x*2.+lane.y*1.1)+.15*sin(lane.y*7.3+lane.x);
    vec2 w=vec2(.005*(fine-.5),.045*(grit-.5)+.036*(fine-.5));
    vec3 sheen=texture2D(tDiffuse,uv+w).rgb*.48;
    sheen+=texture2D(tDiffuse,uv+w.yx*.42).rgb*.3;
    sheen+=texture2D(tDiffuse,uv-w*.68).rgb*.22;
    vec3 dark=vec3(.018,.032,.051)*(.72+.5*fine);
    gl_FragColor=vec4(dark+sheen*(.084+.18*grit+.21*pool),1.);
  `,
    )
  road.rotation.x = -Math.PI / 2
  road.position.set(0, -0.301, 29.33)
  s.scene.add(road)
  return road
}
function facade(s) {
  const g = s.group()
  const { box, rod, pane, tube, ball, torus } = s
  const r = rng(8273)
  const brown = '#714434',
    stone = '#c7b390',
    ivory = '#fff3c6',
    light = ink('#ffda94')
  const steel = new T.MeshStandardMaterial({ color: '#779198', roughness: 0.3, metalness: 0.66 })
  const dark = '#233b48',
    jade = '#1e6c67',
    night = '#162129'
  const whites = ['#ffe9a6', '#ffca87', '#9ad5f4', '#83f1ea', '#ff9882', '#6cbbd7'].map((h) => ink(h))
  const warm = glowMap('#ffbd5483')
  function litPane(x, y, z, w, h, col) {
    const m = new T.MeshBasicMaterial({
      map: col || warm,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
    pane(g, m, x, y, z, w, h)
  }
  const windowMap = paint(720, 520, (c, w, h) => {
    rect(c, 0, 0, w, h, 1, grad(c, 0, h, '#14283c', '#554740', '#a86138'))
    for (let i = 0; i < 18; i++) {
      const x = i * 60 + 12
      rect(c, x, 110 - r() * 35, 5, 178, 1, '#f8e8cf19')
    }
    for (let i = 0; i < 30; i++) {
      rect(c, r() * w, 150 + r() * h, 9 + 13 * r(), 18 + 20 * r(), 1, '#ffdb8141')
    }
    for (let j = 0; j < 5; j++) {
      const x = 94 + j * 139,
        y = 100 + r() * 82
      glow(c, x, y, 116, '#ffb15088')
      rect(c, x - 2, 0, 4, y, 1, '#101515')
      rect(c, x - 27, y - 12, 55, 26, 5, '#733e23')
      rect(c, x - 23, y, 46, 12, 8, '#fff8ae')
    }
    for (let i = 0; i < 10; i++) {
      c.fillStyle = i % 3 ? '#f5fffe18' : '#9ceada17'
      c.beginPath()
      c.moveTo(i * 125, 0)
      c.lineTo(i * 125 + 42, 0)
      c.lineTo(i * 125 - 110, h)
      c.lineTo(i * 125 - 180, h)
      c.fill()
    }
  }).tex
  const tile = paint(140, 160, (c, w, h) => {
    c.fillStyle = '#617374'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 8; j++) {
        c.fillStyle = ['#ad9c80', '#c4ba9d', '#bba98b', '#cec4ad'][Math.floor(r() * 4)]
        c.fillRect(20 * i, 20 * j, 19, 19)
        c.fillStyle = '#fffbee42'
        c.fillRect(20 * i, 20 * j, 19, 1.6)
      }
  }).tex
  tile.wrapS = tile.wrapT = T.RepeatWrapping
  tile.repeat.set(10, 17)
  for (let j = -3; j <= 3; j++) {
    const x = j * 10.95
    const col = [jade, brown, '#325878', '#90472d', '#557569', '#394c65', '#773840'][j + 3]
    box(g, col, x, 10, -2, 10.93, 20, 3.6)
    const tiled = pane(g, tile, x, 11.5, -0.15, 10.87, 16, true)
    tiled.material.color.set(!j ? '#f4f1d9' : col)
    box(g, dark, x, 2.04, -0.16, 10.6, 4.18, 0.62)
    pane(g, windowMap, x, 2, 0.192, 10.32, 3.85)
    for (let k = 0; k < 8; k++)
      box(g, k === 4 ? ivory : steel, x - 4.91 + 1.407 * k, 2.04, 0.246, 0.097, 3.88, 0.105)
    box(g, steel, x, 0.2, 0.28, 10.72, 0.35, 0.22)
    box(g, steel, x, 2.85, 0.28, 10.61, 0.097, 0.12)
    box(g, stone, x, 4.03, 0.35, 11, 0.21, 1.1)
    for (let floor = 0; floor < 4; floor++) {
      const y = 8.1 + 3.16 * floor
      box(g, stone, x, y + 1.48, 0.27, 10.92, 0.23, 1.15)
      for (let k = 0; k < 4; k++) {
        const xx = x + (k - 1.5) * 2.55
        box(g, dark, xx, y, 0.012, 2.32, 1.99, 0.23)
        const lightWindow = r() < 0.47
        const glass = lightWindow
          ? whites[Math.floor(r() * 3)]
          : ['#183244', '#244257', '#143142'][Math.floor(r() * 3)]
        for (let i = 0; i < 3; i++) {
          box(g, glass, xx - 0.714 + 0.715 * i, y, 0.126, 0.675, 1.82, 0.015)
          if (lightWindow && r() < 0.5)
            box(g, stone, xx - 0.714 + 0.715 * i, y + 0.43, 0.156, 0.673, 0.92, 0.029)
        }
        box(g, steel, xx, y + 0.46, 0.196, 2.28, 0.052, 0.08)
        box(g, steel, xx, y - 0.81, 0.2, 2.52, 0.11, 0.19)
        if (r() < 0.5) {
          box(g, stone, xx + 0.64, y - 0.74, 0.52, 1.04, 0.69, 0.85)
          box(g, '#39404a', xx + 0.64, y - 0.72, 0.97, 0.81, 0.44, 0.07)
          for (let k1 = -2; k1 <= 2; k1++)
            box(g, '#c2b8a7', xx + 0.64, y - 0.72 + 0.078 * k1, 1.017, 0.84, 0.035, 0.025)
        }
      }
      if (j === 0 || j === -1) {
        for (const y1 of [y - 0.5, y - 0.06])
          rod(g, steel, v3(x - 5.39, y1, 1.04), v3(x + 5.35, y1, 1.04), 0.047)
        for (let i = 0; i < 44; i++) box(g, steel, x - 5.36 + i * 0.25, y - 0.69, 1.05, 0.033, 1.36, 0.04)
      }
    }
    box(g, '#406363', x - 5.26, 2.05, 0.472, 0.45, 4.13, 1.35)
    for (let i = 0; i < 2; i++) tube(g, steel, x + 4.9 + i * 0.23, 6, 0.37, 0.072, 12)
    if (j) {
      box(g, dark, x, 5, 0.52, 10.45, 1.8, 1.63)
      const strip = whites[(j + 5) % 6]
      for (let y of [4.33, 5.69]) box(g, strip, x, y, 1.38, 10.32, 0.076, 0.1)
      for (let i = -3; i <= 3; i++) {
        box(g, strip, x + i * 1.21, 5.21, 1.42, 0.74, 0.12, 0.12)
        box(g, strip, x + i * 1.21, 4.84, 1.42, 0.53, 0.084, 0.11)
      }
    }
  }
  // Ribbed awning, curved valance and a glowing line along its underside.
  const canvas = '#eed8ae'
  for (let i = 0; i < 28; i++) {
    const x = -5.12 + i * 0.38,
      col = i % 2 ? '#14736d' : canvas
    box(g, col, x, 3.63, 1.269, 0.384, 0.061, 2.27).rotation.x = 0.303
    box(g, col, x, 3.14, 2.32, 0.389, 0.32, 0.075)
    const disk = tube(g, col, x, 2.991, 2.315, 0.191, 0.08, 0.191, 20)
    disk.rotation.x = Math.PI / 2
  }
  box(g, light, 0, 3.21, 2.264, 10.55, 0.047, 0.036)
  // Counter, booths, street menu, vintage shop shutters.
  for (let i = -3; i <= 3; i++) {
    box(g, ivory, i * 1.36, 0.858, 0.45, 1.17, 0.092, 0.69)
    box(g, brown, i * 1.36, 0.48, 0.43, 0.086, 0.82, 0.15)
    box(g, jade, i * 1.36 - 0.5, 0.62, 0.59, 0.26, 0.81, 0.38)
    if (i % 2) {
      ball(g, light, i * 1.36, 2.3, 0.31, 0.105)
      litPane(i * 1.36, 2.32, 0.76, 2, 1.66)
    }
  }
  for (let i = 0; i < 2; i++) {
    const x = 4.49 - i * 0.06
    box(g, '#99633c', x, 0.779, 1.95, 0.94, 1.38, 0.079).rotation.x = -0.18
    box(g, night, x, 0.808, 2.024, 0.815, 1.19, 0.041).rotation.x = -0.18
    for (let j = 0; j < 4; j++)
      box(g, light, x, 1.11 - 0.167 * j, 2.036 + 0.031 * j, 0.61 - j * 0.035, 0.039, 0.059)
  }
  for (const sign of [-1, 1]) {
    const x = sign * 6.1,
      col = sign === -1 ? ink('#e86d71') : ink('#66e7da')
    box(g, night, x, 6.6, 2.72, 1.19, 5.66, 0.38, 0.098)
    for (let a of [-1, 1]) box(g, col, x + a * 0.521, 6.6, 2.93, 0.04, 5.51, 0.038)
    for (let i = 0; i < 4; i++) {
      torus(g, col, x, 4.76 + i * 1.18, 2.949, 0.328, 0.037)
      box(g, col, x, 4.76 + i * 1.18, 2.947, 0.49, 0.033, 0.11).rotation.z = sign * 0.7
    }
    const gtex = glowMap(sign === -1 ? '#ff336638' : '#48ffeb33')
    litPane(x, 6.6, 3.1, 3.7, 8.25, gtex)
  }
  // Kerb, pools of reflected light, road markings and a double tram rail.
  box(g, '#888484', 0, -0.167, 1.92, 78, 0.32, 4.99)
  box(g, '#957354', 0, -0.18, 4.45, 78, 0.31, 0.16)
  box(g, '#273745', 0, -0.442, 27, 112, 0.25, 47)
  for (let i = 0; i < 2; i++) box(g, '#ecb72e', 0, -0.296, 4.93 + i * 0.29, 78, 0.014, 0.13)
  for (let i = 0; i < 4; i++)
    box(g, steel, 0, -0.296, 7.76 + Math.floor(i / 2) * 3.3 + (i % 2) * 1.27, 78, 0.032, 0.094)
  for (let j = 0; j < 11; j++) box(g, '#fff1c7', -1 - j * 0.81, -0.29, 6.41, 0.4, 0.023, 2.7)
  for (let j = 0; j < 13; j++) {
    const x = -19 + 3.26 * j
    tube(g, steel, x, 0.48, 4.231, 0.056, 1.04)
    tube(g, ivory, x, 0.9, 4.23, 0.075, 0.17)
    if (j < 12) rod(g, steel, v3(x, 0.81, 4.23), v3(x + 3.26, 0.81, 4.23), 0.047)
  }
  for (let i = 0; i < 90; i++) {
    const x = r() * 43 - 21
    box(
      g,
      i % 3 === 0 ? ink('#526473') : ink('#896445'),
      x,
      -0.287,
      5 + r() * 6,
      0.2 + r() * 0.8,
      0.008,
      r() * 0.045,
    )
  }
  // Balcony wiring along the neighbouring tong lau.
  for (const [y, z] of [
    [8.8, 2.04],
    [9.19, 1.98],
    [10.5, 2.15],
  ]) {
    let prev
    for (let i = 0; i < 17; i++) {
      let next = v3(-18 + i * 2, y + 0.63 * Math.cos(i * 0.72), z)
      if (prev) rod(g, dark, prev, next, 0.029, 6)
      prev = next
    }
  }
  s.batch(g)
  return g
}

export function shopWindow(canvas, getState, repaint) {
  const s = studio(1600, 810, { repaint })
  if (!s) return null
  studioLights(s.scene, 0.64)
  const { key, hemi } = s.lights(0x667fcf, 0x864b48, 0.84, 1.32)
  key.position.set(-8, 24, 24)
  facade(s)
  const road = streetSurface(s)
  const amber = new T.PointLight(0xffae55, 22, 9, 1.66)
  amber.position.set(0, 3.06, 2.4)
  s.scene.add(amber)
  const fill = new T.PointLight(0x42ffd4, 15, 11, 1.77)
  fill.position.set(4.23, 5.4, 2.87)
  s.scene.add(fill)
  const ruby = new T.PointLight(0xff4633, 19, 10, 1.52)
  ruby.position.set(-5.4, 6.62, 3.17)
  s.scene.add(ruby)
  const lights = s.group(s.scene, 0, ySign, 1.36)
  const metal = (color) => new T.MeshStandardMaterial({ color, roughness: 0.27, metalness: 0.48 })
  const base = metal('#005e56'),
    border = metal('#cc9951'),
    side = metal('#e96923'),
    face = ink('#fff7ca')
  face.side = side.side = T.DoubleSide
  const edge = ink('#ff8964'),
    edge2 = ink('#ffeea5')
  s.box(lights, base, 0, 0, -0.46, 10.58, 2.97, 1.37, 0.146)
  s.box(lights, border, 0, 0, 0.119, 10.39, 2.816, 0.45, 0.175)
  s.box(lights, base, 0, 0, 0.218, 10.27, 2.67, 0.345, 0.14)
  const field = paint(1800, 450)
  const layer = s.pane(lights, field.tex, 0, 0, 0.408, 10.04, 2.51)
  layer.material.depthWrite = true
  layer.material.transparent = false
  const vertical = (x, col) => s.box(lights, col, x, 0, 0.443, 0.04, 2.26, 0.061, 0.018)
  for (const sign of [-1, 1]) {
    vertical(sign * 4.949, edge)
    s.box(lights, edge, 0, 1.171 * sign, 0.443, 9.9, 0.032, 0.047, 0.016)
    s.box(lights, edge2, 0, 1.079 * sign, 0.433, 9.75, 0.018, 0.033)
    for (let j = 0; j < 2; j++) {
      s.ball(lights, edge2, sign * 4.842, j ? 1.02 : -1.02, 0.473, 0.053, 1, 1, 9)
      s.box(lights, base, sign * 3.7, j ? 0.68 : -0.68, -1.168, 0.159, 0.165, 1.87)
    }
  }
  for (let i = -8; i <= 8; i++) {
    s.ball(lights, edge2, i * 0.602, -1.362, 0.25, 0.022)
  }
  const bulbMat = ink('#ffcb76'),
    shade = metal('#0e776b')
  for (const x of [-4.33, -1.44, 1.44, 4.33]) {
    s.rod(lights, shade, v3(x, 1.41, -0.48), v3(x, 1.86, -0.35), 0.039)
    s.rod(lights, shade, v3(x, 1.86, -0.35), v3(x, 1.86, 0.842), 0.039)
    s.tube(lights, shade, x, 1.79, 0.85, 0.19, 0.17, 0.096, 24)
    s.ball(lights, bulbMat, x, 1.692, 0.85, 0.101, 0.63, 1, 10)
  }
  s.batch(lights)
  const center = s.group(lights, 0, 0, 0.43)
  const lettering = () => new T.BufferGeometry()
  const top = s.put(lettering(), face, center, 0, 0, 0)
  const wall = s.put(lettering(), side, center, 0, 0, 0)
  const glare = paint(1450, 370)
  const bloom = s.pane(lights, glare.tex, 0, 0, 0.757, 10.51, 2.682)
  bloom.material.blending = T.AdditiveBlending
  let systemColor = -1,
    signature = '',
    heading = -0.335,
    pitch = -0.149,
    amount = 0,
    animation = 0,
    desired = 0
  const camera = new T.PerspectiveCamera(28, W / H, 0.09, 120)
  function changeText(state) {
    if (systemColor !== state.color) {
      systemColor = state.color
      const hues = styles[systemColor],
        neon = systemColor === 0
      for (const [m, c] of [
        [base, hues.case],
        [border, hues.rim],
        [face, hues.front],
        [edge, hues.edge],
        [edge2, hues.inner],
        [side, hues.side],
      ])
        m.color.set(c)
      bloom.visible = neon
      hemi.intensity = neon ? 0.85 : 1.97
      key.intensity = neon ? 1.25 : 2.62
      fill.intensity = neon ? 17 : 1.4
      ruby.intensity = neon ? 22 : 2
    }
    const sig = JSON.stringify([state.text, state.color, state.parts, state.weight, state.round, state.width])
    if (sig === signature) return
    signature = sig
    const { verts, sides, step } = letterMeshData(state),
      hues = styles[systemColor]
    for (const [mesh, pos] of [
      [top, verts],
      [wall, sides],
    ]) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.computeVertexNormals()
      mesh.geometry.dispose()
      mesh.geometry = g
      mesh.visible = pos.length > 0
    }
    const c = field.c
    c.save()
    c.fillStyle = hues.ground
    c.fillRect(0, 0, 1800, 450)
    const stripe = c.createLinearGradient(0, 0, 0, 450)
    stripe.addColorStop(0, '#ffffff26')
    stripe.addColorStop(0.32, '#ffffff04')
    stripe.addColorStop(0.96, '#09141834')
    c.fillStyle = stripe
    c.fillRect(0, 0, 1800, 450)
    for (let i = 0; i < 40; i++) {
      c.fillStyle = '#052d350b'
      c.fillRect(45 * i, 0, 2, 450)
    }
    const scale = 1800 / 10.04
    // Use the projected shared contours for both contact shadows and halation.
    function strokes(ctx, ratio, color) {
      const x0 = (ctx.canvas.width - state.text.match(/./gu).length * step * ratio) * 0.5
      for (const [i, ch] of [...state.text].entries()) {
        ctx.beginPath()
        for (const stroke of glyph(state, ch)) {
          hull(stroke, state.round).forEach(([a, b], n) => {
            const x = x0 + (i + a / 100) * ratio * step,
              y = ctx.canvas.height * 0.5 + (b / 100 - 0.5) * step * ratio
            if (n) ctx.lineTo(x, y)
            else ctx.moveTo(x, y)
          })
          ctx.closePath()
        }
        ctx.fillStyle = color
        ctx.fill()
      }
    }
    c.shadowColor = systemColor === 0 ? '#ff9a3a' : '#2e1814b8'
    c.shadowOffsetY = systemColor === 0 ? 0 : 12
    c.shadowBlur = systemColor === 0 ? 44 : 9
    strokes(c, scale, systemColor === 0 ? '#ffc04b' : '#58241699')
    if (systemColor === 0) {
      c.shadowBlur = 16
      strokes(c, scale, '#ffab4c')
    }
    c.restore()
    field.tex.needsUpdate = true
    if (systemColor === 0) {
      const g = glare.c
      g.clearRect(0, 0, 1450, 370)
      g.save()
      g.shadowColor = '#ff7733'
      for (let r of [16, 42]) {
        g.shadowBlur = r
        g.globalAlpha = r < 20 ? 0.13 : 0.135
        strokes(g, 1450 / 10.51, '#ffbd5a')
      }
      g.restore()
      glare.tex.needsUpdate = true
    }
  }
  function show(state = getState()) {
    if (!state || !s.available()) return false
    changeText(state)
    const ctx = prepare(canvas, W, H, 2)
    rect(ctx, 0, 0, W, H, 0, grad(ctx, 0, H, '#273453', '#9b706b', '#172e43'))
    const focus = v3(0, 5.32 - amount * 1.12, 1.65)
    // Keep the lens above the pavement, including the entire zoom transition.
    const distance = 12.4 + amount * 21.5
    const lift = Math.max(Math.asin((1.38 - focus.y) / distance), pitch + amount * 0.072)
    const limit = 0.79 - amount * 0.31
    fitCamera(camera, focus, clamp(heading, -limit, limit), lift, distance)
    // Do not switch the reflection on halfway through a zoom. Trace both
    // bottom corners to the pavement before deciding if a second pass is needed.
    road.visible = [-1, 1].some((x) => {
      const ray = v3(x, -1, 0.5).unproject(camera).sub(camera.position)
      return ray.y < 0 && camera.position.z + (ray.z * (road.position.y - camera.position.y)) / ray.y > 4.48
    })
    if (!s.frame(camera, ctx, W, H)) return false
    if (systemColor === 0) {
      for (const x of [-4.33, -1.44, 1.44, 4.33]) {
        const [u, v] = atScreen(v3(x, 7.08, 2.21), camera, W, H)
        glow(ctx, u, v, 20 - amount * 12, '#ffad536e')
      }
    }
    const grad0 = ctx.createRadialGradient(402, 197, 103, 402, 197, 456)
    grad0.addColorStop(0, '#01060d00')
    grad0.addColorStop(0.75, '#02091a13')
    grad0.addColorStop(1, '#02081199')
    rect(ctx, 0, 0, W, H, 0, grad0)
    return true
  }
  function move(value) {
    cancelAnimationFrame(animation)
    desired = clamp(value, 0, 1)
    const from = amount,
      time = performance.now()
    function tick(t) {
      const k = clamp((t - time) / 590, 0, 1)
      amount = from + (desired - from) * k * k * (3 - 2 * k)
      show()
      if (k < 1) animation = requestAnimationFrame(tick)
    }
    if (reduce()) {
      amount = desired
      show()
    } else animation = requestAnimationFrame(tick)
  }
  function reset() {
    heading = -0.335
    pitch = -0.149
    move(0)
  }
  handleOrbit(canvas, {
    drag: (x, y) => {
      if (!getState() || !s.available()) return
      heading = clamp(heading - x * 1.62, -1.06, 1.06)
      pitch = clamp(pitch + y * 0.95, -0.42, 0.235)
      show()
    },
    zoom: (f) => {
      if (!getState() || !s.available()) return
      cancelAnimationFrame(animation)
      amount = desired = clamp((0.25 + amount) / f - 0.25, 0, 1)
      show()
    },
  })
  canvas.addEventListener('keydown', (e) => {
    if (!getState() || !s.available()) return
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(e.key)) {
      e.preventDefault()
      if (e.key === 'Home') reset()
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') move(e.key === 'ArrowDown' ? 1 : 0)
      else {
        heading = clamp(heading + (e.key === 'ArrowLeft' ? -0.15 : 0.15), -1.06, 1.06)
        show()
      }
    }
  })
  return { show, reset, move }
}
