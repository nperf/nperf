// Merge report artifacts, retaining distinct environments/variants. This compact
// snapshot is the website's input; full per-test evidence stays in CI artifacts.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const states = ['verified', 'available', 'restricted', 'missing']
export function snapshot(reports) {
  const result = {}
  const seen = new Set()
  for (const report of reports) {
    if (report.schema !== 1 || !report.provider || !report.environment || !report.interfaces)
      throw Error('Unsupported provider coverage report')
    const key = report.provider + JSON.stringify(report.environment)
    if (seen.has(key)) throw Error('Duplicate report environment: ' + key)
    seen.add(key)
    const interfaces = {}
    for (const [kind, { states: groups, limitations, evidence }] of Object.entries(report.interfaces)) {
      if (!['blas', 'lapack'].includes(kind)) throw Error('Unknown interface: ' + kind)
      const names = states.flatMap((state) => {
        if (!Array.isArray(groups[state])) throw Error('Missing state: ' + state)
        return groups[state]
      })
      if (new Set(names).size !== names.length) throw Error('Duplicate routine status')
      interfaces[kind] = {
        states: groups, limitations,
        passed: evidence.filter((e) => e.passed).length,
        failed: evidence.filter((e) => !e.passed).length,
      }
    }
    ;(result[report.provider] ??= []).push({ environment: report.environment, interfaces })
  }
  for (const entries of Object.values(result))
    entries.sort((a, b) => JSON.stringify(a.environment).localeCompare(JSON.stringify(b.environment)))
  return Object.fromEntries(Object.entries(result).sort(([a], [b]) => a.localeCompare(b)))
}
export function readReports(dir) {
  const reports = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) reports.push(...readReports(path))
    else if (entry.isFile() && entry.name.endsWith('.json'))
      reports.push(JSON.parse(readFileSync(path, 'utf8')))
  }
  return reports
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [dir, output = 'website/coverage.json'] = process.argv.slice(2)
  if (!dir) throw Error('Usage: node scripts/coverage-snapshot.mjs REPORT_DIR [OUTPUT.json]')
  const reports = readReports(dir)
  if (!reports.length) throw Error('No reports in ' + dir)
  writeFileSync(output, JSON.stringify(snapshot(reports)) + '\n')
  console.log(reports.length, 'provider environments in', output)
}
