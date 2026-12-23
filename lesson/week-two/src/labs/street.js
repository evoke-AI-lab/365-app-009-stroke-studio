import { $, $$, say, paper, rect, label, png, download, files, press } from '../ui.js'
import {
  mount,
  ic,
  fire,
  txt,
  chip,
  panel,
  range,
  dataFile,
  unpack,
  readFile,
  loadImg,
  lim,
  bindDrag,
} from './room.js'
import {
  briefs,
  newPiece,
  validPiece,
  inks,
  setPhrase,
  reading,
  readingCards,
  keyFor,
} from '../engines/shop-project.js'
import { chars, refs, outlines, makeFont, recipes } from '../engines/glyphs.js'
import { pathChar } from '../engines/sign.js'
import { freehand, outlinesSVG } from '../engines/letterpress.js'
import { together, passOn } from '../../../soundtrack/src/transfer.js'
import shopSrc from '../../art/street.webp'
// icons: Delete

const product = 'dd365-sign-4'
const boards = [
  [398, 172, 601, 93],
  [407, 178, 571, 93],
  [402, 169, 585, 87],
  [389, 156, 610, 88],
]
function letters(c, p, wide = false) {
  const { s, dye, light, shop, spacing } = p
  const [x, y, width, h] = boards[shop],
    a = [...s.text],
    size = Math.min(h * 1.045, width / (a.length + ((a.length - 1) * spacing) / 100))
  const step = size * (1 + spacing / 100)
  c.save()
  c.translate(x, y)
  c.scale(Math.min(1.18, width / ((a.length - 1) * step + size)), 1)
  for (let [i, ch] of a.entries()) {
    pathChar(c, s, ch, (i - (a.length - 1) / 2) * step - size / 2, -size / 2, size)
    const [, b, g] = inks[dye]
    c.save()
    c.shadowColor = '#000b'
    c.shadowOffsetY = 3
    c.shadowBlur = 3
    c.fillStyle = '#291d1b'
    c.fill()
    c.shadowOffsetY = 0
    if (light) {
      c.shadowColor = g
      c.shadowBlur = wide ? 28 : 17
      c.fillStyle = g
      c.fill()
      c.shadowBlur = 6
      c.fillStyle = b
      c.fill()
      c.shadowBlur = 0
      c.lineWidth = 0.8
      c.strokeStyle = '#ffffff9c'
      c.stroke()
    } else {
      c.fillStyle = b
      c.shadowBlur = 0
      c.fill()
    }
    c.restore()
  }
  c.restore()
}
let image
function render(canvas, p, { small = false } = {}) {
  if (!image) return
  let c = canvas.getContext('2d')
  const w = canvas.width,
    h = canvas.height
  c.save()
  c.scale(w / 768, h / 512)
  c.drawImage(
    image,
    ((p.shop % 2) * image.width) / 2 + 1,
    (Math.floor(p.shop / 2) * image.height) / 2 + 1,
    image.width / 2 - 2,
    image.height / 2 - 2,
    0,
    0,
    768,
    512,
  )
  letters(c, p, !small)
  c.restore()
}
function signPicture(p, width = 1536) {
  const c = paper(width, Math.round((width * 2) / 3))
  render(c.canvas, p, { small: width < 500 })
  return c.canvas
}
function exhibition(items, from, comparison = false) {
  const w = items.length > 1 ? 2 : 1,
    n = Math.ceil(items.length / w),
    c = paper(w * 798 + 30, n * 589 + 147 + (comparison ? 154 : 0))
  rect(c, 0, 0, c.canvas.width, c.canvas.height, 0, '#f5ebdb')
  label(c, comparison ? '甲乙招牌對照' : '全班的招牌街', 30, 59, 38, '#32271c', 'left', 800)
  label(c, 'DD365    /    009      一筆造字', c.canvas.width - 35, 61, 18, '#976344', 'right', 640)
  items.forEach((v, i) => {
    const x = 30 + (i % w) * 798,
      y = 116 + Math.floor(i / w) * 589
    c.drawImage(signPicture(v, 768), x, y)
    label(
      c,
      (comparison ? ['甲', '乙'][i] : String(from + i + 1).padStart(2, '0')) + '     ' + v.s.text,
      x,
      y + 543,
      24,
      '#39281a',
      'left',
      700,
      480,
    )
    label(
      c,
      briefs[v.shop].shop + '    /    ' + inks[v.dye][0] + '   ' + (v.light ? '亮燈' : '平塗'),
      x + 768,
      y + 543,
      20,
      '#785639',
      'right',
      600,
    )
    if (comparison) {
      rect(c, x, y + 581, 768, 72, 12, '#fff9eb')
      label(
        c,
        '筆畫　' + v.s.width + '　　字距　' + v.spacing + '%　　' + (v.s.round ? '圓頭' : '方頭'),
        x + 26,
        y + 617,
        25,
        '#763a21',
      )
    }
  })
  if (comparison)
    label(c, '哪個字比較容易看清？請在兩個版本圈出同一筆畫，說明一項設計上的取捨。', 32, 828, 26, '#593e29')
  return c.canvas
}
function present(c, p) {
  c.width = 1450
  c.height = 1720
  const g = c.getContext('2d')
  rect(g, 0, 0, 1450, 1720, 0, '#f1ebdd')
  g.drawImage(signPicture(p), 40, 40, 1370, 914)
  label(g, '香港街角     ⁄     ' + briefs[p.shop].shop, 70, 1036, 30, '#914722')
  label(g, 'DD365     •     009', 1380, 1036, 25, '#655342', 'right')
  const l = [...p.s.text],
    size = Math.min(260, 1240 / l.length)
  l.forEach((ch, i) => {
    pathChar(g, p.s, ch, 725 + (i - l.length / 2) * size, 1226 - size / 2, size)
    g.fillStyle = '#142b2c'
    g.fill()
  })
  rect(g, 67, 1412, 1316, 2, 0, '#cfbfab')
  const proof = [
    ...new Set([...p.s.text, '品', '森', '回', '日', '月', '花', '明', '山', '水', '林', '早', '香', '港']),
  ].slice(0, 11)
  proof.forEach((ch, i) => {
    pathChar(g, p.s, ch, 68 + i * 121, 1466, 92)
    g.fillStyle = '#913e25'
    g.fill()
  })
  label(
    g,
    '字距  ' +
      p.spacing +
      '%      /      筆畫  ' +
      p.s.width +
      '      /      ' +
      (p.s.round ? '圓頭' : '方頭'),
    70,
    1634,
    26,
    '#413d37',
  )
  label(g, '一筆造字', 1380, 1634, 26, '#413d37', 'right')
}
const meta = {
  name: '招牌街',
  lab: '造字室',
  icon: 'PenLine',
  notes: [
    [
      '一人設計，一人辨讀',
      '請設計者從四間店選一間，自訂店名，改動筆畫、字距和燈色。把招牌交給尚未看過的同學，在限時辨讀後指出看錯的一筆。',
    ],
    [
      '兩輪才有比較',
      '先按「保留這一版」。修改後，請另一位同學用相同時限再試。若學生未熟悉中文輸入，可按「點選字卡」。字卡會提示答案，請分開比較打字和字卡的紀錄，並保持距離及時限相同。',
    ],
    [
      '試印或手寫',
      '在造字室拖動「口」的兩個角，觀察共用部件。也可輸入字庫以外的漢字，手繪後直接掛上招牌。這套筆畫是設計練習，請參照教師示範核對字形。',
    ],
    [
      '收集全班作品',
      '每組下載一份招牌工作檔。教師在「全班的街」一次匯入最多四十份。每張展板顯示六間店，逐頁下載。可把全班的街另存後重開。檔案不需要學生姓名。',
    ],
    [
      '輸出與授權',
      '只有自己設計的字形會寫入示例字型及字樣向量圖，插畫只會出現在招牌和海報上。請先核對素材使用範圍。',
    ],
  ],
}
export function openStreet() {
  mount(meta, (api) => {
    const { host } = api
    let jobs = briefs.map((_, i) => newPiece(i)),
      slot = 0,
      p = jobs[0],
      cuts = [],
      street = [],
      turns = [],
      oldLab = false,
      far = false,
      dirty = false
    host.innerHTML = `<div class="rTopline"><div><div class="rMeta">${ic('Store', 16)} 香港街角　/　視覺傳意</div><h2>只看一秒，能讀出店名嗎？</h2></div>${fire('street', '全班的街', 'GalleryHorizontalEnd')}</div>
 <div class="rSplit"><div class="rStack">
 <div class="rFrame stFrame"><canvas width="1536" height="1024" id="stStage" aria-label="店面即時預覽"></canvas>
 <div class="stOverlay">${fire('night', '熄燈', 'Lightbulb') + fire('far', '退後看', 'ScanEye')}</div></div>
 <div id="stShops" class="stShops">${briefs.map((b, i) => `<button type="button" data-do="shop:${i}" aria-pressed="${i === 0}"><canvas width="312" height="208"></canvas><span>${b.shop}</span></button>`).join('')}</div>
 </div>
 <div class="rStack"><section class="rCard rStack">
 <div class="rBetween"><div class="rTag" id="stName"></div>${fire('rename', '改店名', 'Type', 'rLink')}</div>
 <div id="stText" class="stWords"></div>
 <div><div id="stTints" class="rBetween">${inks.map(([name, b, g], i) => `<button data-do="tint:${i}" aria-label="${name}" title="${name}" style="--ink4:${g};--ink5:${b}"></button>`).join('')}</div></div>
 <div class="stDials">${range('stWidth', '筆畫粗幼', 8, 3, 15)}${range('stGap', '字距', 12, 0, 40)}</div>
 <div class="rBetween"><div class="rGroup">${chip('cap:0', '方頭', false) + chip('cap:1', '圓頭', true)}</div>${fire('keep', '保留這一版', 'CopyPlus', 'rSm')}</div>
 <hr><p class="rFoot" id="stBrief"></p>
 <div class="rGroup">${fire('read', '交給同學辨讀', 'Eye', 'rMain rBig') + fire('poster', '海報', 'Image', 'rBig')}</div>
 </section>
 <div id="stCuts" class="rStack"></div></div></div>`
    const ready = loadImg(shopSrc).then((o) => {
      image = o
      refresh()
    })
    function change(v) {
      jobs[slot] = v
      p = v
      dirty = true
      refresh()
    }
    function refresh(redraw = true) {
      $('#stName').innerHTML = ic('Store', 17) + '委託 ' + (slot + 1) + '　' + briefs[slot].title
      $('#stBrief').textContent = briefs[slot].task + ' 點字可修改筆畫。'
      $('#stText').innerHTML = [...p.s.text]
        .map(
          (ch, i) =>
            `<button data-do="pen:${i}" title="修改「${ch}」的筆畫" aria-label="修改${ch}"><canvas width="148" height="148"></canvas><i>${ic('Pencil', 12)}</i></button>`,
        )
        .join('')
      $$('#stText canvas').forEach((n, i) => {
        const c = n.getContext('2d')
        pathChar(c, p.s, [...p.s.text][i], 4, 4, 140)
        c.fillStyle = '#452f1f'
        c.fill()
      })
      for (let [n, v] of [
        ['stWidth', p.s.width],
        ['stGap', p.spacing],
      ]) {
        $('#' + n).value = v
        $('#' + n + 'Val').textContent = v + (n === 'stGap' ? '%' : '')
      }
      $$('[data-do^="shop:"]').forEach((b, i) => {
        press(b, i === slot)
        if (redraw || i === slot) render($('canvas', b), jobs[i], { small: true })
      })
      $$('[data-do^="cap:"]').forEach((b, i) => press(b, p.s.round === i))
      $$('#stTints button').forEach((b, i) => press(b, p.dye === i))
      for (const [k, t] of [
        ['night', p.light ? '關燈' : '亮燈'],
        ['far', far ? '走近看' : '退後看'],
      ]) {
        const b = $('[data-do="' + k + '"]')
        $('span', b).textContent = t
        b.setAttribute('aria-label', t)
      }
      $('#stStage').setAttribute('aria-label', briefs[slot].shop + '招牌「' + p.s.text + '」')
      $('#stStage').classList.toggle('stFar', far)
      render($('#stStage'), p)
      $('#stCuts').innerHTML = cuts.length
        ? `<div class="rBetween"><b>先前版本　${cuts.length}</b>${fire('pair', '並排比較', 'GalleryHorizontalEnd', 'rSm')}</div><div class="stCutRow">${cuts.map((c, i) => `<button data-do="recall:${i}" aria-label="取回版本 ${i + 1}"><canvas width="240" height="160"></canvas><span>${i + 1}</span></button>`).join('')}</div>`
        : ''
      $$('#stCuts canvas').forEach((m, i) => render(m, cuts[i], { small: true }))
    }
    function keep() {
      if (JSON.stringify(cuts.at(-1)) !== JSON.stringify(p)) cuts = [...cuts.slice(-5), structuredClone(p)]
      refresh()
      say('已保留在本頁，可繼續修改。最多保留最近六版。')
    }
    $('#stWidth').oninput = (e) => {
      p.s.width = +e.target.value
      dirty = true
      refresh(false)
    }
    $('#stGap').oninput = (e) => {
      p.spacing = +e.target.value
      refresh(false)
    }
    function editText() {
      const d = panel(
        '改店名',
        `<div class="rStack"><label>輸入一至八個漢字。字庫尚未收錄的字可親手繪製。<input class="rField" id="stPhrase" value="${p.s.text}" autocomplete="off" placeholder="店名"></label>
  <div class="rButtons">${briefs[slot].words.map((w) => fire('phrase:' + w, w, '', 'rSm')).join('')}</div><details><summary>選用字庫中的字</summary><div class="stAlpha">${chars(
    p.s,
  )
    .map((ch) => fire('letter:' + ch, ch))
    .join('')}</div></details><p id="stPhraseErr" role="status"></p></div>`,
        fire('@close', '取消') + fire('applyName', '掛上招牌', 'Check', 'rMain'),
      )
      $('#stPhrase', d).onkeydown = (e) => {
        if (e.key === 'Enter' && !e.isComposing) $('[data-do=applyName]', d).click()
      }
    }
    function adopt(t, d) {
      let clone = structuredClone(p),
        absent
      try {
        absent = setPhrase(clone.s, t)
      } catch (e) {
        $('#stPhraseErr').textContent = e.message
        return
      }
      d.close()
      function next() {
        if (absent.length) {
          const ch = absent.shift()
          hand(clone, ch, next, true)
          return
        }
        setPhrase(clone.s, t)
        change(clone)
      }
      next()
    }
    function pen(i) {
      const ch = [...p.s.text][+i],
        opts = [
          ...new Set(
            refs(p.s, ch)
              .map((t) => t[0])
              .filter((r) => typeof r === 'string'),
          ),
        ]
      if (!opts.length) {
        panel(
          '「' + ch + '」是固定範字',
          '<p>這個字的筆畫固定。改店名時可以手寫字庫以外的漢字，或選用含「口」和「木」的字來改動共用部件。</p>',
          fire('goName', '改店名', 'Type', 'rMain'),
        )
        return
      }
      if (opts.length === 1) return hand(structuredClone(p), opts[0], change)
      panel(
        '「' + ch + '」的部件',
        `<div class="rProse"><p>選擇要改寫的部件，其他使用相同部件的字也會改變。</p><div class="rGroup">${opts.map((x) => fire('part:' + x, x, 'PenLine')).join('')}</div></div>`,
      )
    }
    function hand(piece, ch, done, empty = false) {
      const s = piece.s,
        base = structuredClone(s.parts[ch] || []),
        stack = []
      s.parts[ch] = structuredClone(base)
      s.key = ch
      let d = panel(
        (empty ? '新字' : '手寫部件') + '「' + ch + '」',
        `<div class="rStack"><p>${empty ? '在方格內逐筆寫出這個字。' : '按「重寫」或在原有筆畫上加筆。共用這個部件的字也會改變。'}</p><div class="stPad"><canvas id="stHand" width="500" height="500" aria-label="手寫方格"></canvas><b>${ch}</b></div>
 <div class="rBetween"><div class="rButtons">${fire('erase', '重寫', 'Eraser', 'rSm') + fire('eraseOne', '復原', 'Undo2', 'rSm')}</div><small id="stCount"></small></div></div>`,
        fire('@close', '取消') + fire('handOK', empty ? '完成這個字' : '掛上招牌', 'Check', 'rMain'),
      )
      const can = $('#stHand', d),
        c = can.getContext('2d')
      function draw() {
        c.clearRect(0, 0, 500, 500)
        c.fillStyle = '#332a20'
        c.lineCap = s.round ? 'round' : 'square'
        c.lineWidth = s.width * 5
        c.strokeStyle = '#332a20'
        for (let [x, y, w, h] of s.parts[ch]) {
          c.beginPath()
          c.moveTo(x * 5, y * 5)
          c.lineTo(w * 5, h * 5)
          c.stroke()
        }
        $('#stCount', d).textContent = s.parts[ch].length + ' / 48 線段'
        $('[data-do=handOK]', d).disabled = !s.parts[ch].length
        $('[data-do=eraseOne]', d).disabled = !stack.length
      }
      let pts = [],
        before = []
      const unit = (n) => lim(Math.round(n / 5), 3, 97)
      bindDrag(
        can,
        (x, y) => {
          if (s.parts[ch].length === 48) {
            say('已用盡線段，請先復原。')
            return false
          }
          before = s.parts[ch]
          pts = [[unit(x), unit(y)]]
        },
        (x, y) => {
          if (pts.length < 1000) pts.push([unit(x), unit(y)])
          s.parts[ch] = before.concat(freehand(pts, 48 - before.length))
          draw()
        },
        (x, y, e) => {
          if (e.type === 'pointercancel') s.parts[ch] = before
          else {
            pts.push([unit(x), unit(y)])
            let add = freehand(pts, 48 - before.length)
            if (add.length) {
              stack.push(before)
              s.parts[ch] = before.concat(add)
            }
          }
          draw()
        },
      )
      $('[data-do=erase]', d).onclick = () => {
        if (s.parts[ch].length) stack.push(s.parts[ch])
        s.parts[ch] = []
        draw()
      }
      $('[data-do=eraseOne]', d).onclick = () => {
        s.parts[ch] = stack.pop() || []
        draw()
      }
      $('[data-do=handOK]', d).onclick = () => {
        d.close()
        done(piece)
      }
      draw()
    }

    function test() {
      let frame,
        pace = 1000,
        timer,
        copy = structuredClone(p)
      const d = panel('一眼辨招牌', '', '', 'wide4 stTrial')
      const body = $('.dBody', d)
      function intro() {
        body.innerHTML = `<div class="stTest"><div class="stMark">${ic('Eye', 60)}</div><h2>請把畫面交給同學</h2><p>按開始後，招牌會短暫出現。請記下店名。</p><div class="rGroup">${[500, 1000, 2000, 0].map((t) => chip('speed:' + t, t ? t / 1000 + ' 秒' : '不限時', t === pace)).join('')}</div>${fire('flash', '開始辨讀', 'Play', 'rMain rBig')}</div>`
        $$('[data-do^="speed:"]', d).forEach(
          (b) =>
            (b.onclick = () => {
              pace = +b.dataset.do.split(':')[1]
              intro()
            }),
        )
        $('[data-do=flash]', d).onclick = () => {
          body.innerHTML = `<div class="stBlack"><canvas width="768" height="512" aria-label="招牌出現，請記下店名"></canvas></div>${pace ? '' : fire('finished', '我已看完', 'Check', 'rWide')}`
          const c = $('canvas', d)
          render(c, copy)
          frame = requestAnimationFrame(() => {
            if (pace) timer = setTimeout(answer, pace)
            else $('[data-do=finished]', d).onclick = answer
          })
        }
      }
      function answer() {
        body.innerHTML = `<div class="stTest stReply"><h2>你看到甚麼店名？</h2>
   <input id="stAnswer" aria-label="看到的店名" autocapitalize="off" spellcheck="false" autocomplete="off" class="rField" placeholder="看不清的字可用「？」代替">
   <details class="stHelper"><summary>點選字卡</summary><div class="stKeys"></div>
   <div class="rGroup">${fire('miss', '看不清？', '', 'rSm') + fire('eraseCard', '刪去一字', 'Delete', 'rSm')}</div>
   <small>按次序選字，同一張字卡可重複使用。</small></details>
   <p id="stReadErr" role="status"></p>${fire('checkName', '揭曉', 'Eye', 'rMain rWide') + fire('retryFlash', '重看一次', 'RefreshCw', 'rLink')}</div>`
        const input = $('#stAnswer', d),
          helper = $('.stHelper', d),
          box = $('.stKeys', d),
          issue = $('#stReadErr', d)
        let aided = false
        function append(letter) {
          aided = true
          const word = [...input.value.trim().replace(/\s/g, '')]
          if (letter && word.length >= 8) {
            issue.textContent = '最多八個字。請先刪去一字。'
            return
          }
          if (letter) word.push(letter)
          else word.pop()
          input.value = word.join('')
          issue.textContent = ''
        }
        helper.ontoggle = () => {
          if (!helper.open || box.childElementCount) return
          aided = true
          for (const c of readingCards(copy.s.text)) {
            const b = document.createElement('button')
            b.type = 'button'
            b.textContent = c
            b.onclick = () => append(c)
            box.append(b)
          }
        }
        $('[data-do=miss]', d).onclick = () => append('？')
        $('[data-do=eraseCard]', d).onclick = () => append('')
        $('[data-do=retryFlash]', d).onclick = intro
        input.onkeydown = (e) => {
          if (e.key === 'Enter' && !e.isComposing) $('[data-do=checkName]', d).click()
        }
        $('[data-do=checkName]', d).onclick = () => {
          let r
          try {
            r = reading(copy.s.text, input.value, pace)
          } catch (e) {
            $('#stReadErr', d).textContent = e.message
            return
          }
          r.mode = aided ? '字卡' : '自行輸入'
          turns = [{ copy, r }, ...turns].slice(0, 12)
          body.innerHTML = `<div class="stTest"><h2>${r.correct} / ${r.total} 個位置相同</h2><div class="stRead">${r.cells.map((x) => `<span class="${x.ok ? 'right' : 'wrong'}"><b>${txt(x.letter)}</b><i>${x.ok ? '✓' : txt(x.seen)}</i></span>`).join('')}</div><p>上排是店名，下排是讀出的字。${r.extra ? '另多讀了 ' + r.extra + ' 個字。' : ''}</p><p>${r.correct === r.total ? '再試更短時間，或請另一位同學看看修改後的版本。' : '找出容易混淆的位置。改動一筆或增加字距，再請另一位同學試讀。'}</p>${fire('@close', '交還設計者', 'PenLine', 'rMain') + fire('history', '對照兩輪', 'GalleryHorizontalEnd', 'rLink')}</div>`
          $('[data-do=history]', d).onclick = () => {
            d.close()
            history()
          }
        }
      }
      intro()
      d.addEventListener(
        'close',
        () => {
          clearTimeout(timer)
          cancelAnimationFrame(frame)
        },
        { once: true },
      )
    }
    function history() {
      const d = panel(
        '辨讀紀錄',
        `<div class="rStack">${turns.map(({ r }, i) => `<div class="stTurn"><canvas width="264" height="176"></canvas><div><b>${txt(r.target)}　${r.correct} / ${r.total}</b><p>${r.mode}　${r.pace ? r.pace / 1000 + ' 秒' : '不限時'}　讀作「${txt(r.guess)}」</p></div>${fire('turn:' + i, '取回', '', 'rSm')}</div>`).join('')}<p>最近十二輪只留在本頁。比較不同設計時，請保持相同的作答方式、時限及距離。</p></div>`,
        fire('saveTurns', '下載紀錄', 'Download', 'rMain'),
        'wide4',
      )
      $$('canvas', d).forEach((a, i) => render(a, turns[i].copy))
    }
    function results() {
      const c = paper(1280, 150 + turns.length * 218)
      rect(c, 0, 0, c.canvas.width, c.canvas.height, 0, '#fffbed')
      label(c, '招牌辨讀紀錄', 48, 60, 40, '#30271d')
      label(c, '一筆造字     /     DD365', 1230, 60, 23, '#835c40', 'right')
      turns.forEach(({ copy, r }, i) => {
        let y = i * 218 + 120
        c.drawImage(signPicture(copy, 285), 48, y)
        label(c, '店名    ' + r.target, 385, y + 42, 31, '#30271d')
        label(c, '讀作    ' + r.guess, 385, y + 96, 27, '#a13a16')
        label(
          c,
          r.mode +
            '　／　' +
            (r.pace ? r.pace / 1000 + ' 秒' : '不限時') +
            '　／　筆畫 ' +
            copy.s.width +
            '　／　字距 ' +
            copy.spacing +
            '%',
          385,
          y + 151,
          24,
          '#76604e',
        )
        label(c, r.correct + ' / ' + r.total, 1215, y + 85, 49, '#30271d', 'right')
      })
      png('招牌辨讀紀錄', c.canvas)
    }
    function pair() {
      const a = cuts.at(-1)
      if (!a) return
      const d = panel(
        '上次保留的版本和目前設計',
        `<div class="stAB"><section><canvas width="768" height="512"></canvas><b>甲　筆畫 ${a.s.width}　字距 ${a.spacing}%</b></section><section><canvas width="768" height="512"></canvas><b>乙　筆畫 ${p.s.width}　字距 ${p.spacing}%</b></section></div>`,
        fire('savePair', '下載對照圖', 'Download', 'rMain'),
        'wide4',
      )
      $$('canvas', d).forEach((n, i) => render(n, i ? p : a))
      $('[data-do=savePair]', d).onclick = () => png('兩版招牌', exhibition([a, p], 0, true))
    }
    function poster() {
      let d = panel(
        '字樣海報',
        '<canvas class="stPoster"></canvas>',
        fire('savePoster', '下載海報', 'Download', 'rMain'),
      )
      present($('canvas', d), p)
      $('[data-do=savePoster]', d).onclick = () => png(p.s.text + '-海報', $('canvas', d))
    }
    function wall(start = 0) {
      const d = panel(
        '全班的招牌街',
        '',
        fire('pool', '收集工作檔', 'FolderOpen') + fire('saveStreet', '下載這頁', 'Download', 'rMain'),
        'wide4',
      )
      const body = $('.dBody', d)
      function build() {
        let source = street.length ? street : jobs,
          page = source.slice(start, start + 6)
        body.innerHTML = `<div class="rStack"><p>${street.length ? '共 ' + street.length + ' 間店。按作品可取回副本或調整排列。' : '這是四間小店的預覽。加入自己的設計或一次選取全班的招牌工作檔。'}</p>
    <div class="stWall">${page.map((v, i) => `<button data-do="item:${i + start}"><canvas width="600" height="400"></canvas><span>${i + start + 1}　${txt(v.s.text)}</span></button>`).join('')}</div>
    <div class="rBetween"><div class="rButtons">${fire('addShop', '加入我的店', 'Plus', 'rSm') + (street.length ? fire('bundle', '整條街存檔', 'Save', 'rSm') : '')}</div>${source.length > 6 ? `<div class="rRow">${fire('slideBack', '上一頁', 'ChevronLeft', 'rIcon', start ? '' : 'disabled')}${Math.floor(start / 6) + 1}/${Math.ceil(source.length / 6)}${fire('slideNext', '下一頁', 'ChevronRight', 'rIcon', start + 6 >= source.length ? 'disabled' : '')}</div>` : ''}</div><small role="status" id="stFeed"></small></div>`
        $$('canvas', body).forEach((c, i) => render(c, page[i]))
        const bind = (key, fn) => {
          const n = $('[data-do="' + key + '"]', d)
          if (n) n.onclick = fn
        }
        bind('saveStreet', () => png('招牌街-' + (1 + Math.floor(start / 6)), exhibition(page, start)))
        bind('slideBack', () => {
          start -= 6
          build()
        })
        bind('slideNext', () => {
          start += 6
          build()
        })
        bind('addShop', () => {
          if (street.length >= 40) {
            $('#stFeed').textContent = '本次展覽已達四十份。'
            return
          }
          street.push(structuredClone(p))
          start = Math.floor((street.length - 1) / 6) * 6
          build()
        })
        bind('bundle', () => dataFile('dd365-street-4', street, '全班招牌街'))
        bind('pool', () => {
          const q = document.createElement('input')
          q.type = 'file'
          q.multiple = true
          q.accept = '.json,application/json'
          q.onchange = async () => {
            if (!q.files.length) return
            let num = 0,
              bad = 0,
              excess = 0
            for (let f of [...q.files].slice(0, 40)) {
              try {
                let list
                try {
                  list = [await unpack(f, product, validPiece)]
                } catch {
                  list = await unpack(
                    f,
                    'dd365-street-4',
                    (a) => Array.isArray(a) && a.length > 0 && a.length <= 40 && a.every(validPiece),
                    1700000,
                  )
                }
                if (list.length + street.length > 40) {
                  excess += list.length
                  continue
                }
                street.push(...list)
                num += list.length
              } catch {
                bad++
              }
            }
            start = 0
            build()
            $('#stFeed', d).textContent =
              '已加入 ' +
              num +
              ' 間店。' +
              (bad ? '無法辨認 ' + bad + ' 份。' : '') +
              (excess || q.files.length > 40 ? '每次展覽最多四十份，多出的檔案未加入。' : '')
          }
          q.click()
        })
        $$('[data-do^="item:"]', d).forEach(
          (n, i) =>
            (n.onclick = () => {
              const id = start + i
              if (!street.length) {
                slot = id
                p = jobs[slot]
                refresh()
                d.close()
                return
              }
              const v = source[id],
                pop = panel(
                  v.s.text,
                  `<div class="rStack"><canvas width="768" height="512"></canvas><div class="rGroup">${fire('left', '向前移', 'ArrowLeft', '', id ? '' : 'disabled') + fire('right', '向後移', 'ArrowRight', '', id < source.length - 1 ? '' : 'disabled')}</div></div>`,
                  fire('remove', '移出展板', 'Trash2') + fire('use', '取回副本', 'Copy', 'rMain'),
                )
              render($('canvas', pop), v)
              for (let k of ['left', 'right', 'remove', 'use'])
                $('[data-do=' + k + ']', pop).onclick = () => {
                  if (k === 'use') {
                    take(v)
                    d.close()
                  } else {
                    source.splice(id, 1)
                    if (k !== 'remove') source.splice(id + (k === 'left' ? -1 : 1), 0, v)
                    start = Math.max(
                      0,
                      Math.floor(
                        Math.min(source.length - 1, id + (k === 'left' ? -1 : k === 'right' ? 1 : 0)) / 6,
                      ) * 6,
                    )
                    build()
                  }
                  pop.close()
                }
            }),
        )
      }
      build()
    }
    function take(q) {
      slot = q.shop
      jobs[slot] = structuredClone(q)
      p = jobs[slot]
      dirty = true
      refresh()
    }
    function exports() {
      return [
        ['招牌海報', 'PNG · 店面和字樣', 'Image', poster],
        ['匯出店面原圖', 'PNG · 1536 × 1024', 'Download', () => png(p.s.text, signPicture(p))],
        together() && [
          '送到 011 光學暗房',
          '在新分頁以店面原圖測試半邊鏡',
          'Send',
          async () => {
            const copy = structuredClone(p)
            await passOn('sign', async () => {
              await ready
              return new Promise((done) => signPicture(copy).toBlob(done, 'image/png'))
            })
            say('已把店面原圖送到光學暗房。')
          },
        ],
        [
          '招牌工作檔',
          'JSON · 交給教師收集或稍後繼續',
          'Save',
          () => dataFile(product, p, p.s.text + '-招牌'),
        ],
        ['開啟招牌工作檔', '取代這間店的現有設計', 'FolderOpen', () => readFile(product, validPiece, take)],
        ['全班的街', '匯入最多四十份工作檔或全班展覽', 'Store', () => wall()],
        turns.length && ['辨讀紀錄', '比較兩輪結果及設計', 'Eye', history],
        [
          '字樣向量圖',
          'SVG · 透明背景',
          'PenTool',
          () => download(p.s.text + '.svg', outlinesSVG(p.s), 'image/svg+xml'),
        ],
        [
          '下載字型',
          'TTF · 只包含字庫內的字和已手寫的字',
          'Type',
          () => download('DD365-Sign.ttf', makeFont(p.s, 'DD365 Sign'), 'font/ttf'),
        ],
      ]
    }
    const actions = {
      shop(k) {
        slot = +k
        p = jobs[slot]
        dirty = true
        refresh()
      },
      night() {
        p.light = !p.light
        refresh()
      },
      far() {
        far = !far
        refresh()
      },
      cap(v) {
        p.s.round = +v
        dirty = true
        refresh()
      },
      tint(v) {
        p.dye = +v
        refresh()
      },
      goName(k, b, d) {
        d.close()
        editText()
      },
      rename: editText,
      phrase(t) {
        $('#stPhrase').value = t
      },
      letter(t) {
        if ([...$('#stPhrase').value].length < 8) $('#stPhrase').value += t
      },
      applyName(k, b, d) {
        adopt($('#stPhrase').value.trim(), d)
      },
      pen,
      part(k, b, d) {
        d.close()
        hand(structuredClone(p), k, change)
      },
      keep,
      recall(k) {
        take(cuts[+k])
      },
      turn(k, b, d) {
        take(turns[+k].copy)
        d.close()
      },
      saveTurns: results,
      pair,
      read: () => ready.then(test),
      street: () => ready.then(() => wall()),
      poster: () => ready.then(poster),
    }
    return {
      actions,
      files: exports,
      enter() {
        if (oldLab || (!dirty && location.hash && !['#studio', '#STUDIO'].includes(location.hash))) {
          p.s = api.read()
          dirty = true
        }
        oldLab = false
        refresh()
      },
      send() {
        oldLab = true
        api.write(p.s)
      },
    }
  })
}
