import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { createApp } from './app';

let server: ReturnType<ReturnType<typeof createApp>['listen']>;
let base: string;

beforeAll(async () => {
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});
afterAll(() => server.close());

it('GET /api/health reports app ok and an ollama status (even when ollama is down)', async () => {
  const body = await (await fetch(`${base}/api/health`)).json();
  expect(body.app).toBe('ok');
  expect(typeof body.ollama.running).toBe('boolean');
});
