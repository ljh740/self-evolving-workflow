#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../dist/workflow-cli.js', import.meta.url));
const backend = process.env.EVOLVE_CODEGRAPH_PATH || fileURLToPath(new URL('../ref/codegraph', import.meta.url));
if (!existsSync(cli) || !existsSync(new URL('../ref/codegraph/dist/index.js', import.meta.url)) && !process.env.EVOLVE_CODEGRAPH_PATH) {
  console.error('Run npm run prepare:local-codegraph and npm run build first.');
  process.exit(1);
}
const result = spawnSync(process.execPath, [cli, ...process.argv.slice(2)], {
  stdio: 'inherit', windowsHide: true, env: { ...process.env, EVOLVE_CODEGRAPH_PATH: backend },
});
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
