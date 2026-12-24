#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const codeceptBin = path.join(projectRoot, 'node_modules', 'codeceptjs', 'bin', 'codecept.js');

const maxReruns = Number.parseInt(process.env.CI_RERUNS || '2', 10);

function runCodecept(args) {
  const result = spawnSync(process.execPath, [codeceptBin, ...args], {
    cwd: projectRoot,
    stdio: 'inherit',
  });
  return result.status ?? 1;
}

console.log('[ci-test] codeceptjs run --features');
let exitCode = runCodecept(['run', '--features']);

for (let attempt = 1; exitCode !== 0 && attempt <= maxReruns; attempt += 1) {
  console.log(`[ci-test] Rerunning only failed scenarios (attempt ${attempt}/${maxReruns})`);
  exitCode = runCodecept(['run', '--features', '--last-failed']);
}

console.log(`[ci-test] Finished with exit code ${exitCode}`);
process.exit(exitCode);
