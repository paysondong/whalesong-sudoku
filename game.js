const levels = ['Easy', 'Medium', 'Expert', 'Maestro'],
  places = [
    'Moonlit Bay',
    'Coral Reef',
    'Kelp Forest',
    'Drift Tide',
    'Windchime',
    'Ice Cavern',
    'Pearl Sound',
    'Star Cove',
    'Cloudbreak',
    'Firefly Sea',
    'Polar Night',
    'Daybreak',
  ]
const tones = ['#ffcf77', '#71e5d8', '#d9b6ff'],
  sizes = [4, 6, 9, 12, 16],
  STORE = 'whale-melody-1'
const root = document.documentElement,
  dlg = $('#dlg'),
  board = $('#board'),
  view = $('#viewport'),
  keys = $('#keys')
const state = {
  current: '9-1-0',
  slots: {},
  scores: [],
  settings: { sound: true, check: true, guide: true, clock: true, instrument: 0 },
}
let storable = true,
  data,
  problem,
  geo,
  n,
  echo,
  difficulty,
  sel,
  pencil = false,
  zoomed = false,
  cells = [],
  toastRef,
  hintRef,
  modal = '',
  offline = 'loading'
try {
  let a = JSON.parse(localStorage.getItem(STORE))
  if (a && Object.hasOwn(BANK, a.current)) {
    Object.assign(state.settings, a.settings)
    state.current = a.current
    state.slots = a.slots || {}
    state.scores = a.scores || []
  }
} catch {
  storable = false
}
const prefs = state.settings
function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify(state))
    storable = true
  } catch {
    if (storable) toast('Storage is unavailable. Keep this tab open.')
    storable = false
  }
}
function toast(msg, duration = 2400) {
  const t = $('#toast')
  clearTimeout(toastRef)
  t.hidden = false
  t.textContent = msg
  toastRef = setTimeout(() => (t.hidden = true), duration)
}
function banner(text, t = 2600) {
  const el = $('#hintLine')
  clearTimeout(hintRef)
  el.hidden = !text
  el.textContent = text
  hintRef = setTimeout(() => (el.hidden = true), t)
}
function fmt(s) {
  let m = Math.floor(s / 60)
  return String(m).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')
}
const titleOf = (i) => places[i % 12],
  serial = (i) => String(i + 1).padStart(2, '0')
