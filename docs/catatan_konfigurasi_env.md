# Catatan Audit Konfigurasi & Environment Variable

Catatan ini mendokumentasikan bagian kode dari pengerjaan pekan sebelumnya yang masih menyimpan nilai konfigurasi secara langsung (*hard-coded*), perubahan ke *environment variable*, serta dampak keamanannya jika dibiarkan di repositori publik.

## 1. Fallback `JWT_SECRET` pada Modul Auth

**Sebelum:**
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

**Sesudah:**
```ts
// backend/src/config/env.config.ts
export function getJwtSecret(): string {
  return getRequiredEnv('JWT_SECRET');
}

// backend/src/auth/auth.module.ts
JwtModule.registerAsync({
  useFactory: () => ({
    secret: getJwtSecret(),
    signOptions: { expiresIn: getJwtExpiresIn() },
  }),
})
```

**Risiko di repositori publik:**
Kalau `JWT_SECRET` lupa diisi di dashboard hosting, backend tetap menyala memakai string fallback `'ayokerja-cots2-secret-key'` yang terlihat jelas di GitHub. Orang luar bisa menandatangani token JWT sendiri dengan payload `role: "PERUSAHAAN"`, lalu masuk ke endpoint perusahaan untuk mengubah lowongan atau melihat daftar pelamar tanpa izin.

## 2. Pengaturan `CORS`, `HOST`, dan `PORT` di `main.ts`

**Sebelum:**
```ts
app.enableCors();
const port = process.env.PORT ?? 3000;
await app.listen(port);
```

**Sesudah:**
```ts
const { port, host, corsOrigins } = getServerConfig();
app.enableCors({
  origin: corsOrigins, // diambil dari process.env.CORS_ORIGIN
  methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
});
await app.listen(port, host); // default 0.0.0.0 supaya bisa diakses container PaaS
```

**Risiko di repositori publik:**
Pemanggilan `app.enableCors()` tanpa parameter membuat browser mengizinkan request dari domain mana saja ke API kita. Selain itu, layanan PaaS seperti Render atau Railway memberikan `PORT` dinamis dan meneruskan trafik dari luar container, sehingga server perlu bind ke `0.0.0.0`, bukan cuma loopback lokal.

## 3. Base URL API di Frontend (`apiClient.js`)

**Sebelum:**
```js
const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
```

**Sesudah:**
```js
export function resolveApiBaseUrl(env = import.meta.env) {
  const rawUrl = (env?.VITE_API_URL || '').trim().replace(/^['"]|['"]$/g, '').trim();
  const configuredUrl = rawUrl.replace(/\/$/, '');
  if (configuredUrl) return configuredUrl;
  if (env?.PROD) return '';
  return 'http://localhost:3000';
}
```

**Risiko di repositori publik:**
Vite menanamkan nilai `VITE_API_URL` saat proses `npm run build`. Kalau fallback `http://localhost:3000` tetap dipakai di mode production dan variabel di Vercel lupa disetel, proses build tetap sukses tanpa pesan error, tapi saat web dibuka pengguna lain browser mereka malah menembak `localhost:3000` di perangkat masing-masing dan gagal terhubung.

## 4. Password Akun Demo di `prisma/seed.js`

**Sebelum:**
```js
const demoPasswordHash = await bcrypt.hash('ayokerja123', 10);
```

**Sesudah:**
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

**Risiko di repositori publik:**
Kalau database production di-seed memakai password tetap yang tertulis di kode sumber, siapa pun yang membuka repo GitHub tahu email dan password akun HR perusahaan (`hr@google.co.id`) di web live. Akun tersebut bisa dipakai orang lain untuk menghapus data lowongan atau memicu endpoint AI terus-menerus.

## 5. Kredensial & Parameter AI (`GROQ_API_KEY` dan `DATABASE_URL`)

**Sebelum:**
Nilai timeout (`15_000`) dan batas token (`900`) masih ditulis langsung di dalam method `AiService.parseJobPosting()`.

**Sesudah:**
Seluruh pengaturan AI (`GROQ_API_KEY`, `AI_API_URL`, `AI_MODEL`, `AI_TIMEOUT_MS`, `AI_MAX_TOKENS`) dibaca lewat `getAiConfig()` dari environment server backend, tidak pernah dikirim ke bundle frontend.

**Risiko jika API Key atau URL Database ikut ter-push:**
GitHub publik selalu dipindai bot pencari kredensial dalam waktu singkat. Kalau `GROQ_API_KEY` bocor, kuota API bisa langsung habis dipakai pihak luar. Kalau `DATABASE_URL` production bocor, seluruh isi tabel `users`, `companies`, `jobs`, dan `applications` bisa dibaca atau dihapus langsung dari luar aplikasi.
