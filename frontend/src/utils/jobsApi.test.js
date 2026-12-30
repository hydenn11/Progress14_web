import { describe, it, expect } from 'vitest';
import { parseSalaryRange } from './jobsApi.js';

describe('parseSalaryRange', () => {
  it('membaca batas gaji bawah dan atas dari teks rentang gaji', () => {
    expect(parseSalaryRange('Rp 18 - 26 Juta')).toEqual({
      minSalary: 18,
      maxSalary: 26,
      showSalary: true,
    });
  });

  it('menyamakan nilai min dan max kalau teks cuma berisi satu angka', () => {
    expect(parseSalaryRange('Rp 15 Juta')).toEqual({
      minSalary: 15,
      maxSalary: 15,
      showSalary: true,
    });
  });

  it('membalik urutan angka kalau nilai awal tertulis lebih besar', () => {
    const hasil = parseSalaryRange('Rp 35 - 20 Juta');

    expect(hasil.minSalary).toBe(20);
    expect(hasil.maxSalary).toBe(35);
    expect(hasil.showSalary).toBe(true);
  });

  it('mengembalikan showSalary false untuk teks tanpa angka positif', () => {
    expect(parseSalaryRange('Kompetitif')).toEqual({ minSalary: 0, maxSalary: 0, showSalary: false });
    expect(parseSalaryRange('Rp 0')).toEqual({ minSalary: 0, maxSalary: 0, showSalary: false });
    expect(parseSalaryRange(null)).toEqual({ minSalary: 0, maxSalary: 0, showSalary: false });
  });
});
