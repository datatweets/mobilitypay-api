#!/usr/bin/env node
// Stop hook: Claude may not finish a task while the quality gate is red.
// If code changed and `npm run gate` fails, exit code 2 sends the failing checks back to Claude,
// which keeps working. If Claude has already been sent back once (stop_hook_active), the hook
// lets it stop and warns the human instead, so a problem Claude cannot fix never loops.
const fs = require('fs');
const { spawnSync } = require('child_process');

const input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();

// Nothing changed in the code: nothing to check (keeps question-and-answer turns fast).
const status = spawnSync('git', ['status', '--porcelain', '--', 'src', 'tests', 'scripts'], { cwd: root, encoding: 'utf8' });
if (status.status === 0 && status.stdout.trim() === '') process.exit(0);

const gate = spawnSync(process.execPath, ['scripts/gate.js'], { cwd: root, encoding: 'utf8' });
if (gate.status === 0) process.exit(0);

// Keep only the failing checks and their detail lines.
let keep = false;
const report = gate.stdout.split('\n').filter((line) => {
  if (/^\S/.test(line)) keep = /^(FAIL|WARN)/.test(line);
  return keep && line.trim() !== '';
}).slice(0, 30).join('\n');
if (input.stop_hook_active) {
  process.stdout.write(JSON.stringify({
    systemMessage: `The quality gate is still failing after one more attempt. Review before you commit:\n${report}`,
  }));
  process.exit(0);
}
process.stderr.write('The quality gate (npm run gate) fails, so the task is not finished:\n' +
  `${report}\nFix the cause in the source code. Do not edit existing tests or scripts/gate.js. Then run npm run gate.\n`);
process.exit(2);