function puzzle(key, level) {
  let [n, e, d] = key.split('-').map(Number),
    [ans, given, links] = BANK[key][level % 12]
  let sol = [...ans].map((c) => parseInt(c, 17)),
    fixed = [...given].map(Number)
  if (level >= 12) {
    let s = (level + 1) * 23863 + n * 7951
    function shuffle(a) {
      a = a.slice()
      for (let i = a.length - 1; i > 0; i--) {
        s = (Math.imul(1664525, s) + 1013904223) >>> 0
        let j = s % (i + 1)
        ;[a[i], a[j]] = [a[j], a[i]]
      }
      return a
    }
    let h = Math.floor(Math.sqrt(n)),
      w = n / h,
      perm = (d) => shuffle(seq(n / d)).flatMap((k) => shuffle(seq(d)).map((i) => k * d + i)),
      rows = perm(h),
      cols = perm(w)
    if (d === 3) {
      let a = seq(n),
        rev = a.slice().reverse()
      rows.splice(0, n, ...(level % 2 ? a : rev))
      cols.splice(0, n, ...((level >> 1) % 2 ? a : rev))
    }
    let order = rows.flatMap((r) => cols.map((c) => r * n + c)),
      lo = shuffle(seq(n >> 1).map((i) => i + 1)),
      digits = [
        0,
        ...lo,
        ...(n % 2 ? [(n + 1) / 2] : []),
        ...lo
          .slice()
          .reverse()
          .map((i) => n + 1 - i),
      ]
    sol = order.map((i) => digits[sol[i]])
    fixed = order.map((i) => fixed[i])
    links = links.map((j) => order.indexOf(j))
  }
  return { sol, fixed, links }
}
function fresh(key, level = 0) {
  let p = puzzle(key, level)
  return {
    level,
    v: p.sol.map((x, i) => (p.fixed[i] ? x : 0)),
    p: p.sol.map(() => 0),
    time: 0,
    history: [],
    order: [],
    done: false,
    sel: -1,
  }
}
function focusIndex() {
  let mid = (n - 1) * 0.5,
    dist = (i) => (geo.row[i] - mid) ** 2 + (geo.col[i] - mid) ** 2
  return (
    geo.ids
      .filter((i) => !data.v[i] && !problem.links.includes(i))
      .sort((a, b) => dist(a) - dist(b))[0] ?? data.v.indexOf(0)
  )
}
function start(key, level = null) {
  stopMusic()
  state.current = key
  ;[n, echo, difficulty] = key.split('-').map(Number)
  let slot = state.slots[key]
  if (level !== null || !slot || slot.v?.length !== n * n)
    slot = state.slots[key] = fresh(key, level ?? 0)
  data = slot
  problem = puzzle(key, data.level)
  geo = geometry(n, echo ? problem.links : [], difficulty === 3)
  sel = data.sel >= 0 ? data.sel : focusIndex()
  pencil = false
  zoomed = false
  document.body.classList.toggle('big', n > 9)
  for (let [k, v] of Object.entries({
    n,
    bw: geo.w,
    bh: geo.h,
    rows: n > 9 ? 2 : 1,
    cols: n > 9 ? n / 2 : n,
    mag: (n == 16 ? 240 : n == 12 ? 190 : 165) + '%',
  }))
    root.style.setProperty('--' + k, v)
  $('#stage').textContent = (echo ? 'Echo' : 'Classic') + ' · ' + serial(data.level)
  $('#title').textContent = titleOf(data.level)
  $('#modeName').textContent = n + ' × ' + n + '  ·  ' + levels[difficulty]
  $('#rule').innerHTML =
    (echo
      ? '<span>Note pairs sum to <strong>' + (n + 1) + '</strong></span>'
      : '<span>Solve to compose</span>') +
    (difficulty === 3 ? '<em>Both diagonals count</em>' : '') +
    icon('help')
  $('#rule').setAttribute('aria-label', 'How to play ' + (echo ? 'Echo' : 'Classic') + ' Sudoku')
  $('#sound').innerHTML = icon(prefs.sound ? 'volume' : 'mute')
  $('#sound').setAttribute('aria-pressed', prefs.sound)
  view.classList.remove('zoomed')
  $('#zoom').title = 'Zoom in'
  $('#zoom').setAttribute('aria-label', 'Zoom in')
  $('#zoom').innerHTML = icon('zoom')
  $('#zoom').setAttribute('aria-pressed', 'false')
  board.innerHTML = ''
  cells = geo.ids.map((i) => {
    let el = document.createElement('button')
    el.dataset.index = i
    el.setAttribute('role', 'gridcell')
    el.addEventListener('click', () => focusCell(i, true))
    board.append(el)
    return el
  })
  for (let k = 1; k < n; k++)
    for (let vert of [true, false]) {
      let line = document.createElement('div')
      line.className =
        'line ' + (vert ? 'vert' : 'horiz') + (k % (vert ? geo.w : geo.h) ? '' : ' heavy')
      line.style[vert ? 'left' : 'top'] = (100 * k) / n + '%'
      board.append(line)
    }
  keys.innerHTML = ''
  for (let v = 1; v <= n; v++) {
    let key = document.createElement('button')
    key.className = 'key'
    key.textContent = v
    key.dataset.digit = v
    let long = false,
      wait
    key.addEventListener('pointerdown', () => {
      long = false
      clearTimeout(wait)
      initAudio()
      wait = setTimeout(() => {
        long = true
        key.classList.add('tapped')
        sound(v, 0.9)
        banner(prefs.sound ? 'Playing ' + v : 'Sound off', 1100)
      }, 450)
    })
    for (let event of ['pointerup', 'pointerleave', 'pointercancel'])
      key.addEventListener(event, () => {
        clearTimeout(wait)
        key.classList.remove('tapped')
      })
    key.oncontextmenu = (e) => e.preventDefault()
    key.addEventListener('click', (e) => {
      if (long && e.detail !== 0) {
        long = false
        return
      }
      enter(v)
    })
    keys.append(key)
  }
  banner('')
  render()
  save()
}
const toneIndex = (i) => (echo ? problem.links.indexOf(i) >> 1 : 0)
function render() {
  const { v, p } = data,
    { sol, fixed, links } = problem
  const selected = v[sel],
    other = geo.pair[sel],
    related = geo.peers[sel] || []
  const mismatch = (i) => !!v[i] && v[i] !== sol[i]
  cells.forEach((el, i) => {
    const val = v[i],
      note = links.includes(i),
      type = toneIndex(i),
      picked = i === sel
    const clash =
      val &&
      (geo.peers[i].some((j) => v[j] === val) ||
        (geo.pair[i] >= 0 && v[geo.pair[i]] && val + v[geo.pair[i]] !== n + 1))
    const wrong = !fixed[i] && ((prefs.check && mismatch(i)) || clash)
    let cls =
      'cell' +
      ((Math.floor(geo.col[i] / geo.w) + Math.floor(geo.row[i] / geo.h)) % 2 ? ' tint' : '')
    if (geo.diag[i]) cls += ' diagonal'
    if (prefs.guide && related.includes(i)) cls += ' peer'
    if (val && selected === val && prefs.guide) cls += ' same'
    if (val && !fixed[i]) cls += ' written'
    if (note) cls += ' hasNote'
    if (picked) cls += ' picked'
    if (i === other) cls += ' match'
    if (wrong) cls += ' wrong'
    el.className = cls
    el.tabIndex = picked ? 0 : -1
    el.setAttribute('aria-selected', picked)
    let html = val ? '<span>' + val + '</span>' : ''
    let candidates = []
    if (!val && p[i])
      html =
        '<div class="notes ' +
        (n > 9 ? 'small' : '') +
        '">' +
        seq(n)
          .map((k) => {
            let on = p[i] & (1 << k)
            if (on) candidates.push(k + 1)
            return '<span>' + (on ? k + 1 : '') + '</span>'
          })
          .join('') +
        '</div>'
    if (note) {
      el.style.setProperty('--tone', tones[type])
      html +=
        '<span class="music' + (val || p[i] ? ' mini' : '') + '">' + icon('n' + type) + '</span>'
    }
    if (el.innerHTML !== html) el.innerHTML = html
    el.setAttribute(
      'aria-label',
      geo.label(i) +
        ', ' +
        (val || 'empty') +
        (fixed[i] ? ', given' : '') +
        (geo.diag[i] ? ', diagonal' : '') +
        (note ? ', ' + ['gold', 'jade', 'violet'][type] + ' note' : '') +
        (wrong ? ', check this number' : '') +
        (candidates.length ? ', notes ' + candidates.join(', ') : ''),
    )
  })
  $('#chord')?.remove()
  if (other >= 0) {
    let a = geo.col[sel] + 0.5,
      b = geo.row[sel] + 0.5,
      c = geo.col[other] + 0.5,
      d = geo.row[other] + 0.5
    let len = Math.hypot(c - a, d - b),
      x = (c - a) / len,
      y = (d - b) / len
    let stroke = tones[toneIndex(sel)]
    board.insertAdjacentHTML(
      'beforeend',
      '<svg id="chord" viewBox="0 0 ' +
        n * 50 +
        ' ' +
        n * 50 +
        '" aria-hidden="true"><path fill="none" d="M' +
        (a + 0.38 * x) * 50 +
        ' ' +
        (b + 0.38 * y) * 50 +
        ' Q' +
        (a + c - 0.55 * y) * 25 +
        ' ' +
        (b + d + 0.55 * x) * 25 +
        ' ' +
        (c - 0.38 * x) * 50 +
        ' ' +
        (d - 0.38 * y) * 50 +
        '" stroke="' +
        stroke +
        '" opacity=".85" stroke-width="2.3" stroke-linecap="round" stroke-dasharray="2 6"/></svg>',
    )
  }
  $('#undo').disabled = !data.history.length || data.done
  $('#erase').disabled = !!fixed[sel] || data.done
  $('#pencil').setAttribute('aria-pressed', pencil)
  $('#pencil').disabled = data.done
  for (let el of keys.children) {
    let k = +el.dataset.digit
    el.classList.toggle('full', v.filter((x) => x === k).length >= n)
    el.classList.toggle('marked', !!(pencil && p[sel] & (1 << (k - 1))))
  }
  $('#staff').innerHTML = links
    .map((i, index) => {
      const slot = data.order[index],
        lit = slot != null,
        y = lit ? ((problem.sol[slot] - 1) / (n - 1) - 0.5) * -17 : [2, -2, -6, 0, 5, -2][index]
      return (
        '<span class="' +
        (lit ? 'lit' : '') +
        '" style="top:' +
        y +
        'px">' +
        icon('n' + (lit ? toneIndex(slot) : index % 3 === 1 ? 1 : 0)) +
        '</span>'
      )
    })
    .join('')
  $('.track').setAttribute(
    'aria-label',
    data.order.length
      ? 'Play melody, ' + data.order.length + ' of ' + links.length + ' notes collected'
      : 'Play a sample melody',
  )
  $('#count').innerHTML = '<b>' + data.order.length + '</b> / ' + links.length
  $('#time').setAttribute('aria-label', data.done ? 'Puzzle completed' : 'Pause')
  $('#time i:last-child').innerHTML = icon(data.done ? 'check' : 'pause')
  displayTime()
}
function focusCell(i, audible = false) {
  if (i < 0 || i >= n * n) return
  sel = data.sel = i
  banner('')
  render()
  if (audible && data.v[i] && problem.links.includes(i)) sound(data.v[i], 0.7)
  if (geo.pair[i] >= 0 && !data.v[i] && !data.p[i]) {
    let j = geo.pair[i],
      other = data.v[j] || '?'
    if (zoomed || data.v[j])
      banner((zoomed ? geo.label(j) + ' · ' : '') + '? + ' + other + ' = ' + (n + 1), 1750)
  }
  if (data.p[i]) showNotes()
}
function showNotes() {
  const list = seq(n)
    .filter((k) => data.p[sel] & (1 << k))
    .map((k) => k + 1)
  if (list.length) banner('Notes   ' + list.join(' · '), 1600)
}
function movable() {
  if (data.done) {
    win()
    return false
  }
  if (sel < 0 || problem.fixed[sel]) {
    banner('Select an empty cell first', 1600)
    return false
  }
  return true
}
function record() {
  data.history.push([sel, data.v.slice(), data.p.slice(), data.order.slice()])
  if (data.history.length > 80) data.history.shift()
}
function enter(k, help = false) {
  if (!movable()) return
  if (!help && pencil && data.v[sel]) return banner('Erase the number before making notes.')
  if (!help && !pencil && data.v[sel] === k) return
  stopMusic()
  banner('')
  record()
  if (pencil && !help) {
    data.p[sel] ^= 1 << (k - 1)
    sound(k, 0.18, 0.055)
    render()
    showNotes()
    save()
    return
  }
  if (help) pencil = false
  data.v[sel] = k
  data.p[sel] = 0
  data.order = data.order.filter((j) => j !== sel)
  let correct = k === problem.sol[sel],
    note = problem.links.includes(sel)
  if (correct) {
    for (let j of geo.peers[sel]) data.p[j] &= ~(1 << (k - 1))
    if (note) data.order.push(sel)
    sound(k, note ? 1.25 : 0.38, note ? 0.19 : 0.095)
    if (note) setTimeout(() => sound(k, 0.65, 0.065, 2), 120)
  } else if (!prefs.check) sound(k, 0.38, 0.09)
  if (data.v.every((x, i) => x === problem.sol[i])) {
    data.done = true
    data.history = []
    state.scores.unshift({ key: state.current, level: data.level, time: data.time, song: song() })
    state.scores = state.scores.slice(0, 180)
  }
  render()
  if (note && correct) {
    const target = $('#staff').children[data.order.length - 1]
    target.classList.add('pulse')
    flutter(sel, target)
  }
  save()
  if (data.done) {
    win()
    if (prefs.sound) playSong(song(), true, $('[data-action=replay]'))
  } else if (!data.v.includes(0)) banner('Try a hint to find an incorrect number.', 3400)
}
function flutter(i, target) {
  if (!target || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const src = cells[i].getBoundingClientRect(),
    dest = target.getBoundingClientRect()
  let el = document.createElement('div')
  el.innerHTML = icon('n0')
  Object.assign(el.style, {
    position: 'fixed',
    color: tones[toneIndex(i)],
    zIndex: '8',
    pointerEvents: 'none',
    left: src.left + src.width / 2 - 12 + 'px',
    top: src.top + src.height / 2 - 12 + 'px',
    filter: 'drop-shadow(0 0 8px #ffc550)',
  })
  document.body.appendChild(el)
  if (el.animate)
    el.animate(
      [
        { opacity: 1, transform: 'scale(1.3)' },
        {
          opacity: 0,
          transform: 'translate(' + (dest.x - src.x) + 'px,' + (dest.y - src.y) + 'px) scale(.85)',
        },
      ],
      { duration: 650, easing: 'ease-in-out', fill: 'both' },
    )
  setTimeout(() => el.remove(), 700)
}
function erase() {
  if (!movable() || (!data.p[sel] && !data.v[sel])) return
  record()
  data.p[sel] = data.v[sel] = 0
  data.order = data.order.filter((j) => j !== sel)
  banner('')
  render()
  save()
}
function undo() {
  if (!data.history.length || data.done) return
  const [i, v, p, order] = data.history.pop()
  Object.assign(data, { v, p, order })
  focusCell(i)
  center()
  save()
}
function center() {
  if (!zoomed || sel < 0) return
  const el = cells[sel]
  view.scrollTo({
    left: el.offsetLeft - (view.clientWidth - el.clientWidth) / 2,
    top: el.offsetTop - (view.clientHeight - el.clientHeight) / 2,
  })
}
function zoom() {
  zoomed = !zoomed
  view.classList.toggle('zoomed', zoomed)
  $('#zoom').setAttribute('aria-pressed', zoomed)
  $('#zoom').innerHTML = icon(zoomed ? 'small' : 'zoom')
  $('#zoom').title = zoomed ? 'Zoom out' : 'Zoom in'
  $('#zoom').setAttribute('aria-label', $('#zoom').title)
  if (zoomed) {
    center()
    banner('Drag to move around the board', 1450)
  } else {
    view.scrollTo(0, 0)
    banner('')
  }
}
const song = () => data.order.map((i) => problem.sol[i])
function displayTime() {
  $('#timer').textContent = fmt(data.time)
  $('#timer').hidden = !prefs.clock
  $('#time i:first-child').hidden = !prefs.clock
}
setInterval(() => {
  if (!dlg.open && !document.hidden && !data.done) {
    data.time++
    displayTime()
    if (data.time % 10 === 0) save()
  }
}, 1000)
window.addEventListener('pagehide', save)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopMusic()
    save()
  }
})
