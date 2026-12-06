#!/usr/bin/env node
// PreToolUse hook: two rules from AGENTS.md that must always hold, enforced as configuration
// instead of a prompt.
//   1. Existing tests are never edited (new test files are fine).
//   2. Secret files (.env, *.pem, *.key) are never read or written (.env.example is fine).
// Exit code 2 blocks the tool call. Claude sees the message on stderr and must choose another way.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
const tool = input.tool_name || '';
const file = (input.tool_input && (input.tool_input.file_path || input.tool_input.notebook_path)) || '';
if (!file) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const rel = path.relative(root, path.resolve(root, file)).split(path.sep).join('/');
if (rel.startsWith('..')) process.exit(0); // outside the project: not ours to judge
const name = path.basename(rel);

function block(message) {
  process.stderr.write(`Blocked by a project hook (.claude/hooks/guard-files.js): ${message}\n`);
  process.exit(2);
}

const isSecret = (/^\.env(\..+)?$/.test(name) && name !== '.env.example') || /\.(pem|key)$/.test(name);
if (isSecret) block(`${rel} may hold secrets. Do not read or change secret files; ask the human instead.`);

if (tool !== 'Read' && rel.startsWith('tests/') && rel.endsWith('.test.js')) {
  let tracked = true;
  try {
    execFileSync('git', ['ls-files', '--error-unmatch', rel], { cwd: root, stdio: 'ignore' });
  } catch {
    tracked = false;
  }
  if (tracked) {
    block(`${rel} is an existing test. AGENTS.md says: do not edit existing tests to make them pass. ` +
      'Put new tests in a new file, or ask the human to change this test.');
  }
}
process.exit(0);
