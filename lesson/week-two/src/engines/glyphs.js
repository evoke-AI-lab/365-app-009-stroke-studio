import { typeFont } from './truetype.js'
const strokePath = (...ps) =>
  ps.flatMap((p) => Array.from({ length: p.length / 2 - 1 }, (_, i) => p.slice(i * 2, i * 2 + 4)))
const P = strokePath
export const outlines = {
  口: P([10, 10, 90, 10, 90, 90, 10, 90, 10, 10]),
  木: P([9, 35, 91, 35], [50, 7, 50, 94], [48, 36, 31, 62, 6, 84], [52, 36, 69, 62, 94, 84]),
  月: P([22, 9, 84, 9, 84, 92, 67, 92], [22, 9, 22, 65, 12, 91], [22, 36, 84, 36], [22, 63, 84, 63]),
  山: P([10, 30, 10, 86, 90, 86, 90, 30], [50, 7, 50, 86]),
  水: P([8, 34, 34, 34, 27, 58, 6, 82], [48, 8, 48, 92, 32, 92], [88, 23, 60, 48], [50, 25, 69, 62, 93, 83]),
  人: P([49, 9, 43, 48, 27, 73, 7, 91], [47, 24, 67, 67, 93, 90]),
  小: P([49, 8, 49, 92, 30, 92], [23, 34, 7, 71], [74, 34, 92, 71]),
  十: P([7, 39, 93, 39], [50, 5, 50, 95]),
  一: P([7, 50, 93, 50]),
  丨: P([50, 6, 50, 94]),
}
const unit = (k, x = 5, y = 5, w = 90, h = 90, t = 1) => [k, x, y, w, h, t]
const block = (x, y, w, h, t) => unit('口', x, y, w, h, t)
const day = (x, y, w, h, t = 1) => [block(x, y, w, h, t), unit('一', x, y, w, h, t)]
const fixed = (...ps) => [P(...ps), 0, 0, 100, 100, 0.83]
const triple = (k) => [unit(k, 28, 2, 44, 45), unit(k, 3, 49, 45, 46), unit(k, 52, 49, 45, 46)]
const groove = (key) => [unit(key, 4, 5, 44, 90), unit(key, 52, 5, 44, 90)]
const tan = (x, y, w, h) => [block(x, y, w, h), unit('一', x, y, w, h), unit('丨', x, y, w, h)]
const parts = {
  日: day(6, 2, 88, 96),
  明: [...day(1, 10, 43, 76), unit('月', 45, 2, 55, 96)],
  品: triple('口'),
  晶: [
    [29, 2, 42, 45],
    [3, 49, 45, 46],
    [52, 49, 45, 46],
  ].flatMap((b) => day(...b, 0.88)),
  田: tan(3, 4, 94, 92),
  中: [block(2, 16, 96, 62), unit('丨', 1, 2, 98, 96)],
  回: [block(1, 1, 98, 98), block(29, 29, 42, 42)],
  昌: [...day(18, 2, 64, 42), ...day(6, 47, 88, 51)],
  早: [...day(14, 3, 72, 54), unit('十', 2, 54, 96, 44)],
  古: [unit('十', 2, 2, 96, 49), block(13, 46, 74, 52)],
  林: groove('木'),
  森: triple('木'),
  朋: groove('月'),
  出: [unit('山', 10, 2, 80, 46), unit('山', 1, 44, 98, 53), unit('丨', 8, 3, 84, 91)],
  仙: [fixed([30, 9, 9, 47], [23, 26, 23, 91]), unit('山', 35, 5, 63, 90)],
  本: [unit('木', 3, 1, 94, 98), unit('一', 26, 48, 48, 55)],
  禾: [unit('木', 4, 12, 92, 84), fixed([76, 8, 25, 17])],
  和: [unit('木', 3, 15, 48, 80), fixed([42, 9, 14, 19]), block(52, 14, 45, 75)],
  星: [
    ...day(13, 1, 74, 46, 0.9),
    fixed([24, 49, 12, 66], [20, 57, 86, 57], [50, 46, 50, 91], [22, 73, 80, 73], [8, 91, 92, 91]),
  ],
  光: [
    fixed(
      [50, 7, 50, 42],
      [15, 13, 28, 30],
      [85, 13, 72, 30],
      [8, 43, 92, 43],
      [37, 43, 32, 70, 11, 92],
      [61, 43, 61, 89, 88, 89, 91, 75],
    ),
  ],
  冰: [unit('水', 26, 2, 72, 96), fixed([10, 18, 23, 32], [22, 59, 8, 85])],
  室: [
    fixed(
      [48, 6, 53, 14],
      [10, 32, 10, 16, 90, 16, 90, 32],
      [23, 33, 77, 33],
      [42, 33, 25, 54, 74, 52],
      [63, 41, 80, 59],
      [50, 54, 50, 91],
      [18, 72, 82, 72],
      [8, 91, 92, 91],
    ),
  ],
  店: [
    fixed([49, 7, 57, 17], [93, 18, 18, 18, 18, 65, 8, 92], [57, 24, 57, 58], [59, 39, 91, 39]),
    block(28, 54, 64, 42),
  ],
  書: [
    fixed(
      [22, 12, 81, 12, 81, 38, 21, 38],
      [10, 25, 91, 25],
      [50, 5, 50, 61],
      [18, 49, 82, 49],
      [9, 60, 91, 60],
    ),
    ...day(15, 64, 70, 32, 0.85),
  ],
  味: [block(0, 20, 37, 58), unit('木', 36, 2, 61, 96), unit('一', 39, 3, 56, 37)],
  尖: [unit('小', 13, 1, 74, 43), unit('人', 1, 40, 98, 58), unit('一', 4, 31, 92, 58)],
  大: [unit('人', 2, 2, 96, 96), unit('一', 2, 2, 96, 72)],
  天: [unit('人', 2, 8, 96, 90), unit('一', 10, 2, 80, 20), unit('一', 2, 4, 96, 64)],
  白: [fixed([46, 7, 38, 21]), ...day(8, 14, 84, 84)],
  石: [unit('一', 4, 3, 92, 24), fixed([41, 17, 29, 47, 8, 72]), block(25, 38, 71, 59)],
  工: [unit('一', 9, 3, 82, 27), unit('丨', 0, 10, 100, 80), unit('一', 2, 74, 96, 26)],
  土: [unit('十', 12, 5, 76, 88), unit('一', 3, 72, 94, 26)],
  上: [fixed([46, 8, 46, 86], [46, 37, 86, 37], [8, 86, 92, 86])],
  下: [fixed([8, 14, 92, 14], [45, 14, 45, 92], [48, 38, 80, 62])],
  香: [
    fixed(
      [81, 7, 20, 14],
      [50, 10, 50, 48],
      [8, 27, 92, 27],
      [45, 27, 24, 45, 8, 51],
      [55, 27, 76, 45, 92, 51],
    ),
    ...day(15, 49, 70, 49),
  ],
  港: [
    fixed(
      [10, 11, 23, 21],
      [7, 36, 20, 46],
      [22, 62, 9, 88],
      [32, 18, 90, 18],
      [47, 6, 47, 37],
      [76, 6, 76, 37],
      [30, 38, 94, 38],
      [50, 39, 28, 61],
      [72, 39, 94, 58],
      [41, 54, 78, 54, 78, 70, 41, 70],
      [41, 58, 41, 91, 88, 91, 91, 80],
    ),
  ],
  花: [
    fixed(
      [9, 17, 91, 17],
      [31, 7, 31, 28],
      [69, 7, 69, 28],
      [37, 36, 10, 65],
      [25, 49, 25, 92],
      [54, 34, 54, 89, 90, 89, 92, 75],
      [88, 39, 46, 69],
    ),
  ],
}
export const recipes = { ...Object.fromEntries(Object.keys(outlines).map((k) => [k, [unit(k)]])), ...parts }
export const faces = Object.keys(recipes)
export const signs = [
  ['T01', '冰室招牌', '把「口」下方的兩角向內移，「明」和「品」有甚麼變化？', '明月冰室', '口', 8, 0, 0],
  ['T02', '招牌小字', '拉長「木」的撇。「森」字縮小後，還能分辨三棵樹嗎？', '山林書店', '木', 8, 1, 1],
  ['T03', '橫畫留白', '把「一」向上移，怎樣讓「早」和「晶」都清晰易讀？', '日光小店', '一', 9, 0, 2],
  ['T04', '月字兩用', '「月」獨立成字和用作「明」的右部時，闊度應如何調整？', '明月山水', '月', 7, 1, 0],
  ['T05', '霓虹字距', '同一組字有大有小，怎樣讓「品」字的三個「口」都保留空隙？', '品味冰室', '口', 12, 1, 0],
  ['T06', '自製印章', '將「山」字的輪廓連接到「出」字，設計一個可供蓋印的圖案。', '山水出品', '山', 8, 0, 1],
]
export function initType(id) {
  const [k, , , text, key, width, round, color] = signs.find((v) => v[0] === id) || signs[0]
  return { k, text, key, width, round, color, weight: {}, parts: structuredClone(outlines) }
}
export const chars = (state) =>
  Object.keys(state.parts)
    .filter((c) => !outlines[c])
    .concat(faces)
