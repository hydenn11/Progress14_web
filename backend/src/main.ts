import 'dotenv/config';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import {
  getJwtSecret,
  getRequiredEnv,
  getServerConfig,
} from './config/env.config.js';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  // Fail-fast bila variabel rahasia wajib belum dikonfigurasi
  getRequiredEnv('DATABASE_URL');
  getJwtSecret();

  const { port, host, corsOrigins } = getServerConfig();
  const app = await NestFactory.create(AppModule);

  // Izinkan request lintas domain hanya dari daftar CORS_ORIGIN yang dikonfigurasi
  app.enableCors({
    origin: corsOrigins,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  // Validasi otomatis seluruh DTO pada request masuk
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  await app.listen(port, host);
  logger.log(`AYOKERJA Backend REST API aktif pada ${host}:${port}`);
}
await bootstrap();
