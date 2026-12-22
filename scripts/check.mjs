// Offline smoke tests. Run from the project root with node scripts/check.mjs.
import { readFileSync, existsSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'

const code = ['challenges.js', 'experiments.js', 'assets/samples.js']
  .map((f) => readFileSync(f, 'utf8'))
  .join('\n')
const { challenges, labs, specimens, runTape, routeAcross, traceCache, reductionStep } = runInNewContext(
  code +
    '\n;({challenges:SUITE, labs:EXPERIMENTS, specimens:SAMPLES, runTape, routeAcross, traceCache, reductionStep})',
  {}
)
assert.equal(new Set(challenges.map((c) => c.key)).size, 10)
assert.equal(challenges.filter((c) => c.track === 'Algorithm').length, 6)
assert.equal(challenges.filter((c) => c.track === 'Arena').length, 4)
for (const task of challenges) {
  assert.equal(typeof labs[task.key], 'function')
  for (const folder of ['tiles', 'art'])
    assert.ok(existsSync('assets/' + folder + '/' + task.key + '.webp'), task.key)
  for (const name of ['title', 'track', 'objective', 'scoring', 'language', 'demoTitle', 'demoText'])
    assert.ok(task[name])
  assert.equal(task.facts.length, 3)
}
console.log(
  'Ten challenge profiles, two tracks, ten corresponding demos and ten illustrations at two sizes'
)
assert.equal(specimens.length, 48)
const csv = readFileSync('assets/measurements.csv', 'utf8').trim().split(/\r?\n/).slice(1)
assert.equal(csv.length, specimens.length)
for (const [index, line] of csv.entries()) {
  const s = specimens[index]
  assert.equal(
    line,
    [s.file, s.size, s.ones, s.size - s.ones, s.longest, s.changes, s.bytes.filter(Boolean).length].join(
      ','
    )
  )
}
assert.equal(
  specimens.reduce((s, a) => s + a.size, 0),
  1324288
)
assert.equal(specimens[0].longest, 86)
assert.equal(specimens[5].longest, 4)
for (const s of specimens) {
  assert.equal(s.preview.length, 1024)
  assert.equal(s.bytes.reduce((a, b) => a + b, 0) * 8, s.size)
  const pop = s.bytes.reduce((a, val, i) => a + val * (i.toString(2).split('1').length - 1), 0)
  assert.equal(pop, s.ones)
  assert.equal(s.size - s.changes - 1, s.agreement[0])
  assert.ok(s.agreement.every((n, i) => n >= 0 && n <= s.size - i - 1))
}
console.log('48 public samples, bit balance, adjacency and byte frequencies checked')
assert.equal(runTape('+..+..+..+..').bits, '11001100')
assert.equal(runTape('.+>.<.').bits, '001')
assert.equal(runTape('+[.+].').bits, '10')
assert.equal(runTape('[[..]]+.').bits, '1')
for (const bad of ['[', ']', '+[]', '<>?</script>', '.'.repeat(66)]) {
  assert.ok(runTape(bad).error)
}
assert.equal(reductionStep([['K', 'S'], 'K']).tree, 'S')
assert.equal(reductionStep('K'), null)
let term = [[['S', 'K'], 'K'], 'S']
term = reductionStep(term).tree
assert.equal(reductionStep(term).tree, 'S')
for (const [key, hits] of [
  ['LRU', 2],
  ['FIFO', 1],
]) {
  const replay = traceCache('ABCADAB', key)
  assert.equal(replay.filter((e) => e.hit).length, hits)
  assert.ok(replay.every((e) => e.slots.includes(e.key) && e.slots.length <= 3))
}
for (let r = 0; r < 11; r++) {
  const { land, path, cost, width, crossing } = routeAcross(r)
  assert.ok(path.includes(crossing), 'A route missed its bridge')
  assert.equal(path[0], width * 3 + 1)
  assert.equal(path.at(-1), width * 7 + 19)
  assert.ok(path.every((n, k) => land[n] && (!k || [1, width].includes(Math.abs(n - path[k - 1])))))
  assert.equal(
    path.slice(1).reduce((s, i) => s + land[i], 0),
    cost
  )
}
assert.deepEqual(
  [1, 5, 9].map((i) => routeAcross(i).cost),
  [32, 28, 33]
)
console.log('Bit tape bounds, rewrites, evictions and all 11 crossing positions passed')