export const refs = (state, ch) => recipes[ch] || [[ch, 2, 2, 96, 96, 1]]
export const effects = (state, key) =>
  chars(state).filter((g) => refs(state, g).some((item) => item[0] === key))
export function verify(st) {
  if (
    !st ||
    !signs.some((t) => t[0] === st.k) ||
    ![0, 1].includes(st.round) ||
    ![0, 1, 2].includes(st.color) ||
    !Number.isInteger(st.width) ||
    st.width < 3 ||
    st.width > 15 ||
    typeof st.key !== 'string' ||
    !st.parts ||
    !st.weight ||
    typeof st.weight !== 'object' ||
    Array.isArray(st.weight) ||
    !Object.hasOwn(st.parts, st.key) ||
    !Object.keys(outlines).every((k) => Object.hasOwn(st.parts, k))
  )
    return false
  const ks = Object.keys(st.parts)
  return (
    ks.length <= 26 &&
    ks.every(
      (k) =>
        /^\p{Script=Han}$/u.test(k) &&
        (!recipes[k] || outlines[k]) &&
        Array.isArray(st.parts[k]) &&
        st.parts[k].length <= 48 &&
        st.parts[k].every(
          (r) =>
            Array.isArray(r) && r.length === 4 && r.every((t) => Number.isInteger(t) && t >= 0 && t <= 100),
        ),
    ) &&
    Object.keys(st.weight).every(
      (k) => ks.includes(k) && Number.isInteger(st.weight[k]) && Math.abs(st.weight[k]) <= 6,
    ) &&
    typeof st.text === 'string' &&
    [...st.text].length > 0 &&
    [...st.text].length <= 8 &&
    [...st.text].every((g) => chars(st).includes(g))
  )
}
// A single pen skeleton drives print, lightbox, small sizes and the exported font.
export function glyph(state, ch, onlyKey = null) {
  const a = []
  for (const [key, x, y, w, h, size] of refs(state, ch)) {
    if (onlyKey !== null && key !== onlyKey) continue
    const raw = typeof key === 'string' ? state.parts[key] : key
    const weight =
      Math.max(1, state.width + (typeof key === 'string' ? state.weight[key] || 0 : 0)) *
      size *
      Math.pow((w + h) / 200, 0.68)
    for (let [x1, y1, x2, y2] of raw || []) {
      const map = (k) => k * 0.9 + 5
      a.push([
        map(x + (w * x1) / 100),
        map(y + (h * y1) / 100),
        map(x + (w * x2) / 100),
        map(y + (h * y2) / 100),
        weight * 0.9,
      ])
    }
  }
  return a
}
export function hull([x, y, X, Y, width], round) {
  const t = Math.atan2(Y - y, X - x),
    r = width / 2
  const vertex = (a, b, q, s = r) => [a + Math.cos(t + q) * s, b + Math.sin(t + q) * s]
  if (!round) {
    const k = Math.PI / 4,
      d = r * Math.SQRT2
    return [vertex(x, y, k * 3, d), vertex(x, y, k * 5, d), vertex(X, Y, -k, d), vertex(X, Y, k, d)]
  }
  const points = []
  for (const [a, b, start] of [
    [x, y, Math.PI / 2],
    [X, Y, -Math.PI / 2],
  ])
    for (let i = 0; i <= 10; i++) points.push(vertex(a, b, start + (i * Math.PI) / 10))
  return points
}
export const fontGlyphs = (state) =>
  chars(state)
    .map((char) => ({
      char,
      advance: 1000,
      contours: glyph(state, char).map((s) =>
        hull(s, state.round).map(([x, y]) => [Math.round(x * 9.6 + 20), Math.round(860 - y * 9.6)]),
      ),
    }))
    .filter((t) => t.contours.length)
