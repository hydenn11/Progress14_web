import { afterEach, describe, expect, it } from 'vitest';
import {
  getAiConfig,
  getJwtExpiresIn,
  getJwtSecret,
  getServerConfig,
} from './env.config.js';

describe('env.config', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('melempar error bila JWT_SECRET belum dikonfigurasi (tidak memakai fallback hard-coded)', () => {
    delete process.env.JWT_SECRET;
    expect(() => getJwtSecret()).toThrow(/JWT_SECRET/);

    process.env.JWT_SECRET = '   ';
    expect(() => getJwtSecret()).toThrow(/JWT_SECRET/);

    process.env.JWT_SECRET = 'random-production-secret-32-chars';
    expect(getJwtSecret()).toBe('random-production-secret-32-chars');
  });

  it('memvalidasi format JWT_EXPIRES_IN', () => {
    process.env.JWT_EXPIRES_IN = '12h';
    expect(getJwtExpiresIn()).toBe('12h');

    process.env.JWT_EXPIRES_IN = 'selamanya';
    expect(() => getJwtExpiresIn()).toThrow(/JWT_EXPIRES_IN/);
  });

  it('mem-parsing daftar CORS_ORIGIN dan menolak wildcard terbuka di mode production bila kosong', () => {
    process.env.NODE_ENV = 'production';
    delete process.env.CORS_ORIGIN;
    expect(getServerConfig().corsOrigins).toBe(false);

    process.env.CORS_ORIGIN =
      'https://ayokerja.vercel.app/, https://preview-ayokerja.vercel.app ';
    expect(getServerConfig().corsOrigins).toEqual([
      'https://ayokerja.vercel.app',
      'https://preview-ayokerja.vercel.app',
    ]);
  });

  it('membaca override konfigurasi AI dari environment variable', () => {
    process.env.GROQ_API_KEY = 'gsk_dummy';
    process.env.AI_MODEL = 'llama-3.3-70b-versatile';
    process.env.AI_TIMEOUT_MS = '20000';
    process.env.AI_MAX_TOKENS = '750';

    const cfg = getAiConfig();
    expect(cfg.apiKey).toBe('gsk_dummy');
    expect(cfg.model).toBe('llama-3.3-70b-versatile');
    expect(cfg.timeoutMs).toBe(20000);
    expect(cfg.maxTokens).toBe(750);
  });
});
