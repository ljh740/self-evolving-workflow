import { createHash } from 'node:crypto';
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { InputError } from './common.js';

interface ComponentRoute {
  root: string;
  context: string;
  guards: Array<{ path: string; sha256: string }>;
}

// 路由是人工核验后的显式声明，不执行依赖清单，也不自动遍历相邻仓库。
export function componentRoutes(root: string) {
  const configPath = join(root, '.evolve', 'config.json');
  if (!existsSync(configPath)) return [];
  const config = JSON.parse(readFileSync(configPath, 'utf8')) as { components?: Record<string, ComponentRoute> };
  if (config.components === undefined) return [];
  if (!config.components || typeof config.components !== 'object' || Array.isArray(config.components)) {
    throw new InputError('components must be an object keyed by component name');
  }
  return Object.entries(config.components).map(([name, route]) => {
    if (!/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(name) || !route || typeof route.root !== 'string' ||
        !route.root.trim() || typeof route.context !== 'string' || !route.context.trim() ||
        !Array.isArray(route.guards) || !route.guards.length) {
      throw new InputError(`Invalid component route: ${name}; root, context and guards are required`);
    }
    let reason: string | undefined;
    for (const guard of route.guards) {
      if (!guard || typeof guard.path !== 'string' || !guard.path.trim() || !/^[a-f0-9]{64}$/.test(guard.sha256)) {
        throw new InputError(`Invalid component guard: ${name}`);
      }
      const path = resolve(root, guard.path);
      if (!existsSync(path) || createHash('sha256').update(readFileSync(path)).digest('hex') !== guard.sha256) {
        reason = `Dependency evidence changed or missing: ${guard.path}; reverify the route`;
      }
    }
    const target = resolve(root, route.root);
    if (!existsSync(target) || !statSync(target).isDirectory()) reason = 'Component root is unavailable';
    return { name, root: target, context: route.context, ready: !reason, ...(reason ? { reason } : {}) };
  });
}

export function resolveComponentRoute(root: string, name: string, context: string | undefined): string {
  const route = componentRoutes(root).find(item => item.name === name);
  if (!route) throw new InputError(`Unknown component: ${name}. Run evolve code roots to inspect configured routes`);
  if (!context || context !== route.context) {
    throw new InputError(`Component ${name} requires --component-context ${route.context}; verify the task environment first`);
  }
  if (!route.ready) throw new InputError(`${name}: ${route.reason}`);
  return realpathSync(route.root);
}
