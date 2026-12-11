#!/usr/bin/env node
/**
 * Cross-platform "KEY=value command" runner (npm runs scripts through cmd.exe on Windows,
 * where inline env assignments don't work). Avoids adding a dependency such as cross-env.
 *
 * Usage: node tools/run-with-env.mjs KEY=value [KEY2=value2 ...] -- <command> [args...]
 */
import { spawn } from 'node:child_process';

const args = process.argv.slice(2);
const sep = args.indexOf('--');
if (sep === -1 || sep === args.length - 1) {
  console.error('Usage: node tools/run-with-env.mjs KEY=value -- <command> [args...]');
  process.exit(1);
}

const env = { ...process.env };
for (const pair of args.slice(0, sep)) {
  const i = pair.indexOf('=');
  if (i < 1) {
    console.error(`Invalid env assignment: ${pair}`);
    process.exit(1);
  }
  env[pair.slice(0, i)] = pair.slice(i + 1);
}

const [cmd, ...rest] = args.slice(sep + 1);
// shell: true so locally installed bins (node_modules/.bin, on PATH under npm run) resolve on Windows.
const child = spawn([cmd, ...rest].join(' '), { env, stdio: 'inherit', shell: true });
child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 1);
});
