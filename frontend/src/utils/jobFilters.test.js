import { describe, it, expect } from 'vitest';
import { filterJobs, matchesProvinceOrCity } from './jobFilters.js';

const sampleJobs = [
  {
    id: 1,
    title: 'Senior Cloud & DevOps Engineer',
    company: 'PT Google Indonesia',
    location: 'SCBD, Jakarta Selatan',
    categoryKey: 'IT',
    categoryLabel: 'Cloud Infrastructure',
    type: 'Hybrid',
    isClosed: false,
  },
  {
    id: 2,
    title: 'Senior UI/UX & Visual Designer',
    company: 'PT Adobe Systems Indonesia',
    location: 'Bandung, Jawa Barat',
    categoryKey: 'Design',
    categoryLabel: 'UI/UX Design',
    type: 'Remote',
    isClosed: false,
  },
  {
    id: 3,
    title: 'Restaurant Operations & QA Lead',
    company: 'PT Sari Burger Indonesia',
    location: 'Surabaya, Jawa Timur',
    categoryKey: 'Operations',
    categoryLabel: 'Operations & F&B',
    type: 'Full-time',
    isClosed: true,
  },
];

describe('filterJobs & matchesProvinceOrCity', () => {
  it('menyaring lowongan berdasarkan kata kunci dan pemetaan kota ke provinsi', () => {
    const hasil = filterJobs(sampleJobs, { search: 'designer', location: 'Jawa Barat' });

    expect(hasil).toHaveLength(1);
    expect(hasil[0].company).toBe('PT Adobe Systems Indonesia');
    expect(matchesProvinceOrCity('SCBD, Jakarta Selatan', 'Jakarta')).toBe(true);
  });

  it('menyembunyikan lowongan yang sudah tutup saat onlyOpen aktif', () => {
    const hasilTerbuka = filterJobs(sampleJobs, { onlyOpen: true });

    expect(hasilTerbuka).toHaveLength(2);
    expect(hasilTerbuka.some((job) => job.isClosed)).toBe(false);
  });

  it('mengembalikan array kosong kalau tidak ada yang cocok tanpa mengubah array asli', () => {
    const salinanAwal = [...sampleJobs];
    const hasil = filterJobs(sampleJobs, { search: 'Data Scientist', location: 'Bali' });

    expect(hasil).toEqual([]);
    expect(sampleJobs).toEqual(salinanAwal);
  });

  it('tetap aman saat menerima input kosong atau field null', () => {
    const dataTidakLengkap = [null, { id: 99, title: null, company: undefined, location: null }];

    expect(filterJobs(null, { search: 'cloud' })).toEqual([]);
    expect(filterJobs(dataTidakLengkap, { search: 'cloud' })).toEqual([]);
    expect(matchesProvinceOrCity(null, 'Jakarta')).toBe(false);
  });
});
