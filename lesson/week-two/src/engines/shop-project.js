import { initType, verify, refs, outlines, chars } from './glyphs.js'
const P = (...s) =>
  s.flatMap((path) => Array.from({ length: path.length / 2 - 1 }, (_, i) => path.slice(i * 2, i * 2 + 4)))
const extra = {
  影: P(
    [13, 9, 56, 9, 56, 34, 13, 34, 13, 9],
    [13, 21, 56, 21],
    [34, 35, 37, 43],
    [6, 44, 64, 44],
    [16, 54, 54, 54, 54, 68, 16, 68, 16, 54],
    [35, 69, 35, 94, 25, 94],
    [18, 77, 8, 89],
    [48, 77, 58, 87],
    [89, 8, 78, 20, 65, 28],
    [90, 36, 78, 49, 66, 56],
    [93, 63, 80, 78, 62, 92],
  ),
  院: P(
    [8, 94, 8, 10, 32, 10, 21, 36, 31, 50, 32, 62, 28, 69, 17, 68],
    [61, 6, 66, 17],
    [39, 33, 39, 18, 91, 18, 91, 33],
    [49, 37, 81, 37],
    [35, 55, 95, 55],
    [54, 56, 51, 77, 43, 88, 31, 95],
    [72, 56, 72, 90, 91, 90, 93, 79],
  ),
  茶: P(
    [8, 21, 92, 21],
    [30, 8, 30, 33],
    [70, 8, 70, 33],
    [50, 29, 31, 44, 5, 56],
    [50, 29, 69, 44, 95, 56],
    [16, 64, 84, 64],
    [50, 47, 50, 95, 38, 95],
    [32, 73, 12, 89],
    [66, 73, 87, 89],
  ),
  園: P(
    [7, 7, 93, 7, 93, 94, 7, 94, 7, 7],
    [25, 24, 75, 24],
    [50, 13, 50, 33],
    [16, 34, 84, 34],
    [28, 44, 72, 44, 72, 56, 28, 56, 28, 44],
    [47, 57, 20, 73],
    [40, 65, 40, 84, 54, 77],
    [51, 58, 65, 72, 83, 81],
    [76, 60, 64, 68],
  ),
  屋: P(
    [7, 89, 15, 69, 17, 9, 89, 9, 89, 26, 17, 26],
    [28, 38, 90, 38],
    [47, 38, 33, 57, 79, 52],
    [69, 44, 86, 60],
    [56, 57, 56, 87],
    [31, 71, 83, 71],
    [21, 88, 95, 88],
  ),
  海: P(
    [11, 9, 24, 20],
    [5, 35, 20, 45],
    [24, 60, 9, 88],
    [48, 5, 30, 37],
    [43, 17, 93, 17],
    [35, 77, 43, 32, 84, 32, 76, 94, 62, 94],
    [28, 54, 95, 54],
    [35, 77, 93, 77],
    [57, 37, 64, 48],
    [54, 60, 60, 70],
  ),
}
export const briefs = [
  {
    shop: '冰室',
    order: '明月冰室',
    title: '雨夜的冰室',
    tint: 0,
    task: '讓候車的街坊也能一眼分辨「明」和「月」。',
    words: ['明月冰室', '日日冰室', '星光茶室', '品味冰室'],
  },
  {
    shop: '書店',
    order: '山林書店',
    title: '午後的書店',
    tint: 1,
    task: '「木」放進「林」和「森」，縮小後還可辨認嗎？',
    words: ['山林書店', '森林書店', '小小書屋', '日光書室'],
  },
  {
    shop: '花店',
    order: '小小花店',
    title: '清晨的花店',
    tint: 2,
    task: '讓兩個小字和繁複的花束同時吸引注意。',
    words: ['小小花店', '花月', '山水花店', '花木園'],
  },
  {
    shop: '影院',
    order: '星光影院',
    title: '晚場的影院',
    tint: 3,
    task: '燈光會蓋過細節嗎？試在遠處看「影」字。',
    words: ['星光影院', '日月影院', '香港影院', '海上星光'],
  },
]
export const inks = [
  ['杏黃', '#fff3bc', '#ff7a44'],
  ['象牙', '#fffcda', '#ffa83d'],
  ['薄荷', '#bcffec', '#00eeb4'],
  ['櫻粉', '#ffdaf5', '#ff448b'],
  ['冰藍', '#d9f5ff', '#42bfff'],
]
export function newPiece(shop = 0) {
  const s = initType(['T01', 'T02', 'T06', 'T03'][shop])
  for (const [ch, grid] of Object.entries(extra))
    if ([...ch].length === 1) s.parts[ch] = structuredClone(grid)
  s.text = briefs[shop].order
  s.width = [8, 7, 8, 6][shop]
  s.round = shop % 2 ? 0 : 1
  return { s, shop, dye: briefs[shop].tint, spacing: 12, light: true }
}
export const keyFor = (s, ch) =>
  refs(s, ch)
    .map((a) => a[0])
    .find((k) => typeof k === 'string' && Object.hasOwn(s.parts, k))
