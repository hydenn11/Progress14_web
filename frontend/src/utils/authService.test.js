import { describe, it, expect } from 'vitest';
import { isValidEmail } from './authService.js';

describe('isValidEmail', () => {
  it('mengembalikan true untuk format email standar dan subdomain', () => {
    expect(isValidEmail('pelamar@ayokerja.id')).toBe(true);
    expect(isValidEmail('hr@careers.google.co.id')).toBe(true);
  });

  it('mengembalikan false kalau tidak ada simbol @ atau lebih dari satu @', () => {
    expect(isValidEmail('daniramadh47.gmail.com')).toBe(false);
    expect(isValidEmail('hr@@google.co.id')).toBe(false);
  });

  it('mengembalikan false kalau domain tidak punya titik ekstensi yang benar', () => {
    expect(isValidEmail('admin@localhost')).toBe(false);
    expect(isValidEmail('user@.id')).toBe(false);
    expect(isValidEmail('user@ayokerja.')).toBe(false);
  });

  it('mengembalikan false untuk input kosong, ada spasi, atau bukan string', () => {
    expect(isValidEmail('pelamar baru@ayokerja.id')).toBe(false);
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail(null)).toBe(false);
    expect(isValidEmail(1030223)).toBe(false);
  });
});
