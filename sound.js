let ac,
  mix,
  playing = false,
  timers = [],
  pool = new Set()
function initAudio() {
  if (!prefs.sound) return
  try {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    if (!ac) {
      ac = new AC()
      mix = ac.createGain()
      mix.gain.value = 0.68
      mix.connect(ac.destination)
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {})
  } catch {}
}
document.addEventListener('pointerdown', initAudio, { passive: true })
function voice(freq, length, gain, shape = 'sine', delay = 0, glide = 0) {
  if (!ac || !prefs.sound) return
  let t = ac.currentTime + delay,
    o = ac.createOscillator(),
    a = ac.createGain()
  o.type = shape
  o.frequency.setValueAtTime(freq, t)
  if (glide) o.frequency.exponentialRampToValueAtTime(freq * glide, t + length * 0.8)
  a.gain.setValueAtTime(0.0001, t)
  a.gain.exponentialRampToValueAtTime(gain, t + 0.016)
  a.gain.exponentialRampToValueAtTime(0.0001, t + length + 0.035)
  o.connect(a)
  a.connect(mix)
  o.start(t)
  o.stop(t + length + 0.08)
  pool.add(o)
  o.onended = () => {
    pool.delete(o)
    o.disconnect()
    a.disconnect()
  }
}
function sound(k, duration = 0.55, gain = 0.14, factor = 1) {
  if (!prefs.sound) return
  initAudio()
  let i = k - 1,
    f = 196 * 2 ** ((12 * Math.floor(i / 5) + [0, 2, 4, 7, 9][i % 5]) / 12) * factor
  if (prefs.instrument === 1) {
    voice(f, duration * 0.7, gain, 'triangle')
    voice(f * 3.99, duration * 0.24, gain * 0.4)
  } else if (prefs.instrument === 2) {
    voice(f, 0.22, gain, 'sine', 0, 1.19)
    voice(f * 1.5, 0.45, gain * 0.39, 'sine', 0.09, 1.06)
  } else {
    voice(f, duration, gain)
    voice(f * 2.001, duration * 0.65, gain * 0.42)
    voice(f * 3, duration * 0.37, gain * 0.16)
    if (duration > 0.5) voice(f * 1.004, duration * 0.86, gain * 0.18, 'sine', 0.135)
  }
}
function stopMusic() {
  timers.forEach(clearTimeout)
  timers = []
  playing = false
  $$('.beat').forEach((e) => e.classList.remove('beat'))
  $$('.track').forEach((el) => el.classList.remove('isPlaying'))
  $('#playIcon').innerHTML = icon('play')
  $$('.playing').forEach((el) => {
    el.classList.remove('playing')
    el.innerHTML = el.dataset.old
  })
  for (let o of pool) {
    try {
      o.stop()
    } catch {}
  }
  pool.clear()
}
function playSong(numbers, full = false, btn = null) {
  if (playing) {
    let old = btn?.classList.contains('playing')
    stopMusic()
    if (old || !btn) return
  }
  if (!prefs.sound) {
    prefs.sound = true
    updateSound()
    refreshSwitch('sound')
    save()
  }
  initAudio()
  if (!ac) {
    if (!dlg.open) toast('Audio is unavailable in this browser.')
    return
  }
  let sample = !numbers.length
  if (sample) {
    numbers = [1, 3, 4, 6, 5, 4]
    toast('A sample melody. Solve notes to write your own.', 3200)
  }
  let notes = full ? [...numbers, ...numbers.slice().reverse(), 1] : numbers
  playing = true
  $('#playIcon').innerHTML = icon('pause')
  $('.track').classList.add('isPlaying')
  if (btn) {
    btn.dataset.old = btn.innerHTML
    btn.classList.add('playing')
    btn.innerHTML = icon('pause') + (btn.classList.contains('soft') ? 'Pause' : '')
  }
  let delay = 0
  const later = (fn, t) => timers.push(setTimeout(fn, t))
  notes.forEach((k, j) => {
    later(() => {
      $$('.beat').forEach((el) => el.classList.remove('beat'))
      let pos = j < numbers.length ? j : numbers.length * 2 - j - 1
      if (!sample && pos >= 0 && !btn) $('#staff').children[pos]?.classList.add('beat')
      if (pos >= 0) $$('.song b')[pos]?.classList.add('beat')
      if (j % 2 === 0) {
        let root = [98, 82.41, 65.406, 73.416][(j >> 1) % 4]
        voice(root, 2, 0.117)
        voice(root * 1.5, 1.56, 0.054, 'sine', 0.085)
      }
      sound(k, 1.48, 0.2, j >= numbers.length && k > 3 ? 0.5 : 1)
      if (j === notes.length - 1) {
        voice(98, 2.7, 0.115)
        voice(146.83, 2.4, 0.09, 'sine', 0.16)
        voice(392, 2, 0.06, 'sine', 0.3)
      }
    }, delay)
    delay += [440, 350, 500, 330, 350, 590][j % 6]
  })
  later(stopMusic, delay + 1350)
}
function updateSound() {
  $('#sound').innerHTML = icon(prefs.sound ? 'volume' : 'mute')
  $('#sound').setAttribute('aria-pressed', prefs.sound)
  if (prefs.sound) {
    initAudio()
    sound(4, 0.4)
  } else stopMusic()
}
