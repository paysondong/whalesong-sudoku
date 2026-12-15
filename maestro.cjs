const fs = require('fs')
let seed = 93287041
function rnd() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 4294967296
}
const range = (n) => Array.from({ length: n }, (_, i) => i),
  pick = (a) => a[Math.floor(rnd() * a.length)]
function shuffle(a) {
  a = [...a]
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
let data = JSON.parse(fs.readFileSync('boards.json', 'utf8'))
for (let n of [9, 12, 16]) {
  const h = Math.floor(Math.sqrt(n)),
    w = n / h,
    T = n * n,
    ids = range(T),
    nums = range(n),
    r = ids.map((i) => Math.floor(i / n)),
    c = ids.map((i) => i % n),
    b = ids.map((i) => Math.floor(r[i] / h) * h + Math.floor(c[i] / w))
  const units = [r, c, b].flatMap((x) => nums.map((k) => ids.filter((i) => x[i] == k)))
  units.push(
    ids.filter((i) => r[i] === c[i]),
    ids.filter((i) => r[i] + c[i] === n - 1),
  )
  const peers = ids.map((i) =>
    [...new Set(units.filter((u) => u.includes(i)).flat())].filter((j) => j !== i),
  )
  const mirror = new Uint16Array(1 << n)
  for (let i = 1; i < mirror.length; i++) mirror[i] = (mirror[i >> 1] >> 1) | ((i & 1) << (n - 1))

  // Select the sparsest cell or unit-digit constraint, retrying from a new seed on deep branches.
  function full() {
    const pos = units.map((u) => u.slice()),
      affects = ids.map((i) => range(pos.length).filter((u) => pos[u].includes(i)))
    const used = pos.map(() => 0),
      v = new Uint8Array(T),
      options = new Int32Array(T)
    function count(x) {
      let n = 0
      while (x) {
        x &= x - 1
        n++
      }
      return n
    }
    let budget = 16000
    function dfs(left) {
      if (left === 0) return true
      if (--budget <= 0) return false
      let which = -1,
        best = n + 1,
        unit = -1,
        digit = 0
      for (let i = 0; i < T; i++)
        if (!v[i]) {
          let mask = (1 << n) - 1
          for (let u of affects[i]) mask &= ~used[u]
          options[i] = mask
          if (!mask) return false
          let k = count(mask)
          if (k < best) {
            which = i
            best = k
          }
        }
      if (best > 1)
        for (let u = 0; u < pos.length; u++) {
          let cnt = new Uint8Array(n)
          for (let i of pos[u])
            if (!v[i]) for (let m = options[i]; m; m &= m - 1) cnt[31 - Math.clz32(m & -m)]++
          for (let j = 0; j < n; j++)
            if (!(used[u] & (1 << j))) {
              if (!cnt[j]) return false
              if (cnt[j] < best) {
                best = cnt[j]
                unit = u
                digit = j + 1
              }
            }
        }
      const moves =
        unit === -1
          ? nums.filter((j) => options[which] & (1 << j)).map((j) => [which, j + 1])
          : pos[unit].filter((i) => !v[i] && options[i] & (1 << (digit - 1))).map((i) => [i, digit])
      for (let [i, k] of shuffle(moves)) {
        let bit = 1 << (k - 1)
        v[i] = k
        for (let u of affects[i]) used[u] |= bit
        if (dfs(left - 1)) return true
        v[i] = 0
        for (let u of affects[i]) used[u] ^= bit
        if (budget <= 0) return false
      }
      return false
    }
    return dfs(T) ? Array.from(v) : full()
  }
  const masks = new Uint16Array(T)
  function logic(v, links, advanced) {
    let rest = 0
    for (let i = 0; i < T; i++) {
      if (v[i]) masks[i] = 1 << (v[i] - 1)
      else {
        masks[i] = (1 << n) - 1
        rest++
      }
    }
    let changed = true
    while (changed) {
      changed = false
      for (let i = 0; i < T; i++) {
        let x = masks[i]
        if ((x & (x - 1)) === 0) {
          for (let j of peers[i])
            if (masks[j] & x) {
              masks[j] ^= x
              changed = true
            }
        }
      }
      for (let t = 0; t < links.length; t += 2) {
        let x = links[t],
          y = links[t + 1],
          u = masks[x] & mirror[masks[y]]
        if (u != masks[x] || masks[y] != mirror[u]) {
          masks[x] = u
          masks[y] = mirror[u]
          changed = true
        }
      }
      for (let unit of units) {
        let seen = 0,
          twice = 0
        for (let j of unit) {
          let m = masks[j]
          twice |= seen & m
          seen |= m
        }
        let unique = seen & ~twice
        for (let j of unit) {
          let m = masks[j]
          if (m & unique && m & (m - 1)) {
            masks[j] = m & unique
            changed = true
          }
        }
      }
      if (!changed && advanced)
        for (let unit of units) {
          for (let j of unit) {
            let m = masks[j],
              y = m & (m - 1)
            if (!y || y & (y - 1)) continue
            for (let k of unit)
              if (j < k && masks[k] == m) {
                for (let u of unit)
                  if (j != u && k != u && masks[u] & m) {
                    masks[u] &= ~m
                    changed = true
                  }
              }
          }
          for (let d = 1; d < 1 << n; d *= 2) {
            let rr = -1,
              cc = -1,
              bb = -1,
              jj = 0,
              count = 0
            for (let j of unit)
              if (masks[j] & d) {
                if (!count) {
                  rr = r[j]
                  cc = c[j]
                  bb = b[j]
                  jj = j
                } else {
                  if (rr != r[j]) rr = -1
                  if (cc != c[j]) cc = -1
                  if (bb != b[j]) bb = -1
                }
                count++
              }
            if (count > 1 && (rr >= 0 || cc >= 0) && bb >= 0) {
              for (let k of peers[jj])
                if ((r[k] == rr || c[k] == cc || b[k] == bb) && masks[k] & d && !unit.includes(k)) {
                  masks[k] &= ~d
                  changed = true
                }
            }
          }
        }
    }
    for (let m of masks) if (!m || m & (m - 1)) return false
    return true
  }
  function create(d, echo) {
    let sol = full(),
      v = [...sol],
      links = [],
      pairs = n == 4 ? 1 : n == 6 ? 2 : 3
    for (let k = 0; k < pairs; k++) {
      let options = ids.filter((i) => sol[i] * 2 != n + 1 && !links.includes(i))
      let score = (i) =>
        Math.min(n * 2, ...links.map((j) => Math.abs(r[i] - r[j]) + Math.abs(c[i] - c[j])))
      let x = pick(options)
      links.push(x)
      let opts = options
        .filter((i) => sol[i] + sol[x] == n + 1)
        .map((i) => [i, score(i) + rnd() * 1.5 + (peers[i].includes(x) ? 0 : 1)])
        .sort((a, b) => b[1] - a[1])
      links.push(opts[0][0])
    }
    let keep = T,
      ratio = [0.54, 0.405, 0.31, 0.24][d] + (n == 16 ? 0.047 : n == 12 ? 0.01 : 0)
    let count = Math.round(T * ratio)
    let order = shuffle(ids.filter((j) => !links.includes(j)))
    for (let i of [...links, ...order]) {
      if (keep <= count) break
      v[i] = 0
      if (!logic(v, echo ? links : [], d >= 2)) v[i] = sol[i]
      else keep--
    }
    if (links.some((i) => v[i])) return null
    return [
      sol.map((x) => x.toString(17)).join(''),
      v.map((x) => +!!x).join(''),
      links,
      keep,
      echo && !logic(v, [], true),
      d >= 2 && !logic(v, echo ? links : [], false),
    ]
  }
  for (let e of [1, 0])
    for (let d of [3]) {
      const key = [n, e, d].join('-'),
        a = []
      let trials = 0
      while (a.length < 12) {
        let item = create(d, e)
        if (!item) continue
        if (!item[5] && trials++ < 14) continue
        if (e && d && n > 4 && !item[4] && trials++ < 15) continue
        a.push(item)
      }
      console.log(
        key,
        Math.round(a.reduce((s, t) => s + t[3], 0) / a.length),
        'echo matters',
        a.filter((t) => t[4]).length,
        'advanced',
        a.filter((t) => t[5]).length,
      )
      data[key] = a.map((t) => t.slice(0, 3))
    }
  fs.writeFileSync('boards.json', JSON.stringify(data))
}
