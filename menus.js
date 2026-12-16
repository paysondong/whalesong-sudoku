function button(id, text, cls = 'soft') {
  return '<button class="' + cls + '" data-action="' + id + '">' + text + '</button>'
}
function promptBox(type, title, content) {
  modal = type
  banner('')
  clearTimeout(toastRef)
  $('#toast').hidden = true
  $('#sheet').innerHTML =
    '<button class="close" aria-label="Close" data-action="close">' +
    icon('close') +
    '</button><h2 id="modaltitle">' +
    title +
    '</h2>' +
    content
  if (!dlg.open) dlg.showModal()
  dlg.scrollTop = 0
}
function dismiss() {
  modal = ''
  stopMusic()
  dlg.close()
  board.style.visibility = ''
}
dlg.addEventListener('click', (e) => {
  if (e.target === dlg) dismiss()
})
dlg.addEventListener('cancel', (e) => {
  e.preventDefault()
  dismiss()
})
let pick = [],
  activeHint = null
function choose(type = 'choose', first = true) {
  if (first) pick = [n, echo, difficulty]
  if (pick[0] < 9 && pick[2] === 3) pick[2] = 2
  const [sz, ec, d] = pick,
    key = pick.join('-'),
    same = key === state.current,
    slot = state.slots[key]
  const group = (index, opts, cls = '') =>
    '<div class="options ' +
    cls +
    '">' +
    opts
      .map(
        ([i, label]) =>
          '<button data-action="opt-' +
          index +
          '-' +
          i +
          '" aria-pressed="' +
          (pick[index] === i) +
          '" class="' +
          (pick[index] === i ? 'current' : '') +
          '">' +
          label +
          '</button>',
      )
      .join('') +
    '</div>'
  let has = slot && !slot.done && slot.history.length > 0
  let next = slot ? slot.level + 1 : 0
  let actions =
    type === 'new' && same
      ? button('advance', 'Play puzzle ' + serial(next), 'primary')
      : button(
          'switch',
          slot && !slot.done
            ? same
              ? 'Resume'
              : 'Resume puzzle ' + serial(slot.level)
            : 'Play puzzle ' + serial(next),
          'primary',
        )
  if (same && !data.done)
    actions +=
      type === 'new'
        ? button('restart', 'Restart this puzzle')
        : button('advance', 'Skip to the next puzzle')
  promptBox(
    type,
    type === 'new' ? 'New puzzle' : 'Choose a puzzle',
    '<h3>Grid size</h3>' +
      group(
        0,
        sizes.map((x) => [x, x + '×' + x]),
        'sizes',
      ) +
      '<h3>Difficulty</h3>' +
      group(
        2,
        levels.slice(0, sz < 9 ? 3 : 4).map((x, i) => [i, x]),
        'difficulties',
      ) +
      (d === 3
        ? '<p class="sub"><strong>Maestro</strong> adds a rule. Use every number once on each of the two gold diagonals.</p>'
        : '') +
      '<h3>Mode</h3>' +
      group(1, [
        [1, 'Echo'],
        [0, 'Classic'],
      ]) +
      '<p class="sub">' +
      (ec
        ? 'Matching notes add up to ' + (sz + 1) + '. Tap a note to find its partner.'
        : 'Notes record your melody. You can fill them like any other cell.') +
      '</p>' +
      '<p class="sub">' +
      (type === 'new' && same && has
        ? 'A new puzzle replaces this one. Your songs are safe.'
        : 'Each combination has its own saved game.') +
      '</p>' +
      actions,
  )
}
function switchGame(next = false) {
  const key = pick.join('-'),
    slot = state.slots[key]
  dismiss()
  start(key, next || slot?.done ? (slot?.level ?? -1) + 1 : null)
}
function askReset(next) {
  if (next && !data.history.length && !data.done) {
    dismiss()
    start(state.current, data.level + 1)
    return
  }
  promptBox(
    'confirm',
    next ? 'Skip this puzzle?' : 'Start over?',
    '<p>This will clear your entries and notes. Your saved songs will stay in My songs.</p>' +
      button(next ? 'next' : 'reset', next ? 'Next puzzle' : 'Restart', 'primary') +
      button('close', 'Keep playing'),
  )
}
function explanation() {
  const { w, h } = geo
  promptBox(
    'help',
    'How to play',
    '<ol><li>Use every number from <strong>1 to ' +
      n +
      '</strong> once in each row, column and ' +
      h +
      '×' +
      w +
      ' box.</li>' +
      (difficulty === 3
        ? '<li>On <strong>Maestro</strong>, each gold diagonal must also contain every number once.</li>'
        : '') +
      (echo
        ? '<li>Tap a note to find its partner. Their numbers add up to <strong>' +
          (n + 1) +
          '</strong>. If one is 2, the other is ' +
          (n - 1) +
          '.</li>'
        : '<li>In Classic mode, musical notes do not add an extra rule.</li>') +
      '<li>Each note joins your melody in the order you solve it. Press play to listen. Finish the puzzle to save the recording in My songs.</li></ol>' +
      '<h3>Controls</h3><p class="sub">Tap a cell, then a number. Turn on Notes to mark possible answers. Tap the same number again to remove it. Hold a number key to hear its pitch.</p><p class="sub">Zoom in and drag to explore a large board. Tap the grid size to switch puzzles.</p>' +
      '<p class="sub">Have an idea? <a href="https://github.com/paysondong/whalesong-sudoku/discussions" target="_blank" rel="noopener noreferrer">Join the discussion on GitHub</a>.</p>' +
      button('close', 'Got it', 'primary'),
  )
}
function doHint() {
  if (data.done) return win()
  let i = data.v.findIndex((v, i) => v && v !== problem.sol[i])
  if (i !== -1) {
    focusCell(i)
    center()
    promptBox(
      'check',
      'Check a number',
      '<p>Look at <strong>' +
        geo.label(i) +
        '</strong>. With ' +
        data.v[i] +
        ' here, the puzzle has no solution.</p>' +
        button('clearWrong', 'Erase this number', 'primary') +
        button('close', 'Let me try'),
    )
    return
  }
  activeHint = deduction(data.v, geo, sel)
  if (!activeHint) {
    banner('Check the row, column and box first.')
    return
  }
  const { i: j, value, why } = activeHint
  focusCell(j)
  center()
  promptBox(
    'hint',
    'A clue',
    '<p>Try <strong>' +
      geo.label(j) +
      '</strong>.</p><p>' +
      why +
      '</p>' +
      button('close', 'Let me try', 'primary') +
      button('accept', 'Fill in ' + value),
  )
}
function pause() {
  if (data.done) return win()
  board.style.visibility = 'hidden'
  stopMusic()
  promptBox(
    'pause',
    'Game paused',
    '<div class="artlet"></div><p class="tcenter">' +
      titleOf(data.level) +
      ' · ' +
      serial(data.level) +
      (prefs.clock ? ' · ' + fmt(data.time) : '') +
      '</p>' +
      button('close', 'Resume', 'primary'),
  )
}
function songMarks(ns) {
  return '<div class="song">' + ns.map((x) => '<b>' + x + '</b>').join('') + '</div>'
}
function win() {
  promptBox(
    'win',
    'Puzzle complete',
    '<div class="artlet"></div><p class="tcenter">' +
      titleOf(data.level) +
      ' · ' +
      n +
      '×' +
      n +
      ' · ' +
      levels[difficulty] +
      (prefs.clock ? ' · ' + fmt(data.time) : '') +
      '</p>' +
      songMarks(song()) +
      '<p class="sub tcenter">Your melody is saved in My songs.</p>' +
      button('replay', icon('play') + 'Play my song') +
      button('next', 'Next · ' + titleOf(data.level + 1), 'primary') +
      button('choose', 'Choose a puzzle'),
  )
}
function library() {
  const rows = state.scores
    .map(({ key, level, time, song }, i) => {
      const [sz, e, d] = key.split('-').map(Number)
      return (
        '<div class="entry"><div><span>' +
        titleOf(level) +
        ' · ' +
        serial(level) +
        '</span><p class="sub">' +
        sz +
        '×' +
        sz +
        ' ' +
        levels[d] +
        ' · ' +
        (e ? 'Echo' : 'Classic') +
        (prefs.clock ? ' · ' + fmt(time) : '') +
        '</p><strong>' +
        song.join(' · ') +
        '</strong><p class="sub copy-result" role="status"></p>' +
        '<input class="copy-text" type="text" aria-label="Notes for song ' +
        (i + 1) +
        '" readonly hidden></div><div class="song-actions">' +
        button('listen-' + i, icon('play'), 'play') +
        '<button type="button" class="soft copy-notes" data-action="copy-' +
        i +
        '" aria-label="Copy notes for song ' +
        (i + 1) +
        '">Copy notes</button></div></div>'
      )
    })
    .join('')
  promptBox(
    'library',
    'My songs',
    rows
      ? '<p class="sub">Your last 180 songs are kept on this device.</p>' + rows
      : '<div class="artlet"></div><p class="tcenter">Your first song is in progress</p>' +
          songMarks(song()) +
          '<p class="sub tcenter">Solve the musical notes in any order. When you finish the puzzle, your melody will appear here.</p>' +
          button('close', 'Keep playing', 'primary'),
  )
  $$('.entry .play').forEach((el) => el.setAttribute('aria-label', 'Play this song'))
}
async function copyNotes(i, btn) {
  const notes = state.scores[i].song.join(' '),
    row = btn.closest('.entry'),
    status = row.querySelector('.copy-result'),
    field = row.querySelector('.copy-text')
  status.textContent = ''
  field.hidden = true
  try {
    await navigator.clipboard.writeText(notes)
    status.textContent = 'Notes copied.'
  } catch {
    field.value = notes
    field.hidden = false
    status.textContent = 'Copy unavailable. Select the notes to copy them manually.'
    if (field.isConnected && document.activeElement === btn) {
      field.focus()
      field.select()
    }
  }
}
function installation() {
  if (location.protocol === 'file:')
    return 'The offline file includes all puzzles, illustrations and sounds.'
  if (offline === 'ready')
    return 'Ready offline. After adding the game to your home screen, open it from the icon once while online.'
  if (offline === 'loading') return 'Preparing offline play…'
  return 'Offline play is not ready. Reload while connected or download a copy.'
}
function refreshSwitch(name) {
  $('[data-action="toggle-' + name + '"]')?.setAttribute('aria-checked', prefs[name])
}
function settings() {
  let controls = [
    ['sound', 'Sound'],
    ['guide', 'Highlight related cells'],
    ['check', 'Flag incorrect numbers'],
    ['clock', 'Show timer'],
  ]
    .map(
      ([key, label]) =>
        '<button class="switch" data-action="toggle-' +
        key +
        '" role="switch" aria-checked="' +
        prefs[key] +
        '">' +
        label +
        '<b></b></button>',
    )
    .join('')
  let sounds = ['Celesta', 'Marimba', 'Bubbles']
    .map((x, i) => button('inst-' + i, x, prefs.instrument === i ? 'current' : ''))
    .join('')
  promptBox(
    'settings',
    'Settings',
    controls +
      '<h3>Instrument</h3><div class="options">' +
      sounds +
      '</div><h3>Offline play</h3><p id="offlineStatus" class="sub">' +
      installation() +
      '</p>' +
      (location.protocol !== 'file:'
        ? '<p class="sub">Choose Add to Home Screen from the Share menu on iPhone or the browser menu on Android.</p>' +
          button('download', 'Download offline game')
        : '') +
      '<p class="sub">' +
      (storable
        ? 'This browser saves your progress and songs. Clearing site data removes them.'
        : 'Allow site storage to save your progress.') +
      '</p>' +
      button('close', 'Done', 'primary'),
  )
}
async function download() {
  let buttonEl = $('[data-action="download"]')
  try {
    let resp = await fetch('./')
    let html = (await resp.text()).split('<!-- END-' + 'GAME -->')[0] + '</body></html>'
    if (!resp.ok || !html.includes('const BANK=')) throw Error('no copy')
    let blob = new Blob([html.replace(/<(?:link|base) [^>]*data-web[^>]*>/g, '')], {
      type: 'text/html;charset=utf-8',
    })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'Whalesong-Sudoku-Offline.html'
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 20000)
  } catch {
    buttonEl.textContent = 'Connect to the internet and try again'
  }
}
function action(id, btn) {
  let [cmd, a, b] = id.split('-')
  if (!['play', 'replay', 'listen', 'copy'].includes(cmd) && playing) stopMusic()
  switch (cmd) {
    case 'close':
      dismiss()
      break
    case 'choose':
    case 'new':
      choose(cmd)
      break
    case 'opt':
      pick[+a] = +b
      choose(modal, false)
      break
    case 'switch':
      switchGame()
      break
    case 'advance':
      if (data.history.length && modal !== 'new') askReset(true)
      else switchGame(true)
      break
    case 'restart':
      askReset(false)
      break
    case 'reset':
      dismiss()
      start(state.current, data.level)
      break
    case 'next':
      dismiss()
      start(state.current, data.level + 1)
      break
    case 'settings':
      settings()
      break
    case 'inst':
      prefs.instrument = +a
      prefs.sound = true
      updateSound()
      settings()
      save()
      break
    case 'toggle':
      prefs[a] = !prefs[a]
      if (a === 'sound') updateSound()
      refreshSwitch(a)
      render()
      save()
      break
    case 'sound':
      prefs.sound = !prefs.sound
      updateSound()
      save()
      toast(prefs.sound ? 'Sound on' : 'Sound off', 1100)
      break
    case 'play':
      playSong(song(), data.done)
      break
    case 'listen':
      playSong(state.scores[+a].song, true, btn)
      break
    case 'copy':
      copyNotes(+a, btn)
      break
    case 'replay':
      playSong(song(), true, btn)
      break
    case 'pause':
      pause()
      break
    case 'library':
      library()
      break
    case 'help':
      explanation()
      break
    case 'hint':
      doHint()
      break
    case 'accept':
      dismiss()
      enter(activeHint.value, true)
      break
    case 'clearWrong':
      dismiss()
      erase()
      break
    case 'erase':
      erase()
      break
    case 'undo':
      undo()
      break
    case 'pencil':
      pencil = !pencil
      render()
      banner(pencil ? 'Notes on. Tap Notes again to fill numbers.' : 'Notes off', 1400)
      break
    case 'zoom':
      zoom()
      break
    case 'download':
      download()
      break
  }
}
document.addEventListener('click', (e) => {
  let el = e.target.closest('[data-action]')
  if (el && !el.disabled) action(el.dataset.action, el)
})
document.addEventListener('keydown', (e) => {
  if (dlg.open || e.altKey) return
  const k = e.key.toLowerCase()
  if (e.metaKey || e.ctrlKey) {
    if (k === 'z') {
      e.preventDefault()
      undo()
    }
    return
  }
  if (/^[1-9]$/.test(k)) enter(+k)
  else if (n > 9 && /^[a-g]$/.test(k) && k.charCodeAt(0) - 87 <= n) enter(k.charCodeAt(0) - 87)
  else if (k === 'backspace' || k === 'delete') {
    e.preventDefault()
    erase()
  } else if (k === 'p') action('pencil')
  else if (k === 'escape') pause()
  else if (k.startsWith('arrow')) {
    e.preventDefault()
    let i = Math.max(0, sel),
      j = i + ({ arrowdown: n, arrowup: -n, arrowleft: -1, arrowright: 1 }[k] || 0)
    if (j >= 0 && j < n * n && (geo.row[i] === geo.row[j] || geo.col[i] === geo.col[j])) {
      focusCell(j)
      center()
      cells[j].focus({ preventScroll: true })
    }
  }
})
for (let i = 0; i < 25; i++) {
  let el = document.createElement('div')
  el.className = 'star'
  el.style.cssText =
    'left:' +
    ((i * 251 + 5) % 100.9) +
    '%;top:' +
    ((i * 107.5 + 11) % 69) +
    '%;width:' +
    (3 + (i % 4)) +
    'px;animation-delay:-' +
    (i % 7) +
    '.2s;animation-duration:' +
    (2 + (i % 5)) +
    's'
  $('#sparkles').append(el)
}
start(state.current)
if (!storable) toast('Storage unavailable. Your progress may be lost.', 3500)
if (location.protocol !== 'file:') {
  const updateStatus = (x) => {
    offline = x
    const el = $('#offlineStatus')
    if (el) el.textContent = installation()
  }
  if ('serviceWorker' in navigator) {
    const worker = navigator.serviceWorker
    const expected = 'whalesong-%%VERSION%%'
    let updating = false
    async function confirmReady() {
      const reg = await worker.ready
      const active = reg.active
      if (!active) return
      if (active.state !== 'activated') {
        active.addEventListener(
          'statechange',
          () => {
            if (active.state === 'activated') confirmReady()
          },
          { once: true },
        )
        return
      }
      const channel = new MessageChannel()
      channel.port1.onmessage = (e) => {
        channel.port1.close()
        if (e.data === expected) updateStatus('ready')
        else if (e.data === false) updateStatus('error')
        else if (!updating && !reg.installing && !reg.waiting && navigator.onLine) {
          updating = true
          reg.update().catch(() => {})
        }
      }
      active.postMessage('check', [channel.port2])
    }
    worker.addEventListener('controllerchange', confirmReady)
    worker
      .register('./sw.js', { updateViaCache: 'none' })
      .then(confirmReady)
      .catch(() => updateStatus('error'))
    setTimeout(() => {
      if (offline === 'loading') updateStatus('error')
    }, 25000)
  } else updateStatus('error')
}
