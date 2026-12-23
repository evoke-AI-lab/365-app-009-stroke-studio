// Unhinted single-face TrueType with simple contours. Strokes are converted to closed outlines,
// and only the variant chosen by the designer is mapped to a Unicode scalar value.
export function typeFont(glyphs, family = 'Class Type') {
  const must = (b, s) => {
    if (!b) throw Error(s)
  }
  must(glyphs.length > 0 && glyphs.length <= 1000, '每份練習字型可選一至一千字。')
  must(
    /^[A-Za-z][A-Za-z0-9 -]{1,36}$/.test(family),
    '字型名請用 2 至 37 位英文字母、數字、空格或短橫，英文開首。',
  )
  const pack = () => {
    const bytes = []
    const b = {
      v: bytes,
      oct(...x) {
        for (const n of x) bytes.push(n & 255)
        return b
      },
      add(x) {
        for (const n of x) bytes.push(n & 255)
        return b
      },
      w(...x) {
        for (const n of x) b.oct(n >>> 8, n)
        return b
      },
      l(...x) {
        for (const n of x) b.w(n >>> 16, n)
        return b
      },
      chars(s) {
        for (const c of s) b.oct(c.charCodeAt(0))
        return b
      },
      zeros(n) {
        for (let i = 0; i < n; i++) bytes.push(0)
        return b
      },
      pad() {
        return b.zeros((4 - (bytes.length % 4)) % 4)
      },
    }
    return b
  }
  const checksum = (xs) => {
    let n = 0
    for (let i = 0; i < xs.length; i += 4)
      n = (n + ((xs[i] << 24) | (xs[i + 1] << 16) | (xs[i + 2] << 8) | xs[i + 3])) >>> 0
    return n
  }
  const u16text = (s) => {
    const b = pack()
    for (let i = 0; i < s.length; i++) b.w(s.charCodeAt(i))
    return b.v
  }
  const keys = new Set(),
    sorted = glyphs.slice().sort((a, b) => a.char.codePointAt(0) - b.char.codePointAt(0))
  const box = [
      [100, 0],
      [100, 760],
      [820, 760],
      [820, 0],
    ],
    hole = [
      [160, 60],
      [760, 60],
      [760, 700],
      [160, 700],
    ]
  const chars = [
      { advance: 940, contours: [box, hole] },
      { char: ' ', advance: 400, contours: [] },
      ...sorted,
    ],
    total = chars.length
  const glyf = pack(),
    loca = pack(),
    hmtx = pack(),
    tops = [],
    maps = []
  let maxContours = 0,
    maxPoints = 0
  for (const [i, g] of chars.entries()) {
    if (i) {
      const cp = g.char.codePointAt(0)
      must(
        [...g.char].length === 1 &&
          cp >= 32 &&
          cp <= 0x10ffff &&
          !keys.has(cp) &&
          !(cp >= 0xd800 && cp <= 0xdfff) &&
          (cp & 65535) < 65534,
        '字型含重複字或不可用碼位。',
      )
      keys.add(cp)
      maps.push([cp, i])
    }
    const pts = g.contours.flat()
    must(
      pts.length <= 12000 &&
        (!i || i === 1 || pts.length >= 3) &&
        g.contours.every((a) => a.length >= 3) &&
        pts.every((p) => p.length === 2 && p.every((n) => Number.isInteger(n) && Math.abs(n) <= 5000)),
      '字形輪廓太複雜或有無效座標。',
    )
    must(Number.isInteger(g.advance) && g.advance >= 100 && g.advance <= 2000, '請檢查字寬。')
    loca.l(glyf.v.length)
    if (!pts.length) {
      hmtx.w(g.advance, 0)
      continue
    }
    maxPoints = Math.max(maxPoints, pts.length)
    maxContours = Math.max(maxContours, g.contours.length)
    const x = pts.map((p) => p[0]),
      y = pts.map((p) => p[1]),
      box = [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]
    tops.push([...box, g.advance])
    hmtx.w(g.advance, box[0])
    glyf.w(g.contours.length, ...box)
    let end = -1
    for (const a of g.contours) {
      end += a.length
      glyf.w(end)
    }
    glyf.w(0)
    for (let n = 0; n < pts.length; n++) glyf.oct(n === 0 ? 65 : 1)
    for (const axis of [x, y]) {
      let old = 0
      for (const z of axis) {
        glyf.w(z - old)
        old = z
      }
    }
    glyf.pad()
    must(glyf.v.length <= 16000000, '字型過大，請分批。')
  }
  loca.l(glyf.v.length)
  const min = (f) => Math.min(...tops.map(f)),
    max = (f) => Math.max(...tops.map(f))
  const bounds = [min((t) => t[0]), min((t) => t[1]), max((t) => t[2]), max((t) => t[3])]
  const head = pack()
    .l(65536, 65536, 0, 0x5f0f3cf5)
    .w(3, 1000)
    .l(0, 3786912000, 0, 3786912000)
    .w(...bounds, 0, 8, 2, 1, 0)
  const hhea = pack()
    .l(65536)
    .w(
      880,
      -120,
      0,
      max((t) => t[4]),
      bounds[0],
      min((t) => t[4] - t[2]),
      bounds[2],
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      total,
    )
  const maxp = pack().l(65536).w(total, maxPoints, maxContours, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0)
  const post = pack().l(0x30000, 0).w(-55, 45).zeros(20)
  const bmp = maps.filter((r) => r[0] < 65535).concat([[65535, 0]]),
    n = bmp.length,
    power = Math.floor(Math.log2(n)),
    search = 2 * 2 ** power
  const f4 = pack().w(4, 16 + 8 * n, 0, n * 2, search, power, 2 * n - search)
  for (const [cp] of bmp) f4.w(cp)
  f4.w(0)
  for (const [cp] of bmp) f4.w(cp)
  for (const [cp, i] of bmp) f4.w(i - cp)
  f4.zeros(n * 2)
  const f12 = pack()
    .w(12, 0)
    .l(16 + 12 * maps.length, 0, maps.length)
  for (const [cp, i] of maps) f12.l(cp, cp, i)
  const cmap = pack()
    .w(0, 2, 3, 1)
    .l(20)
    .w(3, 10)
    .l(20 + f4.v.length)
    .add(f4.v)
    .add(f12.v)
  const ps = family.replaceAll(' ', '') + '-Regular'
  const names = [
    [1, family],
    [2, 'Regular'],
    [3, 'DD35;1.000;' + ps],
    [4, family + ' Regular'],
    [5, 'Version 1.000'],
    [6, ps],
  ]
  const name = pack().w(0, names.length, 6 + 12 * names.length),
    pool = pack()
  for (const [index, str] of names) {
    const v = u16text(str)
    name.w(3, 1, 0x0409, index, v.length, pool.v.length)
    pool.add(v)
  }
  name.add(pool.v)
  const os = pack()
    .w(
      4,
      Math.round(chars.reduce((s, g) => s + g.advance, 0) / total),
      400,
      5,
      0,
      650,
      600,
      0,
      70,
      650,
      600,
      0,
      330,
      50,
      270,
      0,
    )
    .zeros(10)
  const symbols = maps.map((p) => p[0]),
    cjk = symbols.some((n) => (n >= 0x3400 && n < 0xa000) || (n >= 0x20000 && n < 0x34000))
  os.l(1, (cjk ? 1 << 27 : 0) | (symbols.at(-1) > 65535 ? 1 << 25 : 0), 0, 0)
    .chars('DD35')
    .w(
      0xc0,
      32,
      Math.min(symbols.at(-1), 65535),
      880,
      -120,
      0,
      Math.max(880, bounds[3]),
      Math.max(120, -bounds[1]),
    )
    .l(cjk ? 1 << 20 : 0, 0)
    .w(500, 760, 0, 32, 1)
  const tables = { 'OS/2': os, cmap, glyf, head, hhea, hmtx, loca, maxp, name, post }
  const count = Object.keys(tables).length,
    log = Math.floor(Math.log2(count)),
    size = 16 * 2 ** log
  const file = pack()
      .l(65536)
      .w(count, size, log, count * 16 - size),
    data = pack()
  let where = -1
  for (const tag of Object.keys(tables).sort()) {
    const table = tables[tag].v,
      offset = 12 + count * 16 + data.v.length
    if (tag === 'head') where = offset + 8
    file.chars(tag).l(checksum(table), offset, table.length)
    data.add(table).pad()
  }
  file.add(data.v)
  const buffer = Uint8Array.from(file.v)
  new DataView(buffer.buffer).setUint32(where, (0xb1b0afba - checksum(buffer)) >>> 0)
  return buffer
}
