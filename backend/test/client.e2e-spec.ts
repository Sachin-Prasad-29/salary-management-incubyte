import { INestApplication } from '@nestjs/common';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { App } from 'supertest/types';
import { serveClient } from '../src/client.setup';
import { createTestApp } from './utils/test-app';

describe('Serving the built React app', () => {
  let app: INestApplication<App>;
  let clientDir: string;

  beforeAll(async () => {
    clientDir = mkdtempSync(join(tmpdir(), 'client-'));
    writeFileSync(join(clientDir, 'index.html'), '<div id="root">ACME app shell</div>');
    mkdirSync(join(clientDir, 'assets'));
    writeFileSync(join(clientDir, 'assets', 'app.js'), 'console.log("acme");');

    app = await createTestApp(undefined, (nestApp) => serveClient(nestApp, clientDir));
  });

  afterAll(async () => {
    await app.close();
    rmSync(clientDir, { recursive: true, force: true });
  });

  it('serves index.html at the root', async () => {
    const response = await request(app.getHttpServer()).get('/').expect(200);

    expect(response.headers['content-type']).toMatch(/text\/html/);
    expect(response.text).toContain('ACME app shell');
  });

  it('serves index.html for client-side routes so a page refresh works', async () => {
    const response = await request(app.getHttpServer())
      .get('/employees/3ac40196-1256-4903-bcff-c4464ad4e105')
      .expect(200);

    expect(response.text).toContain('ACME app shell');
  });

  it('serves built static assets', async () => {
    const response = await request(app.getHttpServer()).get('/assets/app.js').expect(200);

    expect(response.text).toContain('console.log("acme")');
  });

  it('keeps API routes working', async () => {
    const response = await request(app.getHttpServer()).get('/api/health').expect(200);

    expect(response.body).toEqual({ status: 'ok', database: 'up' });
  });

  it('returns a JSON 404 for unknown API routes instead of the app shell', async () => {
    const response = await request(app.getHttpServer()).get('/api/does-not-exist').expect(404);

    expect(response.headers['content-type']).toMatch(/application\/json/);
    expect(response.text).not.toContain('ACME app shell');
  });
});
