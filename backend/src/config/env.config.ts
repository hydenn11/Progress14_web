export type JwtExpiresIn = `${number}${'s' | 'm' | 'h' | 'd'}`;

export function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Variabel environment wajib "${name}" belum dikonfigurasi. Periksa file .env atau pengaturan environment hosting.`,
    );
  }
  return value;
}

export function getJwtSecret(): string {
  return getRequiredEnv('JWT_SECRET');
}

export function getJwtExpiresIn(): JwtExpiresIn {
  const raw = process.env.JWT_EXPIRES_IN?.trim() || '7d';
  if (!/^\d+[smhd]$/.test(raw)) {
    throw new Error(
      `Format JWT_EXPIRES_IN "${raw}" tidak valid. Gunakan angka diikuti s, m, h, atau d (contoh: 7d, 12h).`,
    );
  }
  return raw as JwtExpiresIn;
}

export function getServerConfig() {
  const rawPort = process.env.PORT?.trim();
  const parsedPort = rawPort ? Number(rawPort) : 3000;
  const port =
    Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort <= 65535
      ? parsedPort
      : 3000;

  const host = process.env.HOST?.trim() || '0.0.0.0';
  const isProduction = process.env.NODE_ENV === 'production';

  const rawCors = process.env.CORS_ORIGIN?.trim() || '';
  const parsedOrigins = rawCors
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);

  let corsOrigins: string[] | boolean;
  if (parsedOrigins.length > 0) {
    corsOrigins = parsedOrigins;
  } else if (isProduction) {
    // Di production jangan pernah membuka wildcard semua origin bila CORS_ORIGIN lupa diisi
    corsOrigins = false;
  } else {
    corsOrigins = ['http://localhost:5173', 'http://localhost:4173'];
  }

  return {
    port,
    host,
    isProduction,
    corsOrigins,
  };
}

export function getAiConfig() {
  const rawTimeout = Number(process.env.AI_TIMEOUT_MS);
  const rawMaxTokens = Number(process.env.AI_MAX_TOKENS);

  return {
    apiKey: process.env.GROQ_API_KEY?.trim() || '',
    apiUrl:
      process.env.AI_API_URL?.trim() ||
      'https://api.groq.com/openai/v1/chat/completions',
    model: process.env.AI_MODEL?.trim() || 'openai/gpt-oss-20b',
    timeoutMs:
      Number.isFinite(rawTimeout) && rawTimeout >= 1000 ? rawTimeout : 15_000,
    maxTokens:
      Number.isInteger(rawMaxTokens) && rawMaxTokens >= 100
        ? rawMaxTokens
        : 900,
  };
}
