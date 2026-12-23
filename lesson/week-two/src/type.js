// icons: ZoomIn ZoomOut Type PenTool MousePointer2 Move Grip Grid2X2 Paintbrush Asterisk RotateCw CornerDownLeft
import {
  $,
  $$,
  btn,
  ico,
  tabs,
  sheet,
  files,
  tasks,
  board,
  shell,
  esc,
  clamp,
  say,
  taskId,
  press,
  pointer,
  coords,
  prepare,
  shareImage,
  download,
  paper,
  label,
  rect,
  png,
} from './ui.js'
import {
  outlines,
  recipes,
  faces,
  signs,
  chars,
  refs,
  initType,
  verify,
  effects,
  makeFont,
} from './engines/glyphs.js'
import { freehand, outlinesSVG } from './engines/letterpress.js'
import { drawSamples, microscope } from './labs/printroom.js'
import { shopWindow } from './engines/shop3.js'
let shop3,
  attempted = false
import { pathChar, grid, sign, proof, specimen } from './engines/sign.js'
let s = initType(taskId()),
  mode = 'move',
  sel = -1,
  show = 'sign',
  undo = [],
  redo = [],
  since = ''
const pen = () => s.parts[s.key],
  problem = () => signs.find((x) => x[0] === s.k)
const body = `<div class="lead"><div><span id="fontNo" class="kicker"></span><h2 id="fontQuestion"></h2></div>${btn('reset', '還原本題', 'RotateCcw', 'square')}</div>
<div class="work">
<div class="drawpanel card">
<div class="between penciltype"><div class="line">${btn('parts', '部件 口', 'ChevronDown', 'title soft')}${btn('undo', '復原', 'Undo2', 'square icon-sm')}${btn('redo', '重做', 'Redo2', 'square icon-sm')}</div>${tabs(
  [
    ['move', '改筆', 'Move'],
    ['draw', '直線', 'Pencil'],
    ['ink', '手繪', 'Paintbrush'],
  ],
  'move',
  'mode',
)}</div>
<div class="gridarea"><canvas id="penGrid" class="interact" tabindex="0" aria-label="部件方格。拖動紅點，或者按 Tab 切換至下方筆畫數值。"></canvas></div>
<div id="strokeTip" class="muted"></div>
<div class="typeTools"><label for="thickness">全套筆畫粗幼</label><input class="flex" id="thickness" type="range" min="3" max="15" step="1"><b id="penWidth"></b>${tabs(
  [
    [0, '方頭'],
    [1, '圓頭'],
  ],
  s.round,
  'cap',
)}</div>
<div class="between bottomkeys"><div class="line">${btn('values', '筆畫數值', 'SlidersHorizontal', 'small')}${btn('cut', '刪一筆', 'Trash2', 'small')}</div>${btn('newchar', '加新字', 'Plus', 'small soft')}</div>
</div>
<div class="card glyph-panel">
<div class="sign-title">${tabs(
  [
    ['sign', '上招牌'],
    ['proof', '測試小字'],
  ],
  'sign',
  'show',
)}<div class="line">${['霓虹', '搪瓷', '綠牌'].map((label, i) => `<button type="button" class="swatch" data-act="paint" data-k="${i}"><i style="background:${['#ec7654', '#edc05d', '#317776'][i]}"></i>${label}</button>`).join('')}</div></div>
<div class="enamel"><canvas id="shop" tabindex="0" aria-label="招牌即時預覽"></canvas><div class="shopTools" hidden><span>拖動以改變角度</span><div>${btn('near', '靠近', 'ZoomIn')}${btn('far', '移至對街', 'ZoomOut')}</div></div></div>
<div class="between affectLabel"><div class="flex"><b id="affected"></b><p class="muted">紅色是共用部件。按字比較縮小後的留白。</p></div>${btn('words', '改招牌', 'Type', 'dark')}</div>
<div id="letterRow"></div>
<p class="tapline">${ico('Info', 16)}<span id="fontCount"></span></p>
</div></div>`
const key = (k) => $('[data-act="' + k + '"]')
function mark() {
  const v = JSON.stringify(s)
  if (undo.at(-1) !== v) {
    undo.push(v)
    if (undo.length > 55) undo.shift()
  }
  redo = []
}
function bounce(from, to) {
  if (!from.length) return
  to.push(JSON.stringify(s))
  s = JSON.parse(from.pop())
  sel = -1
  draw()
}
function choose(id) {
  mark()
  s = initType(id)
  show = 'sign'
  shop3?.reset()
  mode = 'move'
  sel = -1
  draw()
}
function draw() {
  const [id, title, q] = problem(),
    affected = effects(s, s.key)
  $('#fontNo').textContent = id + '　/　' + title
  $('#fontQuestion').textContent = q
  $('#thickness').value = s.width
  $('#penWidth').textContent = s.width
  key('parts').querySelector('span').textContent = (outlines[s.key] ? '部件 ' : '自訂 ') + s.key
  key('cut').disabled = !pen().length
  key('undo').disabled = !undo.length
  key('redo').disabled = !redo.length
  for (const [k, val] of Object.entries({ mode, show, cap: s.round, paint: s.color }))
    for (const b of $$('[data-act="' + k + '"]')) press(b, b.dataset.k === String(val))
  grid($('#penGrid'), s, sel, mode)
  if (!attempted) {
    attempted = true
    try {
      shop3 = shopWindow($('#shop'), () => (show === 'sign' ? s : null), draw)
    } catch (e) {
      console.warn(e.message)
    }
  }
  if (show === 'sign') {
    let active = false
    if (shop3)
      try {
        active = shop3.show(s)
      } catch (e) {
        console.warn(e.message)
        shop3 = null
      }
    if (!active) sign($('#shop'), s)
    $('.shopTools').hidden = !active
  } else {
    proof($('#shop'), s)
    $('.shopTools').hidden = true
  }
  $('#shop').classList.toggle('interact', !$('.shopTools').hidden)
  $('#shop').setAttribute(
    'aria-label',
    (show === 'sign' ? '招牌 ' : '左邊原稿，右邊改稿，三組大小 ') + s.text,
  )
  $('#strokeTip').textContent =
    mode === 'ink'
      ? '按住畫一筆，放手轉成可調整的線段。'
      : mode === 'draw'
        ? '按住並拖動畫一條直線。按「改筆」可再次拖動紅點。'
        : sel === -1
          ? '拖動紅點改變形狀，拖動中段移動整筆。'
          : '選中第 ' + (sel + 1) + ' 筆。方向鍵移動，Shift 加速。'
  $('#affected').textContent = '「' + s.key + '」用於 ' + affected.length + ' 個字'
  drawSamples($('#letterRow'), s)
  $('#fontCount').textContent =
    chars(s).length +
    ' 字練習字型　·　' +
    (show === 'sign'
      ? '「' + s.text + '」　匯出可下載 TTF。'
      : '左方是原稿，右方是修改稿。灰色方格代表原稿未收錄的字。')
}
function switchpart(k) {
  s.key = k
  sel = -1
  mode = 'move'
  draw()
}
function newchar() {
  if (chars(s).length >= faces.length + 16) return say('每個工作檔可加 16 個新字。')
  const d = sheet(
    '畫一個新字',
    `<div class="flow"><p>輸入字庫尚未收錄的漢字。可以從空白開始，或以目前的部件起稿。</p><input id="newglyph" placeholder="例如　龍" aria-label="新字" maxlength="2"><label class="line"><input type="checkbox" id="traceOld">沿用「${s.key}」作底稿</label><p role="alert" class="warm" id="newError"></p></div>`,
    btn('create', '開始造字', 'Plus', 'primary'),
  )
  $('#newglyph', d).focus()
}
function wordPanel() {
  const pool = chars(s)
  const d = sheet(
    '試排招牌',
    `<div class="flow"><label for="lineVal">使用 1 至 8 個字。按下方的字，即可加在末尾。</label><div class="line"><input id="lineVal" class="flex" maxlength="16" value="${s.text}">${btn('clearText', '清空', 'Trash2', 'square')}</div>
<p id="noFont" role="alert" class="warm"></p><div class="picker">${pool.map((t) => btn('put', t, '', '', 'data-k="' + t + '"')).join('')}</div></div>`,
    btn('setText', '上招牌', 'Check', 'primary'),
  )
  $('#lineVal').select()
}
function values() {
  const d = sheet(
    '微調「' + s.key + '」',
    `<div class="flow"><div><label class="between" for="wt">只改「${s.key}」筆粗 <b id="wtt">${s.weight[s.key] || 0}</b></label><input id="wt" class="stretch" type="range" min="-6" max="6" value="${s.weight[s.key] || 0}"></div>
${
  pen().length
    ? `<label class="line">筆畫 <select id="chooseStroke" class="flex">${pen()
        .map((r, i) => `<option value="${i}" ${sel === i ? 'selected' : ''}>第 ${i + 1} 筆</option>`)
        .join(
          '',
        )}</select></label><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${['起點 X', '起點 Y', '終點 X', '終點 Y'].map((k, i) => `<label>${k}<input class="stretch coord" id="coord${i}" type="number" min="0" max="100" step="1"></label>`).join('')}</div><p class="muted">左上角為 (0, 0)，右下角為 (100, 100)。只移動這一筆。</p>`
    : ''
}<p class="warm" id="coordErr" role="alert"></p></div>`,
    (outlines[s.key] ? '' : btn('drop', '移除自訂字', 'Trash2')) +
      btn('setValue', '套用', 'Check', 'primary'),
  )
  $('#wt').oninput = (e) => ($('#wtt').textContent = e.target.value)
  if ($('#chooseStroke')) {
    const sync = () => pen()[+$('#chooseStroke').value].forEach((v, i) => ($('#coord' + i).value = v))
    $('#chooseStroke').onchange = sync
    sync()
  }
}
function giveFont() {
  const d = sheet(
    '匯出練習字型',
    `<div class="flow"><label for="fontname">字型英文名　·　每次改名可保留不同版本</label><input id="fontname" maxlength="37" value="DD Sign ${s.k}" placeholder="DD Sign"><p class="muted">TTF 字型包含 ${chars(s).length} 個漢字。未收錄的字會按軟件設定以其他字型顯示。請先在新文件試排，切勿取代原有的系統字型。</p><p id="typeErr" role="alert" class="warm"></p></div>`,
    btn('ttf', '下載 TTF', 'Download', 'primary'),
  )
}
function nudged(v, x, y) {
  const dx = clamp(x, -Math.min(v[0], v[2]), 100 - Math.max(v[0], v[2])),
    dy = clamp(y, -Math.min(v[1], v[3]), 100 - Math.max(v[1], v[3]))
  return v.map((z, i) => z + (i % 2 ? dy : dx))
}
function openSpecimen(ch, size = 24) {
  microscope(
    s,
    ch,
    (chosen) => {
      mark()
      s.text = chosen + s.text.slice([...s.text][0].length)
      show = 'sign'
      draw()
    },
    show === 'sign' ? $('#shop') : null,
    size,
  )
}
shell({
  body,
  draw,
  demo: [
    'T01',
    () => {
      mark()
      const strokes = pen()
      strokes[1][2] = strokes[2][0] = 66
      strokes[2][2] = strokes[3][0] = 34
      s.width = 13
      draw()
      openSpecimen('品', 22)
    },
  ],
  listName: '題目',
  choices: () => tasks('招牌任務', signs, s.k, choose),
  project: () => board(s.k, problem()[2], '選一個共用部件，製作兩個版本。哪一版縮至最小時仍能辨認？'),
  actions: {
    reset: () => choose(s.k),
    undo: () => bounce(undo, redo),
    redo: () => bounce(redo, undo),
    parts() {
      sheet(
        '選擇共用部件',
        `<div class="flow"><p>改動一筆，所有共用這個部件的字都會同步改變。</p><div class="picker">${Object.keys(
          s.parts,
        )
          .map((k) => btn('part', k, '', '', `data-k="${k}" aria-pressed="${s.key === k}"`))
          .join('')}</div><p class="muted">自訂字獨立成字，可以用「筆畫數值」移除。</p></div>`,
        btn('newchar', '加新字', 'Plus'),
      )
    },
    part(k, b, d) {
      d.close()
      switchpart(k)
    },
    mode(k) {
      mode = k
      sel = -1
      draw()
    },
    far() {
      shop3?.move(1)
    },
    near() {
      shop3?.reset()
    },
    show(k) {
      show = k
      draw()
    },
    cap(k) {
      mark()
      s.round = +k
      draw()
    },
    paint(k) {
      mark()
      s.color = +k
      show = 'sign'
      draw()
    },
    cut() {
      if (!pen().length) return
      mark()
      pen().splice(sel < 0 ? pen().length - 1 : sel, 1)
      sel = -1
      mode = pen().length ? 'move' : 'draw'
      draw()
    },
    newchar(k, b, d) {
      d?.close()
      newchar()
    },
    create(k, b, d) {
      const v = $('#newglyph').value.trim()
      if (!/^\p{Script=Han}$/u.test(v) || chars(s).includes(v)) {
        $('#newError').textContent = '請輸入一個字庫尚未收錄的漢字。'
        return
      }
      mark()
      s.parts[v] = $('#traceOld').checked ? structuredClone(pen()) : []
      s.key = v
      s.text = v
      mode = 'draw'
      sel = -1
      show = 'sign'
      d.close()
      draw()
    },
    values,
    setValue(k, b, d) {
      const r = $$('.coord', d).map((n) => n.valueAsNumber)
      if (
        !r.every((n) => Number.isInteger(n) && n >= 0 && n <= 100) ||
        (r.length && r[0] === r[2] && r[1] === r[3])
      ) {
        $('#coordErr').textContent = '起點和終點不能重疊。請使用 0 至 100 的整數。'
        return
      }
      mark()
      s.weight[s.key] = +$('#wt').value
      if (r.length) {
        sel = +$('#chooseStroke').value
        pen()[sel] = r
      }
      d.close()
      draw()
    },
    drop(k, b, d) {
      mark()
      delete s.parts[s.key]
      delete s.weight[s.key]
      s.text = s.text.replaceAll(s.key, '') || '明月冰室'
      switchpart('口')
      d.close()
    },
    pick(k) {
      openSpecimen(k)
    },
    words: wordPanel,
    put(k) {
      const x = $('#lineVal')
      if ([...x.value].length < 8) x.value += k
      else $('#noFont').textContent = '每塊招牌最多八個字。'
    },
    clearText() {
      $('#lineVal').value = ''
      $('#noFont').textContent = ''
    },
    setText(k, b, d) {
      const t = $('#lineVal').value.trim(),
        rest = [...t].filter((k) => !chars(s).includes(k))
      if (!t || rest.length || [...t].length > 8) {
        $('#noFont').textContent = rest.length
          ? '字型未有「' + rest.join('') + '」。可以先加新字。'
          : '請輸入一至八個漢字。'
        return
      }
      mark()
      s.text = t
      show = 'sign'
      d.close()
      draw()
    },
    ttf(k, b, d) {
      try {
        const family = $('#fontname').value.trim()
        const data = makeFont(s, family)
        download(family + '.ttf', data, 'font/ttf')
        d.close()
      } catch (e) {
        $('#typeErr').textContent = e.message
      }
    },
  },
  save: () => s,
  load: (v) => {
    if (!verify(v)) throw Error()
    mark()
    s = v
    mode = 'move'
    sel = -1
    draw()
  },
  outputs: () => [
    [
      '字樣向量圖',
      'SVG · 透明底，可放大或用於排版',
      'PenTool',
      () => download(s.text + '-字樣.svg', outlinesSVG(s), 'image/svg+xml'),
    ],
    ['下載字型', 'TrueType · ' + chars(s).length + ' 個可輸入的漢字', 'Type', giveFont],
    [
      '招牌原圖',
      'PNG · 只輸出招牌畫面',
      'Image',
      () => {
        let a = paper(1, 1).canvas
        if (shop3 && show === 'sign') {
          a = $('#shop')
        } else sign(a, s)
        png(s.text, a)
      },
    ],
    [
      '試字海報',
      'PNG · 招牌、字樣和共用部件',
      'FileDown',
      () => png('一筆造字-' + s.text, specimen(s, show === 'sign' && shop3 ? $('#shop') : null)),
    ],
  ],
  help: [
    [
      '小字試印',
      '並排的灰字是原稿，改稿用紅色標示共用部件。按下其中一組，把試印大小由 40 格縮至 8 格。對照兩稿的封閉空隙，下載對照卡或試排首字。',
    ],
    [
      '從街口試讀',
      '在「上招牌」拖動街景，從不同角度觀察字形。按「移至對街」從遠處試讀，再改變筆畫粗幼。按「靠近」回到原位。也可用左右鍵調整角度，上下鍵改變距離。切換至「測試小字」，並排比較三種字體大小。未支援立體顯示的裝置會顯示正面設計稿。',
    ],
    [
      '拖一筆，改一組字',
      '部件的紅點代表筆畫的起點和終點。拖動紅點時，與它相連的端點會一起移動。拖動筆畫中段只會移動該筆畫。選取筆畫後，也可用方向鍵移動，或在「筆畫數值」直接輸入座標。',
    ],
    [
      '設計自己的字',
      '按「加新字」輸入一個漢字，在方格中用「直線」或「手繪」造字。「手繪」會把曲線分成相連線段，每次復原一整筆。最多可加入 16 個字，每字 48 條線段。按「改招牌」將字排成一行，檢查小字是否清晰。',
    ],
    [
      '如何使用字型？',
      '在「匯出」選擇 TTF，然後在支援自訂字型的軟件試用。如要繼續修改，請另存工作檔。字型只收錄本練習字庫的漢字。部分筆畫採用招牌的簡化造型，並非正字或筆順示範。',
    ],
    ['素材', '字形骨架、街景及輪廓由 DD365 原創。每筆按方頭或圓頭生成閉合向量輪廓。'],
  ],
})
const pad = $('#penGrid')
const point = (e) => coords(e, pad, 460, 460).map((a) => clamp(Math.round((a - 34) / 3.92), 0, 100))
function distance(r, x, y) {
  const [a, b, c, d] = r,
    dx = c - a,
    dy = d - b,
    u = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1), 0, 1)
  return Math.hypot(x - a - u * dx, y - b - u * dy)
}
pointer(
  pad,
  (e) => {
    const [x, y] = point(e),
      strokes = pen(),
      old = structuredClone(strokes),
      original = JSON.stringify(s)
    if (mode === 'ink') {
      if (strokes.length >= 48) {
        say('部件已有 48 條線段。請先刪減或復原。')
        return
      }
      return { kind: 'ink', old, original, points: [[x, y]], x, y }
    }
    if (mode === 'draw') {
      if (pen().length >= 48) {
        say('每個部件最多 48 條線段。')
        return
      }
      mark()
      sel = strokes.length
      strokes.push([x, y, x, y])
      return { x, y, kind: 'new', old }
    }
    let ends = strokes
      .flatMap(([a, b, c, d], i) => [
        [a, b, i],
        [c, d, i],
      ])
      .map(([a, b, i]) => [Math.hypot(x - a, y - b), i, a, b])
      .sort((a, b) => a[0] - b[0])
    if (ends.length && ends[0][0] < 7) {
      const [dist, i, a, b] = ends[0]
      sel = i
      draw()
      return { x: a, y: b, kind: 'node', old, original }
    }
    let closest = strokes.map((v, i) => [distance(v, x, y), i]).sort((a, b) => a[0] - b[0])[0]
    if (closest && closest[0] < 9) {
      sel = closest[1]
      draw()
      return { x, y, kind: 'stroke', old, original }
    }
    sel = -1
    draw()
    return null
  },
  (e, m) => {
    let [x, y] = point(e)
    if (!m.marked && m.kind !== 'new') {
      mark()
      m.marked = true
    }
    if (m.kind === 'ink') {
      if (x === m.points.at(-1)[0] && y === m.points.at(-1)[1]) return
      if (m.points.length < 1100) m.points.push([x, y])
      else m.points[m.points.length - 1] = [x, y]
      const segments = freehand(m.points, 48 - m.old.length)
      s.parts[s.key] = m.old.concat(segments)
      grid(pad, s, -1, mode)
      drawSamples($('#letterRow'), s)
      return
    }
    if (m.kind === 'new') {
      if (Math.abs(x - m.x) < 3) x = m.x
      if (Math.abs(y - m.y) < 3) y = m.y
      pen()[sel] = [m.x, m.y, x, y]
    }
    if (m.kind === 'node')
      s.parts[s.key] = m.old.map((r) =>
        r.map((v, i) => (r[i - (i % 2)] === m.x && r[i - (i % 2) + 1] === m.y ? (i % 2 ? y : x) : v)),
      )
    if (m.kind === 'stroke') pen()[sel] = nudged(m.old[sel], x - m.x, y - m.y)
    draw()
  },
  (e, m) => {
    if (m.kind === 'ink') {
      if (!m.marked) return
      if (e.type === 'pointercancel' || pen().length === m.old.length) {
        s.parts[s.key] = m.old
        undo.pop()
      } else if (pen().length === 48) say('部件已用盡 48 條線段，可復原再試。')
      sel = -1
      draw()
      return
    }
    const z = pen()[sel]
    if (m.kind === 'new' && Math.hypot(z[0] - z[2], z[1] - z[3]) < 2) {
      s.parts[s.key] = m.old
      sel = -1
      undo.pop()
    }
    if (m.kind === 'node' && pen().some(([x, y, a, b]) => x === a && y === b)) {
      s.parts[s.key] = m.old
      say('這一筆會變得太短，請縮短移動距離。')
    }
    draw()
  },
)
pad.onkeydown = (e) => {
  if (sel < 0) return
  const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]
  if (!d) return
  e.preventDefault()
  mark()
  pen()[sel] = nudged(pen()[sel], ...d.map((v) => v * (e.shiftKey ? 5 : 1)))
  draw()
}
$('#thickness').oninput = (e) => {
  if (!since) {
    mark()
    since = 'size'
  }
  s.width = +e.target.value
  draw()
}
$('#thickness').onchange = () => (since = '')

import { openStreet } from './labs/street.js'
openStreet()