export function validPiece(o) {
  const range = (a, n) => Number.isInteger(a) && a >= 0 && a < n
  try {
    return !!(
      o &&
      verify(o.s) &&
      range(o.shop, 4) &&
      range(o.dye, inks.length) &&
      range(o.spacing, 41) &&
      typeof o.light === 'boolean' &&
      o.s.parts.constructor === Object &&
      o.s.weight.constructor === Object &&
      JSON.stringify(o).length <= 41000
    )
  } catch {
    return false
  }
}
export function missingLetters(s, t) {
  return [...new Set([...t].filter((l) => !chars(s).includes(l)))]
}
export function setPhrase(s, t) {
  const a = [...t]
  if (a.length < 1 || a.length > 8 || a.some((x) => !/^\p{Script=Han}$/u.test(x)))
    throw Error('請輸入一至八個漢字。')
  const absent = missingLetters(s, t)
  if (absent.length + Object.keys(s.parts).length - Object.keys(outlines).length > 16)
    throw Error('自訂字已滿。請使用收錄的字，或在造字室先刪除不用的自訂字。')
  if (absent.length) return absent
  s.text = t
  s.key = keyFor(s, a[0]) || s.key
  return []
}
export function reading(target, answer, pace) {
  const t = [...target],
    a = [...answer.trim().replace(/\s/g, '')]
  if (!a.length || a.length > 8 || a.some((c) => !/^[\p{Script=Han}？?]$/u.test(c)))
    throw Error('以「？」代替看不清的字，最多八個字。')
  const cells = t.map((letter, i) => ({ letter, seen: a[i] || '？', ok: letter === a[i] }))
  return {
    target,
    guess: a.join(''),
    pace,
    cells,
    total: t.length,
    correct: cells.filter((o) => o.ok).length,
    extra: Math.max(0, a.length - t.length),
  }
}

// Show the same number of tiles for a two-character and an eight-character sign.
// Repeated characters stay clickable. Shape neighbours are suggestions, not
// a graded lexicon. A bank-assisted trial is logged separately from recall.
export function readingCards(word, random = Math.random) {
  const unique = [...new Set([...word])]
  if (!unique.length || [...word].length > 8 || unique.some((t) => !/^\p{Script=Han}$/u.test(t)))
    throw Error('店名須由一至八個漢字組成。')
  const families = [
    '日目曰白旦',
    '明朋朗朝',
    '月用日目',
    '冰水永泉',
    '室屋家定',
    '書晝畫晝',
    '林森本木未末',
    '上止土士',
    '花芳茶草',
    '小少水木',
    '山出幽',
    '店占唐廣',
    '影景映彩',
    '院完園圓',
    '星早晴昇',
    '光先元失',
    '品晶昌呂',
    '香春音昔',
    '港海河灣',
    '味妹未來',
    '大太天犬',
  ]
  function shuffled(list) {
    const nums = [...list]
    for (let i = nums.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[nums[i], nums[j]] = [nums[j], nums[i]]
    }
    return nums
  }
  const near = new Set(families.filter((s) => unique.some((c) => s.includes(c))).join(''))
  const deck = new Set([...unique, ...shuffled(near), ...shuffled(new Set(families.join('')))])
  return shuffled([...deck].slice(0, 12))
}
