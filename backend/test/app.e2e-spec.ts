import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('AppController, Swagger & CORS (e2e)', () => {
  let app: INestApplication<App>;
  const originalEnv = { ...process.env };

  beforeEach(async () => {
    process.env.JWT_SECRET = 'test-only-e2e-jwt-secret-32-chars';
    process.env.NODE_ENV = 'production';
    process.env.CORS_ORIGIN = 'https://ayokerja.vercel.app';

    const prismaMock = {
      $connect: vi.fn().mockResolvedValue(undefined),
      $disconnect: vi.fn().mockResolvedValue(undefined),
      $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = moduleFixture.createNestApplication();
    setupApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    process.env = { ...originalEnv };
  });

  it('GET / mengembalikan status 200', async () => {
    await request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('GET /health mengembalikan status ok dan info database', async () => {
    const res = await request(app.getHttpServer()).get('/health').expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBe('connected');
  });

  it('GET /docs dan /docs-json menyediakan dokumentasi OpenAPI', async () => {
    const uiRes = await request(app.getHttpServer()).get('/docs').expect(200);
    expect(uiRes.text).toContain('AYOKERJA API Docs');

    const jsonRes = await request(app.getHttpServer())
      .get('/docs-json')
      .expect(200);
    expect(jsonRes.body.openapi).toMatch(/^3\./);
    expect(jsonRes.body.paths['/jobs']).toBeDefined();
    expect(jsonRes.body.paths['/auth/login']).toBeDefined();
    expect(jsonRes.body.paths['/ai/parse-job']).toBeDefined();
  });

  it('POST /jobs menolak request tanpa token JWT dengan status 401', async () => {
    await request(app.getHttpServer())
      .post('/jobs')
      .send({
        title: 'Backend Dev',
        company: 'PT Tes',
        location: 'Jakarta',
      })
      .expect(401);
  });

  it('mengizinkan request CORS dari origin frontend yang terdaftar', async () => {
    const preflight = await request(app.getHttpServer())
      .options('/ai/parse-job')
      .set('Origin', 'https://ayokerja.vercel.app')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'Content-Type, Authorization')
      .expect(204);

    expect(preflight.headers['access-control-allow-origin']).toBe(
      'https://ayokerja.vercel.app',
    );

    const getRes = await request(app.getHttpServer())
      .get('/health')
      .set('Origin', 'https://ayokerja.vercel.app')
      .expect(200);

    expect(getRes.headers['access-control-allow-origin']).toBe(
      'https://ayokerja.vercel.app',
    );
  });

  it('menolak header CORS untuk origin yang tidak terdaftar', async () => {
    const res = await request(app.getHttpServer())
      .get('/health')
      .set('Origin', 'https://domain-lain.example.com')
      .expect(200);

    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});