export function makeFont(state, family) {
  if (!verify(state)) throw Error('字型資料有誤。')
  if (Object.values(state.parts).some((v) => !v.length))
    throw Error('有部件仍然留空。請先畫一筆，或刪除空白自製字。')
  return typeFont(fontGlyphs(state), family)
}

// Non-indexed geometry keeps face materials consistent where strokes overlap.
export function letterMeshData(state) {
  const chars = [...state.text],
    verts = [],
    sides = [],
    step = Math.min(9.49 / chars.length, 2.43)
  for (const [i, ch] of chars.entries()) {
    const x = (-chars.length * step) / 2 + i * step
    for (const [j, stroke] of glyph(state, ch).entries()) {
      const face = hull(stroke, state.round).map(([a, b]) => [x + (a * step) / 100, (0.5 - b / 100) * step])
      const at = 0.002 * j
      const p = (k, r = 1) => [...face[k % face.length], r ? 0.2 + at : 0.025]
      for (let k = 1; k < face.length - 1; k++) verts.push(...p(0), ...p(k + 1), ...p(k))
      for (let k = 0; k < face.length; k++) {
        sides.push(...p(k, 0), ...p(k), ...p(k + 1), ...p(k, 0), ...p(k + 1), ...p(k + 1, 0))
      }
    }
  }
  return { verts, sides, step }
}
