import { INestApplication, ValidationPipe } from '@nestjs/common';
import { getServerConfig } from './config/env.config.js';

export function setupApp(app: INestApplication) {
  const { port, host, corsOrigins } = getServerConfig();

  app.enableCors({
    origin: corsOrigins,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  return { port, host, corsOrigins };
}
