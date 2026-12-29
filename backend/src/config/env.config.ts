export type JwtExpiresIn = `${number}${'s' | 'm' | 'h' | 'd'}`;

function cleanEnvValue(raw?: string): string {
  if (!raw) return '';
  return raw.trim().replace(/^['"]|['"]$/g, '').trim();
}

export function getRequiredEnv(name: string): string {
  const value = cleanEnvValue(process.env[name]);
  if (!value) {
    throw new Error(
      `Variabel environment wajib "${name}" belum diisi. Cek file .env atau pengaturan environment di dashboard hosting.`,
    );
  }
  return value;
}

export function getJwtSecret(): string {
  return getRequiredEnv('JWT_SECRET');
}

export function getJwtExpiresIn(): JwtExpiresIn {
  const raw = cleanEnvValue(process.env.JWT_EXPIRES_IN) || '7d';
  if (!/^\d+[smhd]$/.test(raw)) {
    throw new Error(
      `Format JWT_EXPIRES_IN "${raw}" tidak valid. Gunakan angka diikuti s, m, h, atau d (contoh: 7d, 12h).`,
    );
  }
  return raw as JwtExpiresIn;
}

export function getServerConfig() {
  const rawPort = cleanEnvValue(process.env.PORT);
  const parsedPort = rawPort ? Number(rawPort) : 3000;
  const port =
    Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort <= 65535
      ? parsedPort
      : 3000;

  const host = cleanEnvValue(process.env.HOST) || '0.0.0.0';
  const isProduction = cleanEnvValue(process.env.NODE_ENV) === 'production';

  const rawCors = cleanEnvValue(process.env.CORS_ORIGIN);
  const parsedOrigins = rawCors
    .split(',')
    .map((origin) => cleanEnvValue(origin).replace(/\/$/, ''))
    .filter(Boolean);

  let corsOrigins: string[] | boolean;
  if (parsedOrigins.length > 0) {
    corsOrigins = parsedOrigins;
  } else if (isProduction) {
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
  const rawTimeout = Number(cleanEnvValue(process.env.AI_TIMEOUT_MS));
  const rawMaxTokens = Number(cleanEnvValue(process.env.AI_MAX_TOKENS));
  const apiKey = cleanEnvValue(process.env.GROQ_API_KEY);
  const customUrl = cleanEnvValue(process.env.AI_API_URL);
  const customModel = cleanEnvValue(process.env.AI_MODEL);
  const isGeminiKey = apiKey.startsWith('AIza');

  return {
    apiKey,
    apiUrl:
      customUrl ||
      (isGeminiKey
        ? 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions'
        : 'https://api.groq.com/openai/v1/chat/completions'),
    model:
      customModel || (isGeminiKey ? 'gemini-2.5-flash' : 'openai/gpt-oss-20b'),
    timeoutMs:
      Number.isFinite(rawTimeout) && rawTimeout >= 1000 ? rawTimeout : 15_000,
    maxTokens:
      Number.isInteger(rawMaxTokens) && rawMaxTokens >= 100
        ? rawMaxTokens
        : 2048,
  };
}
