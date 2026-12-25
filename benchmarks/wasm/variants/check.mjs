import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const keys = ['current', '1-0', '1-1', '4-0', '4-1', 'accelerate']
const data = keys.map((key) =>
  JSON.parse(readFileSync('result-' + key + '.json', 'utf8')),
)
const hashes = ({ runs }) => runs.map(({ n, hash }) => [n, hash])
for (const variant of data) {
  assert.deepEqual(hashes(variant), hashes(data[0]))
  if (variant.variant !== 'accelerate') assert.ok(variant.passed >= 21)
}
console.log('All Float64 products agree. Median milliseconds per call.')
console.log('operation size', ...keys)
for (const field of ['runs', 'extra']) {
  for (const [i, row] of data[0][field].entries()) {
    console.log(
      field === 'runs' ? 'dgemm' : row.name,
      row.n,
      ...data.map((d) => d[field][i].ms.toFixed(4)),
    )
  }
}
