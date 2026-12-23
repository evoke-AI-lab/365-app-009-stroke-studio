import { $, btn, prepare, paper, png, rect, label, sheet } from '../ui.js'
import { glyph, hull, effects, initType, outlines } from '../engines/glyphs.js'
import { raster, occurrence, sampleLetters } from '../engines/letterpress.js'
import { sign } from '../engines/sign.js'

const pigment = '#b03d24',
  ink = '#142e35'
function typeface(c, s, ch, x, y, size, fill, part = null) {
  c.beginPath()
  for (const stroke of glyph(s, ch, part)) {
    hull(stroke, s.round).forEach(([a, b], i) => {
      const u = x + (a * size) / 100,
        v = y + (b * size) / 100
      if (i) c.lineTo(u, v)
      else c.moveTo(u, v)
    })
    c.closePath()
  }
  c.fillStyle = fill
  c.fill()
}

export function drawSamples(container, s) {
  const letters = sampleLetters(s),
    original = initType(s.k)
  if (container.dataset.key !== letters.join('')) {
    container.innerHTML = letters
      .map(
        (ch) =>
          `<button data-act="pick" data-k="${ch}" aria-label="比較「${ch}」的留白"><canvas class="letterPair" aria-hidden="true"></canvas><span></span></button>`,
      )
      .join('')
    container.dataset.key = letters.join('')
    container.dataset.size = String(letters.length)
  }
  for (const b of container.children) {
    const ch = b.dataset.k,
      c = prepare($('canvas', b), 202, 88, 2)
    const custom = !outlines[s.key] && ch === s.key
    if (!custom) {
      typeface(c, original, ch, 3, 1, 86, '#8e8171')
      c.strokeStyle = '#927e69'
      c.lineWidth = 2.2
      c.lineCap = 'round'
      c.lineJoin = 'round'
      c.beginPath()
      c.moveTo(91, 44)
      c.lineTo(110, 44)
      c.moveTo(103, 37)
      c.lineTo(110, 44)
      c.lineTo(103, 51)
      c.stroke()
    }
    const x = custom ? 58 : 113
    typeface(c, s, ch, x, 1, 86, ink)
    typeface(c, s, ch, x, 1, 86, pigment, s.key)
    $('span', b).textContent = custom
      ? '自訂字 · ' + ch
      : ch + '　' + occurrence(s, ch) + ' 個「' + s.key + '」'
  }
}

function tiles(c, r, x, y, size) {
  const step = size / r.n
  rect(c, x, y, size, size, 0, '#fcfaf4')
  for (let i = 0; i < r.mask.length; i++) {
    const col = i % r.n,
      row = Math.floor(i / r.n)
    c.fillStyle = r.mask[i] ? ink : r.cells[i] ? '#64e6b3' : '#fcfaf4'
    c.fillRect(x + step * col, y + step * row, step + 0.35, step + 0.35)
  }
  if (step >= 5) {
    c.beginPath()
    for (let i = 1; i < r.n; i++) {
      c.moveTo(x + i * step, y)
      c.lineTo(x + i * step, y + size)
      c.moveTo(x, y + i * step)
      c.lineTo(x + size, y + i * step)
    }
    c.strokeStyle = '#958a7540'
    c.lineWidth = 0.75
    c.stroke()
  }
  c.strokeStyle = '#8b7a5936'
  c.strokeRect(x, y, size, size)
}
function compare(c, s, ch, n) {
  const orig = initType(s.k)
  const widths = [0, 1].map((i) => raster(i ? s : orig, ch, n))
  const has = Boolean(glyph(orig, ch).length)
  rect(c, 0, 0, 840, 450, 0, '#f8f3e9')
  for (const [i, r] of widths.entries()) {
    const x = i * 420,
      center = x + 210
    const blank = !i && !has
    label(c, i ? '改稿' : blank ? '自訂字' : '原稿', center, 37, 26, i ? pigment : ink, 'center', 720)
    if (blank) {
      label(c, '原字庫未收錄', center, 218, 23, '#756650', 'center')
      continue
    }
    tiles(c, r, x + 55, 73, 310)
    label(c, r.enclosed + ' 個封閉空隙　·　' + r.area + ' 格', center, 418, 23, ink, 'center')
  }
  return widths
}
function card(s, ch, n, preview) {
  const c = paper(1200, 1500)
  rect(c, 0, 0, 1200, 1500, 0, '#f8f3e9')
  label(c, '一筆造字　/　' + s.k, 58, 60, 30, ink)
  label(c, 'DD365   009      ×      視覺藝術', 1142, 60, 25, pigment, 'right', 670)
  if (!preview) {
    preview = paper(20, 20).canvas
    sign(preview, s)
  }
  c.save()
  c.beginPath()
  c.roundRect(58, 108, 1084, 548, 22)
  c.clip()
  c.drawImage(preview, 58, 108, 1084, 548)
  c.restore()
  label(c, s.text, 58, 728, 60, ink, 'left', 760, 630)
  label(c, '「' + ch + '」　' + n + ' × ' + n + ' 格', 1142, 728, 34, pigment, 'right', 650)
  c.save()
  c.translate(58, 782)
  c.scale(1084 / 840, 1084 / 840)
  compare(c, s, ch, n)
  c.restore()
  rect(c, 58, 1386, 1084, 2, 0, '#bbac91')
  rect(c, 58, 1420, 24, 24, 3, '#64e6b3')
  label(c, '綠色代表封閉空隙。方格圖以每格中心取樣。', 96, 1433, 25, ink)
  label(c, (s.round ? '圓頭' : '方頭') + '　筆粗 ' + s.width, 1142, 1433, 25, pigment, 'right')
  return c.canvas
}

