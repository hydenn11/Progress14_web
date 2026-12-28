# Catatan Tahap 1: Audit Konfigurasi & Pembersihan Nilai Hard-coded (Soal No. 2 Tugas 14)

Dokumen ini merangkum seluruh nilai *hard-coded* yang ditemukan pada kode Pekan 13 sebelum deployment, perbandingan kode **Sebelum vs Sesudah** pemindahan ke *environment variable*, serta analisis risiko apabila nilai tersebut tertinggal saat di-push ke repositori publik.

---

## 1. Fallback `JWT_SECRET` di `auth.module.ts` dan `jwt.strategy.ts`

### Sebelum
```ts
// backend/src/auth/auth.module.ts
JwtModule.register({
  secret: process.env.JWT_SECRET || 'ayokerja-cots2-secret-key',
  signOptions: {
    expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as `${number}d`,
  },
})

// backend/src/auth/jwt.strategy.ts
super({
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  ignoreExpiration: false,
  secretOrKey: process.env.JWT_SECRET || 'ayokerja-cots2-secret-key',
});
```

### Sesudah
```ts
// backend/src/config/env.config.ts
export function getJwtSecret(): string {
  return getRequiredEnv('JWT_SECRET'); // Melempar error saat startup bila kosong
}

// backend/src/auth/auth.module.ts
JwtModule.registerAsync({
  useFactory: () => ({
    secret: getJwtSecret(),
    signOptions: { expiresIn: getJwtExpiresIn() },
  }),
})

// backend/src/auth/jwt.strategy.ts
super({
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  ignoreExpiration: false,
  secretOrKey: getJwtSecret(),
});
```

### Risiko bila Tertinggal di Repositori Publik
Apabila variabel `JWT_SECRET` lupa diatur pada dashboard hosting production, aplikasi tidak memberikan peringatan tetapi diam-diam berjalan memakai string `'ayokerja-cots2-secret-key'` yang dapat dibaca siapa saja di GitHub publik. Pihak luar dapat langsung membuat (*forge*) token JWT palsu dengan payload `role: "PERUSAHAAN"` untuk mengambil alih akun perusahaan, menghapus lowongan, melihat data pelamar, atau menguras kuota endpoint AI.

---

## 2. Konfigurasi `CORS`, `HOST`, dan `PORT` di `backend/src/main.ts`

### Sebelum
```ts
app.enableCors();
const port = process.env.PORT ?? 3000;
await app.listen(port);
console.log(`AYOKERJA Backend REST API is running on: http://localhost:${port}`);
```

### Sesudah
```ts
const { port, host, corsOrigins } = getServerConfig();
app.enableCors({
  origin: corsOrigins, // Dibaca dari process.env.CORS_ORIGIN
  methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
});
await app.listen(port, host); // Default host 0.0.0.0 dari process.env.HOST
```

### Risiko bila Tertinggal di Repositori Publik
Membiarkan `app.enableCors()` tanpa pembatasan origin berarti mengizinkan situs web asing mana pun di internet melakukan request lintas domain dari browser pengunjung ke API backend kita. Selain itu, bila port atau host dikunci secara *hard-coded* ke `localhost:3000`, container pada layanan PaaS (seperti Render atau Railway yang menyuntikkan `PORT` dinamis dan melakukan *health check* dari luar interface loopback) akan gagal menerima trafik dan dianggap *crash* saat deployment.

---

## 3. Base URL API Frontend di `frontend/src/utils/apiClient.js`

### Sebelum
```js
const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
```

### Sesudah
```js
export function resolveApiBaseUrl(env = import.meta.env) {
  const configuredUrl = (env?.VITE_API_URL || '').trim().replace(/\/$/, '');
  if (configuredUrl) return configuredUrl;
  if (env?.PROD) return ''; // Tolak fallback localhost di build production
  return 'http://localhost:3000';
}
```

### Risiko bila Tertinggal di Repositori Publik
Pada Vite, variabel `VITE_API_URL` dibenamkan ke dalam bundle statis saat proses `vite build`. Jika fallback `'http://localhost:3000'` ikut aktif pada mode production dan pengembang salah mengetik nama variabel di Vercel/Netlify, aplikasi tampak berhasil ter-build tanpa error, tetapi di komputer pengguna akhir seluruh request API mengarah ke `http://localhost:3000` milik perangkat pengunjung sendiri (*connection refused*).

---

## 4. Password Akun Seed di `backend/prisma/seed.js`

### Sebelum
```js
const demoPasswordHash = await bcrypt.hash('ayokerja123', 10);
```

### Sesudah
```js
function resolveSeedPassword() {
  const fromEnv = process.env.SEED_DEMO_PASSWORD?.trim();
  if (fromEnv) return fromEnv;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SEED_DEMO_PASSWORD wajib disetel saat menjalankan seed di lingkungan production.');
  }
  return 'dev-local-only-password';
}
```

### Risiko bila Tertinggal di Repositori Publik
Jika skrip `seed.js` dijalankan ke database PostgreSQL production dengan password literal `'ayokerja123'` yang terpampang di repositori GitHub publik, siapa saja yang membaca kode repo dapat langsung login ke domain publik menggunakan akun `hr@google.co.id` dan memanipulasi data production maupun memicu pemanggilan Groq API berulang kali.

---

## 5. Parameter Layanan AI (`GROQ_API_KEY`, `AI_API_URL`, `AI_MODEL`, `AI_TIMEOUT_MS`, `AI_MAX_TOKENS`)

### Sebelum
Sebagian batas pemanggilan (`15_000` ms dan `max_tokens: 900`) masih ditulis sebagai angka literal di dalam `AiService.parseJobPosting()`.

### Sesudah
Seluruh konfigurasi AI dipusatkan pada `getAiConfig()` di `backend/src/config/env.config.ts` yang membaca `GROQ_API_KEY`, `AI_API_URL`, `AI_MODEL`, `AI_TIMEOUT_MS`, dan `AI_MAX_TOKENS` dari environment server.

### Risiko bila API Key atau Kredensial DB Tertinggal di Kode Publik
Bot pemindai otomatis di GitHub (*secret scanners* maupun bot penyerang) memindai commit publik dalam hitungan detik. Jika `GROQ_API_KEY` atau `DATABASE_URL` production sampai tertulis di kode dan ter-push, penyerang dapat menghabiskan kuota/tagihan API AI (*denial of wallet*) atau mengakses, mencuri, dan menghapus seluruh isi tabel database PostgreSQL production secara langsung.
