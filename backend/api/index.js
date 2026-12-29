import 'dotenv/config';
import 'reflect-metadata';
import '@prisma/client';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../dist/app.module.js';
import { setupApp } from '../dist/app.setup.js';
import { getJwtSecret, getRequiredEnv } from '../dist/config/env.config.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

let cachedHandlerPromise = null;

async function initServer() {
  getRequiredEnv('DATABASE_URL');
  getJwtSecret();

  const app = await NestFactory.create(AppModule);
  setupApp(app);
  await app.init();

  return app.getHttpAdapter().getInstance();
}

export default async function handler(req, res) {
  if (!cachedHandlerPromise) {
    cachedHandlerPromise = initServer().catch((err) => {
      cachedHandlerPromise = null;
      throw err;
    });
  }

  const expressInstance = await cachedHandlerPromise;
  return expressInstance(req, res);
}
