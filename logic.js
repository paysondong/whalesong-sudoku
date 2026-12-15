const seq = (n) => Array.from({ length: n }, (_, i) => i)
function geometry(n, links, diagonal = false) {
  const h = Math.floor(Math.sqrt(n)),
    w = n / h,
    ids = seq(n * n),
    line = seq(n),
    row = ids.map((i) => Math.floor(i / n)),
    col = ids.map((i) => i % n)
  const box = ids.map((i) => Math.floor(row[i] / h) * h + Math.floor(col[i] / w))
  const groups = [row, col, box].flatMap((id, t) =>
    line.map((a) => ({
      unit: ids.filter((i) => id[i] === a),
      name: ['row', 'column', 'box'][t] + ' ' + (a + 1),
    })),
  )
  const diag = ids.map(
    (i) => diagonal && (row[i] === col[i] ? 1 : 0) | (row[i] + col[i] === n - 1 ? 2 : 0),
  )
  if (diagonal) {
    groups.push({ unit: ids.filter((i) => diag[i] & 1), name: 'the diagonal from the top left' })
    groups.push({ unit: ids.filter((i) => diag[i] & 2), name: 'the diagonal from the top right' })
  }
  const peers = ids.map((i) =>
    ids.filter(
      (j) =>
        j !== i && (row[i] == row[j] || col[i] == col[j] || box[i] == box[j] || diag[i] & diag[j]),
    ),
  )
  const pair = ids.map((i) => (links.includes(i) ? links[links.indexOf(i) ^ 1] : -1))
  const label = (i) => 'row ' + (row[i] + 1) + ', column ' + (col[i] + 1)
  return { n, w, h, ids, row, col, box, groups, peers, pair, label, diag }
}
// Each suggestion is a consequence of the visible clues only.
function deduction(values, g, selected = -1) {
  const { n, ids, groups, peers, pair, label, diag } = g
  const order = ids.filter((i) => !values[i])
  if (order.includes(selected)) order.unshift(order.splice(order.indexOf(selected), 1)[0])
  const opts = values.map((v, i) =>
    v
      ? [v]
      : seq(n)
          .map((k) => k + 1)
          .filter((k) => !peers[i].some((j) => values[j] === k)),
  )
  const before = opts.map((a) => a.slice()),
    reasons = ids.map(() => ''),
    say = (i, value, why) => ({ i, value, why: (reasons[i] || '') + why })
  const cut = (i, drop, reason) => {
    const keep = opts[i].filter((k) => !drop.includes(k))
    if (keep.length === opts[i].length) return false
    opts[i] = keep
    reasons[i] = reason + ' '
    return true
  }
  while (true) {
    for (let i of order)
      if (pair[i] >= 0 && values[pair[i]]) {
        let a = values[pair[i]]
        return say(
          i,
          n + 1 - a,
          'The matching note is ' +
            a +
            '. The pair must add up to ' +
            (n + 1) +
            ', so the missing number is ' +
            (n + 1 - a) +
            '.',
        )
      }
    for (let i of order)
      if (opts[i].length === 1) {
        let v = opts[i][0]
        return say(
          i,
          v,
          before[i].length === 1
            ? 'Check the row, column and box' +
                (diag[i] ? (diag[i] === 3 ? ', plus both diagonals' : ', plus the diagonal') : '') +
                '. Every number except ' +
                v +
                ' already appears in one of them.'
            : 'Only ' + v + ' still fits this cell.',
        )
      }
    for (let t of groups)
      for (let k = 1; k <= n; k++) {
        let places = t.unit.filter((i) => opts[i].includes(k))
        if (places.length === 1 && !values[places[0]])
          return say(places[0], k, 'In ' + t.name + ', this is the only place left for ' + k + '.')
      }
    let changed = false
    for (let i of order)
      if (pair[i] >= 0) {
        let j = pair[i],
          drop = opts[i].filter((k) => !opts[j].includes(n + 1 - k))
        if (
          cut(
            i,
            drop,
            'The matching note at ' +
              label(j) +
              ' can take ' +
              opts[j].join(', ') +
              '. The two numbers must add up to ' +
              (n + 1) +
              '.',
          )
        )
          changed = true
      }
    if (changed) continue
    for (let a of groups) {
      for (let i of a.unit)
        if (opts[i].length === 2) {
          let nums = opts[i],
            j = a.unit.find(
              (j) => j !== i && opts[j].length === 2 && opts[j].every((k) => nums.includes(k)),
            )
          if (j == null) continue
          for (let m of a.unit)
            if (
              m !== j &&
              m !== i &&
              cut(
                m,
                nums,
                'Two cells in ' +
                  a.name +
                  ' can only hold ' +
                  nums.join(' and ') +
                  '. Cross those numbers off the other cells in that group.',
              )
            )
              changed = true
        }
      for (let k = 1; k <= n; k++) {
        let places = a.unit.filter((i) => opts[i].includes(k))
        if (places.length < 2) continue
        for (let t of groups)
          if (t !== a && places.every((j) => t.unit.includes(j))) {
            for (let m of t.unit)
              if (
                !a.unit.includes(m) &&
                cut(
                  m,
                  [k],
                  'In ' +
                    a.name +
                    ', ' +
                    k +
                    ' must fall where it meets ' +
                    t.name +
                    '. That rules it out everywhere else in ' +
                    t.name +
                    '.',
                )
              )
                changed = true
          }
      }
    }
    if (!changed) return null
  }
}

// Expose the same inference engine to the command-line verifier.
if (typeof module !== 'undefined' && module.exports) module.exports = { geometry, deduction }
