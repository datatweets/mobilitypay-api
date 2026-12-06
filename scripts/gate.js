#!/usr/bin/env node
/**
 * The quality gate: automated checks that run on every change, whoever (or whatever) wrote it.
 *
 *   npm run gate                 run tests and policy checks
 *   BASE=main npm run gate       also warn about edited or deleted existing tests since <base>
 *   CHANGED_SINCE=main npm run gate   run the policy checks only on files changed since <ref> (gate the change,
 *                                     not the whole codebase; useful for agent runs)
 *
 * Exit code 0 = all gates passed; 1 = at least one gate failed.
 * The policy checks are deliberately simple text rules. They are a safety net, not a security scanner.
 * Teams grow this file from real review findings: every defect a human catches twice becomes a gate.
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const results = [];
const add = (name, status, detail = []) => results.push({ name, status, detail });

function walk(dir, out = []) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p, out);
    else if (f.name.endsWith('.js')) out.push(p);
  }
  return out;
}
const rel = (p) => path.relative(root, p);
const lines = (file) => fs.readFileSync(file, 'utf8').split('\n');

// 1. The test suite
const jest = spawnSync('npx', ['jest', '--runInBand', '--silent'], { cwd: root, encoding: 'utf8' });
const summary = (jest.stderr + jest.stdout).split('\n').find((l) => l.startsWith('Tests:')) || 'no summary';
add('tests pass', jest.status === 0 ? 'PASS' : 'FAIL', [summary.trim()]);

let src = walk(path.join(root, 'src'));
if (process.env.CHANGED_SINCE) {
  const d = spawnSync('git', ['diff', '--name-only', process.env.CHANGED_SINCE, '--', 'src'], { cwd: root, encoding: 'utf8' });
  const changed = new Set(d.stdout.split('\n').filter(Boolean).map((f) => path.join(root, f)));
  src = src.filter((f) => changed.has(f));
  add(`policy checks limited to ${src.length} file(s) changed since ${process.env.CHANGED_SINCE}`, 'PASS', src.map(rel));
}

// 2. SQL must not be built by concatenating values (AGENTS.md: bound parameters only)
const sqlWords = /\b(SELECT|INSERT|UPDATE|DELETE|WHERE|AND|LIKE|FROM)\b/;
const concat = /['"]\s*\+\s*[A-Za-z_][\w.]*/;
const template = /`[^`]*\b(SELECT|INSERT|UPDATE|DELETE|WHERE)\b[^`]*\$\{/i;
const sqlHits = [];
for (const f of src) {
  lines(f).forEach((l, i) => {
    if ((sqlWords.test(l) && concat.test(l)) || template.test(l)) sqlHits.push(`${rel(f)}:${i + 1}  ${l.trim().slice(0, 90)}`);
  });
}
add('no SQL built from strings', sqlHits.length ? 'FAIL' : 'PASS', sqlHits);

// 3. Every route with a wallet id must check ownership (AGENTS.md: requireWalletOwner)
const routeLine = /router\.(get|post|put|patch|delete)\(\s*['"`][^'"`]*:id/;
const ownHits = [];
for (const f of src.filter((p) => p.includes(`${path.sep}routes${path.sep}`))) {
  lines(f).forEach((l, i) => {
    if (routeLine.test(l) && !l.includes('requireWalletOwner')) ownHits.push(`${rel(f)}:${i + 1}  ${l.trim().slice(0, 90)}`);
  });
}
add('wallet routes check ownership', ownHits.length ? 'FAIL' : 'PASS', ownHits);

// 4. No debugging leftovers (Cursor Debug mode adds "#region agent log" blocks)
const dbgHits = [];
for (const f of [...src, ...walk(path.join(root, 'tests'))]) {
  lines(f).forEach((l, i) => {
    const startupLog = path.basename(f) === 'server.js' && /console\.log\(/.test(l); // the one allowed log line
    if (!startupLog && /#region agent log|console\.log\(|\bdebugger\b/.test(l)) dbgHits.push(`${rel(f)}:${i + 1}  ${l.trim().slice(0, 90)}`);
  });
}
add('no debug leftovers', dbgHits.length ? 'FAIL' : 'PASS', dbgHits);

// 5. Existing tests must not be weakened (optional: needs BASE=<git ref>)
if (process.env.BASE) {
  const d = spawnSync('git', ['diff', '--name-status', process.env.BASE, '--', 'tests'], { cwd: root, encoding: 'utf8' });
  const changed = d.stdout.split('\n').filter((l) => /^(M|D|R)/.test(l));
  add(`existing tests untouched since ${process.env.BASE}`, changed.length ? 'WARN' : 'PASS', changed);
}

let failed = 0;
for (const r of results) {
  if (r.status === 'FAIL') failed++;
  console.log(`${r.status.padEnd(5)} ${r.name}`);
  for (const d of r.detail) console.log(`        ${d}`);
}
console.log(failed ? `\nGATE FAILED: ${failed} check(s) need attention.` : '\nGATE PASSED.');
process.exit(failed ? 1 : 0);
