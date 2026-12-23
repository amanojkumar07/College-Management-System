import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import { createApp } from '../src/app.js';
import { connect } from '../src/database.js';
import { seedDemo } from './demo-data.js';

const password = 'Fictional-test-password-45';
const name = () => 'college_management_test_' + randomUUID().slice(0, 8);

export async function testServer(t, requireAcademic = false) {
  const mongod = await MongoMemoryServer.create({
    binary: { version: process.env.MONGOMS_VERSION || '7.0.37' },
    instance: { args: ['--nounixsocket', '--wiredTigerCacheSizeGB', '0.25'] },
  });
  const cleanup = [];
  t.after(async () => {
    try {
      for (const close of cleanup.reverse()) await close();
    } finally {
      await mongod.stop();
    }
  });
  const uri = mongod.getUri();
  const dbName = name();
  async function start() {
    const { db, client } = await connect(uri, dbName);
    cleanup.push(() => client.close());
    const app = await createApp({
      db, config: { requireAcademic, origins: ['http://localhost:3000'] },
      logger: { error: (entry) => t.diagnostic(JSON.stringify(entry)) },
    });
    const server = app.listen(0, '127.0.0.1');
    cleanup.push(() => new Promise((resolve) => server.close(resolve)));
    await once(server, 'listening');
    const base = 'http://127.0.0.1:' + server.address().port;

    function request(method, route, token, payload, extraHeaders) {
      const headers = new Headers(extraHeaders);
      if (token) headers.set('Authorization', 'Bearer ' + token);
      if (payload !== undefined && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(base + route, { method, headers, body: payload === undefined ? undefined :
        (typeof payload === 'string' ? payload : JSON.stringify(payload)), signal: AbortSignal.timeout(20000) });
    }
    async function call(method, route, token, payload, expected = 200) {
      const response = await request(method, route, token, payload);
      const data = response.status === 204 ? undefined : await response.json();
      assert.equal(response.status, expected, method + ' ' + route + ' ' + JSON.stringify(data));
      return data;
    }
    async function login(account, secret = password) {
      const { data } = await call('POST', '/api/auth/login', null,
        { email: account + '@college.example', password: secret });
      assert.equal(data.user.passwordHash, undefined);
      return data.accessToken;
    }
    return { call, request, login, db, client, restart: start };
  }
  const api = await start();
  await seedDemo(api.db, password);
  return api;
}
