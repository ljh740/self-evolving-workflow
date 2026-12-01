#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// 固定本 fork 的集成提交，避免远端分支移动导致本机构建漂移。
const sdkCommit = '3d36970ba7226f14f8689fda9f833f973b0177fa';
const root = fileURLToPath(new URL('../ref/codegraph', import.meta.url));
const repo = 'https://github.com/ljh740/codegraph.git';
function run(command, args, { input, capture = false, allowFailure = false, cwd = root } = {}) {
  const result = spawnSync(command, args, {
    cwd, input, encoding: 'utf8', windowsHide: true,
    stdio: capture || input !== undefined ? ['pipe', 'pipe', 'pipe'] : 'inherit',
    maxBuffer: 16 * 1024 * 1024,
  });
  if (!allowFailure && (result.error || result.status !== 0)) {
    throw new Error(result.error?.message || result.stderr || `${command} exited ${result.status}`);
  }
  return result;
}
try {
  mkdirSync(dirname(root), { recursive: true });
  if (!existsSync(root)) {
    mkdirSync(root);
    run('git', ['init']);
    run('git', ['remote', 'add', 'origin', repo]);
    run('git', ['fetch', '--depth', '2', 'origin', sdkCommit]);
    run('git', ['checkout', '--detach', sdkCommit]);
  }
  const head = run('git', ['rev-parse', 'HEAD'], { capture: true }).stdout.trim();
  if (head !== sdkCommit) throw new Error(`Expected CodeGraph commit ${sdkCommit}; found ${head}. Preserve your checkout and prepare a separate ref/codegraph directory.`);
  const dirty = run('git', ['status', '--porcelain'], { capture: true }).stdout.trim();
  if (dirty) throw new Error('ref/codegraph has local changes; preserve them before preparing the pinned build');
  run('npm', ['ci']);
  run('npm', ['run', 'build']);
  console.log(`Prepared CodeGraph ${sdkCommit}. Run npm run local -- code backend to inspect it.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
