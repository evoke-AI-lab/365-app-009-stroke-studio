// All comparisons use the editable outlines. No system font or optical score.
import { effects, glyph, hull, refs, outlines } from './glyphs.js'

const examples = {
  T01: '明品回',
  T02: '林森木',
  T03: '早晶田',
  T04: '月明朋',
  T05: '品味晶',
  T06: '山出仙',
}
export function sampleLetters(s) {
  const affected = effects(s, s.key)
  const list = [...new Set([...examples[s.k], ...s.text, ...affected])].filter((ch) => affected.includes(ch))
  return list.slice(0, 3)
}
export function occurrence(s, ch) {
  return refs(s, ch).filter(([k]) => k === s.key).length
}

// Simplify a sampled pointer stroke in design units. Keep endpoints, corners and loops.
// Leave enough space in the pen budget for earlier strokes in the same component.
export function freehand(points, available = 48) {
  const path = []
  for (const [x, y] of points) {
    const prev = path.at(-1)
    if (!prev || prev[0] !== x || prev[1] !== y) path.push([x, y])
  }
  if (path.length < 2 || available <= 0) return []
  const segment = (a, b) => {
    const [x, y] = path[a],
      dx = path[b][0] - x,
      dy = path[b][1] - y,
      den = dx * dx + dy * dy || 1
    let dist = 0,
      pivot = -1
    for (let i = a + 1; i < b; i++) {
      const u = path[i][0] - x,
        v = path[i][1] - y,
        t = Math.min(1, Math.max(0, (dx * u + dy * v) / den))
      const d = (u - dx * t) ** 2 + (v - dy * t) ** 2
      if (d > dist) {
        pivot = i
        dist = d
      }
    }
    return { a, b, pivot, dist }
  }
  const queue = [segment(0, path.length - 1)]
  while (queue.length < available) {
    const i = queue.reduce((best, item, k) => (item.dist > queue[best].dist ? k : best), 0)
    const { a, b, dist, pivot } = queue[i]
    if (dist <= 1.4 ** 2 || pivot < 0) break
    queue.splice(i, 1, segment(a, pivot), segment(pivot, b))
  }
  return queue.map(({ a, b }) => [...path[a], ...path[b]]).filter(([x, y, u, v]) => x !== u || y !== v)
}

// 4-connected white components. Classify only white cells not reachable from the edge.
export function counters(mask, n) {
  const id = new Uint16Array(n * n),
    areas = [],
    todo = []
  let label = 0,
    enclosed = 0
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] || id[i]) continue
    id[i] = ++label
    todo.push(i)
    let count = 0,
      outside = false
    while (todo.length) {
      const p = todo.pop(),
        x = p % n,
        y = Math.floor(p / n)
      count++
      if (!x || !y || x === n - 1 || y === n - 1) outside = true
      for (const q of [x ? p - 1 : -1, x < n - 1 ? p + 1 : -1, p - n, p + n]) {
        if (q < 0 || q >= mask.length || mask[q] || id[q]) continue
        id[q] = label
        todo.push(q)
      }
    }
    areas[label] = outside ? 0 : count
    if (!outside) enclosed++
  }
  return { enclosed, cells: id.map((k) => (areas[k] ? 1 : 0)), area: areas.reduce((a, b) => a + b, 0) }
}
export function raster(state, ch, n) {
  // At the centre of each pixel, test membership in the same polygons as in the TTF.
  const mask = new Uint8Array(n * n)
  for (const stroke of glyph(state, ch)) {
    const points = hull(stroke, state.round)
    for (let y = 0; y < n; y++) {
      const yy = ((y + 0.5) * 100) / n
      const xs = []
      for (let i = 0; i < points.length; i++) {
        const [a, b] = points[i],
          [c, d] = points[(i + 1) % points.length]
        if (b > yy !== d > yy) xs.push(a + ((yy - b) * (c - a)) / (d - b))
      }
      if (xs.length < 2) continue
      const start = Math.max(0, Math.ceil((Math.min(...xs) * n) / 100 - 0.5))
      const end = Math.min(n, Math.ceil((Math.max(...xs) * n) / 100 - 0.5))
      for (let x = start; x < end; x++) mask[y * n + x] = 1
    }
  }
  return { n, mask, ...counters(mask, n) }
}

// Glyphs are converted to paths, so the SVG can be cut, printed or enlarged without installing a font.
export function outlinesSVG(state) {
  const ink = ['#122c39', '#9a3125', '#135d50'][state.color]
  const w = 100 * [...state.text].length
  const artwork = [...state.text]
    .map((ch, i) => {
      const d = glyph(state, ch)
        .map(
          (stroke) =>
            'M' +
            hull(stroke, state.round)
              .map(([x, y]) => [x + 100 * i, y].map((v) => Number(v.toFixed(3))).join(' '))
              .join('L') +
            'Z',
        )
        .join('')
      return '<path d="' + d + '"/>'
    })
    .join('')
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    (w + 10) * 4 +
    '" height="440" viewBox="-5 -5 ' +
    (w + 10) +
    ' 110" fill="' +
    ink +
    '"><title>' +
    state.text +
    '</title>' +
    artwork +
    '</svg>'
  )
}

export function focusHints(state) {
  const pen = state.parts[state.key],
    base = outlines[state.key]
  if (!base || JSON.stringify(pen) !== JSON.stringify(base)) return []
  if (state.key === '口' && state.k === 'T01')
    return [
      [10, 90, 31, 90],
      [90, 90, 69, 90],
    ]
  if (state.key === '木' && state.k === 'T02') return [[31, 62, 17, 68]]
  if (state.key === '一' && state.k === 'T03') return [[50, 50, 50, 31]]
  if (state.key === '月' && state.k === 'T04') return [[84, 9, 65, 9]]
  if (state.key === '山' && state.k === 'T06') return [[50, 86, 50, 99]]
  return []
}
