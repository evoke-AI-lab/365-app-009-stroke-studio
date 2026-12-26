import { poly, rect, label, line, dot, grad, prepare, roundedClip, clamp, paper } from '../ui.js'
import { glyph, hull, chars, effects, initType, outlines } from './glyphs.js'
import { focusHints } from './letterpress.js'
function rand(n) {
  const f = Math.sin(n * 23563.173) * 19589.875
  return f - Math.floor(f)
}
export function pathChar(c, s, ch, x, y, size) {
  c.beginPath()
  for (const row of glyph(s, ch)) {
    hull(row, s.round).forEach(([a, b], i) => {
      if (i) c.lineTo(x + (a * size) / 100, y + (b * size) / 100)
      else c.moveTo(x + (a * size) / 100, y + (b * size) / 100)
    })
    c.closePath()
  }
}
export function row(c, s, text, y, left, right, height, col, fx = 'normal') {
  const a = [...text],
    w = right - left,
    step = Math.min(w / a.length, height),
    size = 0.96 * step
  let x = left + (w - step * a.length) / 2
  for (const ch of a) {
    c.save()
    pathChar(c, s, ch, x + (step - size) / 2, y - size / 2, size)
    if (fx === 'glow') {
      c.fillStyle = col
      c.shadowBlur = 15
      c.shadowColor = col
      c.fill()
      c.shadowBlur = 5
      c.fill()
      c.shadowBlur = 0
      c.strokeStyle = '#fff6dabf'
      c.lineWidth = 0.85
      c.stroke()
    } else if (fx === 'ink') {
      c.translate(1, 2)
      c.fillStyle = '#eac376'
      c.fill()
      c.translate(-1, -2)
      c.fillStyle = col
      c.fill()
    } else {
      c.fillStyle = col
      c.fill()
    }
    c.restore()
    x += step
  }
}
export function grid(canvas, s, selected, mode) {
  const c = prepare(canvas, 460, 460, 2),
    margin = 34,
    f = (v) => margin + 3.92 * v
  rect(c, 0, 0, 460, 460, 0, '#fcf8ee')
  for (let i = 0; i <= 20; i++) {
    const ink = i % 10 === 0 ? '#c88b7b' : i % 2 ? '#caa99733' : '#d5a19777'
    line(
      c,
      [
        [margin, f(i * 5)],
        [460 - margin, f(i * 5)],
      ],
      ink,
      i % 10 === 0 ? 1.5 : 1,
    )
    line(
      c,
      [
        [f(i * 5), margin],
        [f(i * 5), 460 - margin],
      ],
      ink,
      i % 10 === 0 ? 1.5 : 1,
    )
  }
  line(
    c,
    [
      [34, 34],
      [426, 426],
    ],
    '#d5988d',
    1,
    [6, 5],
  )
  line(
    c,
    [
      [34, 426],
      [426, 34],
    ],
    '#d5988d',
    1,
    [6, 5],
  )
  const base = outlines[s.key]
  if (base && JSON.stringify(s.parts[s.key]) !== JSON.stringify(base)) {
    for (const [x, y, u, v] of base)
      line(
        c,
        [
          [f(x), f(y)],
          [f(u), f(v)],
        ],
        '#bd6b4755',
        4,
        [6, 6],
      )
  }
  if (!base) label(c, s.key, 230, 245, 314, '#b0997840', 'center', 500)
  const strokes = s.parts[s.key],
    t = Math.max(1, s.width + (s.weight[s.key] || 0))
  strokes.forEach((v, j) =>
    poly(
      c,
      hull([...v, t], s.round).map(([a, b]) => [f(a), f(b)]),
      '#172b32',
    ),
  )
  if (mode === 'move') {
    for (let i = 0; i < strokes.length; i++) {
      const [a, b, x, y] = strokes[i]
      line(
        c,
        [
          [f(a), f(b)],
          [f(x), f(y)],
        ],
        selected === i ? '#ffb070' : '#a1b9b7',
        selected === i ? 3 : 1.7,
        [5, 4],
      )
      for (const [u, v] of [
        [a, b],
        [x, y],
      ]) {
        dot(c, f(u), f(v), 10, 'white')
        dot(c, f(u), f(v), 7.8, '#de4a2e')
      }
    }
  }
  if (mode === 'move')
    for (const [x, y, u, v] of focusHints(s)) {
      const a = f(x),
        b = f(y),
        ta = Math.atan2(v - y, u - x)
      c.save()
      c.translate(a, b)
      c.rotate(ta)
      dot(c, 0, 0, 24, '#f163262b')
      dot(c, 0, 0, 13, '#fff8e9')
      dot(c, 0, 0, 9, '#e54b25')
      const len = Math.hypot(u - x, v - y) * 3.92
      c.lineJoin = 'round'
      c.lineCap = 'round'
      for (const [col, w] of [
        ['#fff2e2', 9],
        ['#d84a20', 4.8],
      ]) {
        line(
          c,
          [
            [21, 0],
            [len, 0],
          ],
          col,
          w,
        )
        line(
          c,
          [
            [len - 11, -10],
            [len, 0],
            [len - 11, 10],
          ],
          col,
          w,
        )
      }
      c.restore()
    }
  if (!strokes.length && base) label(c, '由起點拖到終點', 230, 222, 21, '#ad5d42', 'center', 630)
}
let sky
function backdrop() {
  if (sky) return sky
  let c = paper(1600, 810)
  c.scale(2, 2)
  rect(c, 0, 0, 800, 405, 0, grad(c, 0, 430, '#072c50', '#267792', '#feaa79', '#cb7671'))
  for (let i = 0; i < 55; i++) dot(c, rand(i) * 800, rand(i + 23) * 118, rand(149 + i) * 1.2, '#ffedc899')
  for (let layer = 0; layer < 3; layer++)
    for (let i = 0; i < 16; i++) {
      const x = i * 61 - 36 * layer,
        base = 322 - (i % 3) * 12,
        w = 26 + rand(i * 40) * 75,
        h = 90 + rand(i * 4 + layer * 33) * 130,
        y = base - h + layer * 6
      rect(c, x, y, w, h + 106, 0, ['#2e6073', '#1c465c', '#153545'][layer])
      rect(c, x + 3, y, w * 0.28, h + 122, 0, '#09304499')
      rect(c, x + w * 0.38, y - 6, w * 0.39, 8, 0, '#143954')
      if (i % 2 === 0)
        line(
          c,
          [
            [x + 6, y],
            [x + 6, y - 19],
          ],
          '#123b55',
          1.8,
        )
      for (let j = 0; j < w / 11; j++)
        for (let t = 0; t < (h + 56) / 13; t++) {
          const z = rand(829 * i + 21 * j + t + layer)
          rect(
            c,
            x + 5 + j * 10,
            y + 8 + t * 13,
            6,
            7,
            0,
            z > 0.84 ? '#fdc06d' : z > 0.62 ? '#6796a6' : '#0a304b',
          )
        }
    }
  for (const [x, m] of [
    [-42, 1],
    [836, -1],
  ]) {
    c.save()
    c.translate(x, 0)
    c.scale(m, 1)
    rect(c, 0, -3, 126, 460, 0, '#1a3748')
    for (let i = 0; i < 4; i++) {
      const by = 10 + i * 108
      rect(c, 0, by, 114, 91, 0, '#326072')
      for (let j = 0; j < 3; j++) {
        rect(c, 18 + j * 32, by + 12, 28, 53, 0, '#142d43')
        rect(c, 20 + j * 32, by + 15, 23, 46, 0, j % 2 === 1 ? '#f5b775' : '#43788a')
        line(
          c,
          [
            [32 + j * 32, by + 14],
            [32 + j * 32, by + 62],
          ],
          '#354356',
          2,
        )
      }
      for (let j = 0; j < 16; j++)
        line(
          c,
          [
            [j * 8, by + 49],
            [j * 8, by + 78],
          ],
          '#0e2c3a',
          2,
        )
      line(
        c,
        [
          [0, by + 47],
          [127, by + 47],
        ],
        '#0b263b',
        4,
      )
      rect(c, 0, by + 71, 135, 12, 0, '#aec1ad')
      rect(c, 0, by + 81, 135, 9, 0, '#0b263b')
    }
    line(
      c,
      [
        [103, 0],
        [103, 405],
      ],
      '#0e3344',
      7,
    )
    c.restore()
  }
  for (let i = 0; i < 4; i++) {
    c.beginPath()
    c.moveTo(0, 60 * i)
    c.quadraticCurveTo(420, 70 + i * 44, 800, i * 23 - 8)
    c.strokeStyle = '#0f2b3fd1'
    c.lineWidth = 1 + (i % 2)
    c.stroke()
  }
  for (let x of [169, 630]) {
    rect(c, x, 2, 10, 389, 3, '#142935')
    rect(c, x + 1, 0, 2, 390, 2, '#6d8284')
  }
  for (let x of [132, 654]) {
    rect(c, x, 18, 10, 89, 3, '#102b3b')
    line(
      c,
      [
        [x, 12],
        [x + 10, 12],
        [x + 10, 28],
        [x, 28],
        [x, 12],
      ],
      '#9eaca5',
      2,
    )
  }
  sky = c.canvas
  return sky
}
export function sign(canvas, s, text = s.text) {
  const w = 800,
    h = 405,
    c = prepare(canvas, w, h, 2)
  c.drawImage(backdrop(), 0, 0, w, h)
  const neon = s.color === 0,
    skin = ['#093f44', '#ffedbb', '#005858'][s.color],
    edge = ['#f89b7b', '#b33628', '#9cfee2'][s.color],
    letter = ['#ffe6a3', '#a62623', '#eefff2'][s.color]
  rect(c, 60, 79, 680, 272, 15, '#0b2835')
  rect(c, 53, 69, 694, 242, 14, '#061e2b')
  rect(c, 58, 73, 684, 232, 12, '#486874')
  rect(c, 62, 77, 676, 223, 11, skin)
  c.save()
  if (neon) {
    c.shadowBlur = 15
    c.shadowColor = '#ff542f'
  }
  for (let t of [70, 77]) {
    c.beginPath()
    c.roundRect(t, t + 16, 800 - 2 * t, 347 - 2 * t, 15)
    c.strokeStyle = t === 70 ? edge : neon ? '#ffb0a1' : '#dba358'
    c.lineWidth = t === 70 ? 4 : 1.6
    c.stroke()
  }
  c.restore()
  if (neon) rect(c, 93, 108, 614, 162, 15, grad(c, 108, 162, '#031e3199', '#074e5488', '#0a314599'))
  for (const a of [93, 707])
    for (const y of [111, 268]) {
      dot(c, a, y, 4, neon ? '#ffca8e' : '#e39550')
      dot(c, a, y, 2, '#fff9d698')
    }
  const t = ['#fbd990', '#ac3c25', '#62e6c8'][s.color]
  for (const s of [-1, 1]) {
    const x = 400 + 105 * s
    line(
      c,
      [
        [x, 268],
        [x + 100 * s, 268],
      ],
      t,
      2,
    )
    poly(
      c,
      [
        [x, 268],
        [x - 6, 263],
        [x - 12, 268],
        [x - 6, 273],
      ],
      t,
    )
  }
  for (let j = -2; j <= 2; j++)
    poly(
      c,
      [
        [400 + j * 22, 262],
        [405 + j * 22, 268],
        [400 + j * 22, 274],
        [395 + j * 22, 268],
      ],
      edge,
    )
  row(c, s, text, 183, 90, 710, 156, letter, neon ? 'glow' : 'ink')
  const bcol = ['#0d735e', '#a13522', '#127770'][s.color]
  rect(c, 26, 365, 754, 48, 0, '#0c2637')
  for (let i = 0; i < 19; i++) {
    const u = 61 + i * 35.7,
      v = 20 + i * 40,
      col = i % 2 === 0 ? bcol : '#f6e6b6'
    poly(
      c,
      [
        [u, 312],
        [u + 36, 312],
        [v + 40, 369],
        [v, 369],
      ],
      col,
    )
    rect(c, v, 368, 40, 14, 0, col)
    c.fillStyle = col
    c.beginPath()
    c.arc(v + 20, 381, 20, 0, Math.PI)
    c.fill()
  }
  rect(c, 20, 369, 760, 6, 0, '#06172540')
  line(
    c,
    [
      [53, 311],
      [746, 311],
    ],
    '#091b2d',
    6,
  )
}
export function proof(canvas, s) {
  const c = prepare(canvas, 800, 405, 2)
  rect(c, 0, 0, 800, 405, 0, '#fffcf5')
  const a = initType(s.k),
    black = '#122837'
  const letters = [...s.text]
  const n = letters.length
  const height = Math.min(90, 342 / n)
  rect(c, 0, 0, 800, 59, 0, '#f2eddf')
  rect(c, 400, 0, 400, 59, 0, '#f6e9d7')
  line(
    c,
    [
      [400, 0],
      [400, 405],
    ],
    '#e3d8c6',
    1.5,
  )
  for (const [i, title] of ['原稿', '改稿'].entries()) {
    const cx = 200 + i * 400
    label(c, title, cx, 32, 25, i ? '#9e3825' : '#435362', 'center', 750)
    for (const [scale, y] of [
      [1, 132],
      [0.56, 236],
      [0.29, 323],
    ]) {
      const size = height * scale
      const x0 = cx - (n * size) / 2,
        base = y + size * 0.46
      line(
        c,
        [
          [28 + 400 * i, base],
          [372 + 400 * i, base],
        ],
        '#e1d6c4',
        1,
      )
      for (const [j, ch] of letters.entries()) {
        const x = x0 + j * size
        if (!i && !a.parts[ch] && s.parts[ch]) {
          rect(c, x + size * 0.27, y - size * 0.23, size * 0.46, size * 0.46, 1, '#e3d8c5')
          continue
        }
        row(c, i ? s : a, ch, y, x, x + size, size, black)
      }
    }
    label(c, '100%    /    56%    /    29%', cx, 380, 17, '#72654f', 'center', 600)
  }
}
export function specimen(s, preview = null) {
  let c = paper(1400, 1710),
    temp = paper(12, 12).canvas
  rect(c, 0, 0, 1400, 1710, 0, '#f6f2e8')
  label(c, '一筆造字     /     ' + s.k, 60, 70, 34, '#122f3c')
  label(c, 'DD365      HONG KONG', 1340, 70, 25, '#017268', 'right', 700)
  if (preview) temp = preview
  else sign(temp, s)
  c.drawImage(temp, 60, 125, 1280, 648)
  let count = 0,
    all = chars(s),
    n = Math.ceil(all.length / 6)
  for (let i = 0; i < 6; i++) {
    let a = all.slice(i * n, (i + 1) * n)
    for (let j = 0; j < a.length; j++) {
      const cx = 60 + ((j + 0.5) * 1280) / n,
        cy = 860 + i * 124
      pathChar(c, s, a[j], cx - 48, cy - 48, 96)
      c.fillStyle = effects(s, s.key).includes(a[j]) ? '#bc4326' : '#142e36'
      c.fill()
      count++
    }
  }
  line(
    c,
    [
      [60, 1570],
      [1340, 1570],
    ],
    '#c5bca6',
    2,
  )
  label(c, count + ' 字    /    橙色為共用「' + s.key + '」部件的字', 60, 1634, 27, '#7d4e35')
  label(c, (s.round ? '圓頭' : '方頭') + '    筆粗 ' + s.width, 1340, 1634, 27, '#254940', 'right')
  return c.canvas
}
