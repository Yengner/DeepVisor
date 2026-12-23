import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inspectArchitecture } from './check.mjs';

function inspect(files) {
  const root = mkdtempSync(join(tmpdir(), 'deepvisor-architecture-'));
  try {
    for (const [name, source] of Object.entries(files)) {
      const path = join(root, 'src', name);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, source);
    }
    return inspectArchitecture(root);
  } finally { rmSync(root, { recursive: true, force: true }); }
}

test('resolves relative/alias imports, re-exports and dynamic imports', () => {
  const found = inspect({
    'lib/shared/a.ts': "export { value } from '../server/b'; import('@/lib/server/b');",
    'lib/server/b.ts': 'export const value = 1;',
  });
  assert.deepEqual(found, ['shared-boundary: src/lib/shared/a.ts -> src/lib/server/b.ts']);
});

test('type-only imports are erased; server action imports remain permitted', () => {
  assert.deepEqual(inspect({
    'components/view.tsx': "'use client'; import type { Value } from '@/lib/server/model'; import { type Other } from '@/lib/server/model'; import { save } from '@/lib/server/action';",
    'lib/server/model.ts': 'export type Value = string; export type Other = number;',
    'lib/server/action.ts': "'use server'; export async function save() {}",
  }), []);
});

test('rejects runtime client/server and server/presentation imports', () => {
  const found = inspect({
    'components/view.tsx': "'use client'; import { value } from '@/lib/server/model';",
    'lib/server/model.ts': "import '@/components/view'; export const value = 1;",
  });
  assert.equal(found.length, 3);
  assert.ok(found.some(item => item.startsWith('runtime-cycle:')));
  assert.ok(found.some(item => item.startsWith('client-boundary:')));
  assert.ok(found.some(item => item.startsWith('server-boundary:')));
});

test('feature type dependencies cannot pull in repositories', () => {
  assert.deepEqual(inspect({
    'lib/server/features/types.ts': "type Value = import('../repositories/model').Value;",
    'lib/server/repositories/model.ts': 'export type Value = string;',
  }), ['feature-boundary: src/lib/server/features/types.ts -> src/lib/server/repositories/model.ts']);
});

test('finds cycles through barrels and requires; excludes tests and archive', () => {
  assert.deepEqual(inspect({
    'lib/client/index.ts': "export * from './child';",
    'lib/client/child.ts': "const parent = require('./index');",
    'lib/client/ignored.test.ts': "import '@/lib/server/model';",
    '_archive/old.ts': "import '@/lib/server/model';",
    'lib/server/model.ts': 'export const value = 1;',
  }), ['runtime-cycle: src/lib/client/child.ts <-> src/lib/client/index.ts']);
});

test('new shared performance rules cannot import external packages', () => {
  assert.deepEqual(inspect({ 'lib/shared/performance/example.ts': "import 'node:fs';" }),
    ['performance-external: src/lib/shared/performance/example.ts -> node:fs']);
});

test('module shared code cannot import server code or its own server and data folders', () => {
  assert.deepEqual(inspect({
    'modules/demo/shared.ts': "export { load } from './data/load';",
    'modules/demo/shared/rules.ts': "import '@/lib/server/db'; import '../server'; import type { Row } from '../data/load';",
    'modules/demo/server.ts': 'export const server = 1;',
    'modules/demo/data/load.ts': 'export const load = 1; export type Row = string;',
    'lib/server/db.ts': 'export const db = 1;',
  }), [
    'shared-boundary: src/modules/demo/shared.ts -> src/modules/demo/data/load.ts',
    'shared-boundary: src/modules/demo/shared/rules.ts -> src/lib/server/db.ts',
    'shared-boundary: src/modules/demo/shared/rules.ts -> src/modules/demo/server.ts',
  ]);
});

test('module server code cannot import presentation or browser code', () => {
  assert.deepEqual(inspect({
    'modules/demo/server/run.ts': "import '@/components/view'; import '../shared/rules';",
    'modules/demo/data/load.ts': "import '@/lib/client/hook';",
    'modules/demo/pdf.ts': "import '@/app/page';",
    'modules/demo/shared/rules.ts': 'export const rules = 1;',
    'components/view.tsx': 'export const view = 1;',
    'lib/client/hook.ts': 'export const hook = 1;',
    'app/page.tsx': 'export const page = 1;',
  }), [
    'server-boundary: src/modules/demo/data/load.ts -> src/lib/client/hook.ts',
    'server-boundary: src/modules/demo/pdf.ts -> src/app/page.tsx',
    'server-boundary: src/modules/demo/server/run.ts -> src/components/view.tsx',
  ]);
});

test('client files may import module shared code but not module server or PDF code', () => {
  assert.deepEqual(inspect({
    'components/view.tsx': "'use client'; import '@/modules/demo/server'; import '@/modules/demo/pdf'; import '@/modules/demo/shared'; import type { Row } from '@/modules/demo/server';",
    'modules/demo/server.ts': 'export type Row = string; export const server = 1;',
    'modules/demo/pdf.ts': 'export const pdf = 1;',
    'modules/demo/shared.ts': 'export const shared = 1;',
  }), [
    'client-boundary: src/components/view.tsx -> src/modules/demo/pdf.ts',
    'client-boundary: src/components/view.tsx -> src/modules/demo/server.ts',
    'module-boundary: src/components/view.tsx -> src/modules/demo/pdf.ts',
  ]);
});

test('general shared code cannot depend on a module', () => {
  assert.deepEqual(inspect({
    'lib/shared/a.ts': "import '@/modules/demo/shared';",
    'modules/demo/shared.ts': 'export const shared = 1;',
  }), ['shared-boundary: src/lib/shared/a.ts -> src/modules/demo/shared.ts']);
});

test('outside code uses only server.ts and shared.ts, type imports included', () => {
  assert.deepEqual(inspect({
    'app/page.tsx': "import '@/modules/demo/server'; import '@/modules/demo/shared'; import '@/modules/demo/data/load';",
    'lib/server/job.ts': "import type { Row } from '@/modules/demo/shared/types';",
    'modules/other/server/run.ts': "import '../../demo/server/run'; import '../../demo/server';",
    'modules/demo/server.ts': "export { load } from './data/load'; import './server/run';",
    'modules/demo/shared.ts': "export type { Row } from './shared/types';",
    'modules/demo/server/run.ts': 'export const run = 1;',
    'modules/demo/data/load.ts': 'export const load = 1;',
    'modules/demo/shared/types.ts': 'export type Row = string;',
  }), [
    'module-boundary: src/app/page.tsx -> src/modules/demo/data/load.ts',
    'module-boundary: src/lib/server/job.ts -> src/modules/demo/shared/types.ts',
    'module-boundary: src/modules/other/server/run.ts -> src/modules/demo/server/run.ts',
  ]);
});

test('only API routes may import a module pdf entry', () => {
  assert.deepEqual(inspect({
    'app/api/pdf/route.ts': "import '@/modules/demo/pdf';",
    'app/page.tsx': "import '@/modules/demo/pdf';",
    'lib/server/job.ts': "import '@/modules/demo/pdf';",
    'modules/demo/pdf.ts': 'export const pdf = 1;',
  }), [
    'module-boundary: src/app/page.tsx -> src/modules/demo/pdf.ts',
    'module-boundary: src/lib/server/job.ts -> src/modules/demo/pdf.ts',
  ]);
});
