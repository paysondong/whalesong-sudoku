// Derive every move using the current clues, comparing the result with the key.
const assert = require('node:assert/strict')
const { geometry, deduction } = require('./logic.js')
const bank = require('./boards.json')
let puzzles = 0,
  moves = 0,
  notes = 0
for (const n of [4, 6, 9, 12, 16])
  for (const echo of [0, 1])
    for (let d = 0; d < (n < 9 ? 3 : 4); d++) {
      const key = [n, echo, d].join('-')
      assert.equal(bank[key]?.length, 12, key)
      for (const [k, [answer, givens, links]] of bank[key].entries()) {
        const id = key + ' puzzle ' + (k + 1)
        const solution = [...answer].map((ch) => parseInt(ch, 17))
        assert.equal(solution.length, n * n, id)
        assert.equal(givens.length, n * n, id)
        assert.match(givens, /^[01]+$/, id)
        assert.ok(
          solution.every((v) => v >= 1 && v <= n),
          id,
        )
        const board = solution.map((x, i) => x * Number(givens[i]))
        const g = geometry(n, echo ? links : [], d === 3)
        assert.equal(g.groups.length, 3 * n + (d === 3 ? 2 : 0), id)
        for (const group of g.groups)
          assert.equal(new Set(group.unit.map((i) => solution[i])).size, n, id)
        assert.equal(links.length, n === 4 ? 2 : n === 6 ? 4 : 6, id)
        assert.equal(new Set(links).size, links.length, id)
        for (const i of links) {
          assert.equal(board[i], 0, id)
          if (echo) assert.equal(solution[i] + solution[g.pair[i]], n + 1, id)
        }
        notes += links.length
        while (board.includes(0)) {
          const next = deduction(board, g)
          assert.ok(next, id + ' has no logical next step')
          const { i, value } = next
          assert.equal(board[i], 0, id)
          assert.equal(value, solution[i], id + ' cell ' + i)
          board[i] = value
          moves++
        }
        assert.deepEqual(board, solution, id)
        puzzles++
      }
    }
assert.equal(Object.keys(bank).length, 36)
console.log(
  'Verified ' + puzzles + ' puzzles, ' + moves + ' deductions and ' + notes + ' musical cells.',
)
