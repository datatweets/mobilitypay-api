#!/usr/bin/env node
// PostToolUse hook: after Claude writes a JavaScript file, check that it still parses.
// The edit has already happened, so exit code 2 cannot undo it: it shows the error to Claude,
// which then fixes it straight away instead of finding out when the tests run.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
const file = (input.tool_input && input.tool_input.file_path) || '';
if (!file.endsWith('.js') || !fs.existsSync(file)) process.exit(0);

const check = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
if (check.status !== 0) {
  const rel = path.relative(process.env.CLAUDE_PROJECT_DIR || process.cwd(), file);
  process.stderr.write(`Syntax check failed for ${rel} after your edit:\n${check.stderr.trim()}\n`);
  process.exit(2);
}
process.exit(0);
