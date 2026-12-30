# Backend AYOKERJA!

REST API backend untuk aplikasi portal lowongan kerja **AYOKERJA!** menggunakan NestJS 12, Prisma ORM, PostgreSQL, autentikasi JWT, Swagger OpenAPI, dan Groq API.

## Menjalankan di Lokal

1. Salin file environment:
   ```bash
   cp .env.example .env
   ```
   Sesuaikan `DATABASE_URL`, `JWT_SECRET`, dan `GROQ_API_KEY` di dalam `.env`.

2. Jalankan migrasi tabel Prisma:
   ```bash
   npx prisma migrate dev
   ```

3. Nyalakan server pengembangan:
   ```bash
   npm run start:dev
   ```
   - Base URL API: `http://localhost:3000`
   - Healthcheck: `http://localhost:3000/health`
   - Dokumentasi Swagger UI: `http://localhost:3000/docs`

## Pengujian

```bash
npm run lint
npm test
npm run test:e2e
```
