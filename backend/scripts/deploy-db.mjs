import { execSync } from 'node:child_process';

if (!process.env.DATABASE_URL?.trim()) {
  console.log('DATABASE_URL kosong, lewati prisma migrate deploy saat build.');
  process.exit(0);
}

console.log('Menjalankan prisma migrate deploy ke database...');
execSync('npx prisma migrate deploy', { stdio: 'inherit' });

if (process.env.SEED_DEMO_PASSWORD?.trim()) {
  console.log('SEED_DEMO_PASSWORD ditemukan, menjalankan seed data awal...');
  execSync('node prisma/seed.js', { stdio: 'inherit' });
}
