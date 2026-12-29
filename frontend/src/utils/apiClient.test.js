import { describe, expect, it } from 'vitest';
import { resolveApiBaseUrl } from './apiClient.js';

describe('resolveApiBaseUrl', () => {
  it('menggunakan VITE_API_URL dan menghapus garis miring berlebih di akhir URL', () => {
    const url = resolveApiBaseUrl({
      VITE_API_URL: '"https://ayokerja-api.onrender.com/"',
      PROD: true,
    });
    expect(url).toBe('https://ayokerja-api.onrender.com');
  });

  it('tidak memakai fallback localhost pada mode production bila VITE_API_URL kosong', () => {
    const url = resolveApiBaseUrl({
      VITE_API_URL: '',
      PROD: true,
    });
    expect(url).toBe('');
  });

  it('mengizinkan fallback localhost hanya saat pengembangan lokal (DEV)', () => {
    const url = resolveApiBaseUrl({
      VITE_API_URL: '',
      PROD: false,
      DEV: true,
    });
    expect(url).toBe('http://localhost:3000');
  });
});