export function microscope(s, first, apply, preview, grid = 24) {
  let ch = first
  const group = effects(s, s.key)
  const d = sheet(
    '小字試印',
    `<div class="printroom">
      <div class="between"><label for="sampleChar">比較 <select id="sampleChar">${group.map((g) => `<option ${ch === g ? 'selected' : ''}>${g}</option>`).join('')}</select></label><span id="inkScale"></span></div>
      <canvas id="inkTest" role="img" aria-label="原稿和新稿的方格試印"></canvas>
      <div class="sampleSize"><span>小字</span><input type="range" min="8" max="40" value="${grid}" id="sampleSize" aria-label="每邊的格數"><span>大字</span></div>
      <div class="tinyLine"><span>實際大小</span><canvas id="trueSize"></canvas><span>原稿與改稿</span></div>
      <p id="spaceReport" aria-live="polite"></p>
      <p class="muted">綠色標記封閉的空隙。每格取中心點，只沿上下左右找相連的空格。試換一個字或拉動滑桿，看看哪些空隙會消失。實際印刷效果因裝置而異。</p>
    </div>`,
    btn('useSample', '放到招牌', 'Type', 'normal') + btn('saveSample', '下載對照卡', 'Download', 'primary'),
    'inkLens',
  )
  const n = () => +$('#sampleSize', d).value
  function update() {
    ch = $('#sampleChar', d).value
    const r = n()
    const [a, b] = compare(prepare($('#inkTest', d), 840, 450, 1.6), s, ch, r)
    $('#inkScale', d).textContent = r + ' × ' + r + ' 格'
    const actual = $('#trueSize', d)
    actual.width = r * 2 + 24
    actual.height = r
    actual.style.width = actual.width + 'px'
    const ctx = actual.getContext('2d')
    for (const [i, data] of [a, b].entries()) {
      ctx.fillStyle = ink
      data.mask.forEach((v, k) => {
        if (v) ctx.fillRect(i * (r + 24) + (k % r), Math.floor(k / r), 1, 1)
      })
    }
    const change = b.enclosed - a.enclosed
    $('#spaceReport', d).textContent = outlines[s.key]
      ? '「' +
        ch +
        '」的封閉空隙由 ' +
        a.enclosed +
        ' 個變為 ' +
        b.enclosed +
        ' 個。' +
        (change < 0
          ? '哪兩筆連在一起，或開了缺口？'
          : change > 0
            ? '哪些筆畫圍出了新的空間？'
            : '空隙數目相同，形狀和大小有沒有改變？')
      : '自訂字有 ' + b.enclosed + ' 個封閉空隙。縮小後仍能辨認嗎？'
  }
  $('#sampleSize', d).oninput = update
  $('#sampleChar', d).onchange = update
  $('[data-act=useSample]', d).onclick = () => {
    d.close()
    apply(ch)
  }
  $('[data-act=saveSample]', d).onclick = () => png(s.text + '-' + ch + '-試印', card(s, ch, n(), preview))
  update()
}
