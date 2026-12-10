import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
const cli = fileURLToPath(new URL('../dist/workflow-cli.js', import.meta.url));
function fixture(t) {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'evolve-components-')));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const host = join(base, 'host'), component = join(base, 'component'), home = join(base, 'home');
  for (const p of [host, component, home]) mkdirSync(p);
  mkdirSync(join(host, '.evolve'));
  writeFileSync(join(host, 'dependencies.txt'), 'camera=../component');
  writeFileSync(join(component, 'entry.ts'), 'export function componentOnlySymbol() { return 42; }');
  writeFileSync(join(host, '.evolve/config.json'), JSON.stringify({ components: { camera: {
    root: '../component', context: 'local-debug', guards: [{ path: 'dependencies.txt',
      sha256: createHash('sha256').update(readFileSync(join(host, 'dependencies.txt'))).digest('hex') }],
  } } }));
  const run = (...args) => spawnSync(process.execPath, [cli, '--root', host, ...args], {
    encoding: 'utf8', env: { ...process.env, HOME: home, USERPROFILE: home, EVOLVE_CODEGRAPH_PATH: '' },
  });
  const routed = (...args) => run(...args, '--component', 'camera', '--component-context', 'local-debug');
  return { host, component, run, routed };
}

test('routes are discoverable without indexing and require an explicit matching context', t => {
  const { host, component, run } = fixture(t);
  const list = run('code', 'roots');
  assert.equal(list.status, 0, list.stderr);
  assert.equal(JSON.parse(list.stdout).components[0].root, component);
  const search = run('search', 'camera', '--from', 'kb', '--mode', 'context');
  assert.equal(search.status, 0, search.stderr);
  assert.equal(JSON.parse(search.stdout).available_components[0].name, 'camera');
  for (const args of [[], ['--component-context', 'ci']]) {
    const r = run('code', 'search', 'componentOnlySymbol', '--component', 'camera', ...args);
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /requires --component-context/);
  }
  assert.equal(existsSync(join(component, '.codegraph')), false);
  assert.equal(existsSync(join(host, '.codegraph')), false);
});

test('component build, search and symbol reads use the same root without changing host output defaults', t => {
  const { host, component, routed } = fixture(t);
  const build = routed('code', 'build');
  assert.equal(build.status, 0, build.stderr);
  const found = routed('code', 'search', 'componentOnlySymbol');
  assert.equal(found.status, 0, found.stderr);
  const hits = JSON.parse(found.stdout);
  assert.ok(hits.length);
  assert.equal(hits[0].component_root, component);
  const id = hits[0].node.id;
  const read = routed('kb', 'get', id);
  assert.equal(read.status, 0, read.stderr);
  assert.match(read.stdout, /return 42/);
  assert.match(read.stdout, /component_root/);
  const combined = routed('search', 'componentOnlySymbol', '--mode', 'context', '--from', 'code');
  assert.equal(combined.status, 0, combined.stderr);
  assert.equal(JSON.parse(combined.stdout).component_root, component);
  assert.equal(existsSync(join(host, '.codegraph')), false);
});

test('changed dependencies block stale routes and knowledge writes cannot be routed accidentally', t => {
  const { host, component, run, routed } = fixture(t);
  const write = routed('kb', 'add', 'do not write');
  assert.notEqual(write.status, 0);
  assert.equal(existsSync(join(component, '.evolve/memory.db')), false);
  writeFileSync(join(host, 'dependencies.txt'), 'camera=remote-version');
  assert.equal(JSON.parse(run('code', 'roots').stdout).components[0].ready, false);
  const search = routed('code', 'search', 'componentOnlySymbol');
  assert.notEqual(search.status, 0);
  assert.match(search.stderr, /evidence changed/);
  assert.equal(existsSync(join(component, '.codegraph')), false);
});
