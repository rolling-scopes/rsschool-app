import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { writeFileSync } from 'node:fs';
import { Logger } from '@nestjs/common';

const generate = async () => {
  const config = new DocumentBuilder().addServer('/api/v2').build();
  const app = await NestFactory.create(AppModule, { logger: ['error'] });
  const document = SwaggerModule.createDocument(app, config);

  try {
    writeFileSync('./src/spec.json', JSON.stringify(document));
  } finally {
    await app.close();
  }
};

// oxlint-disable-next-line unicorn/prefer-top-level-await -- The OpenAPI script runs as CommonJS.
void generate().catch(error => {
  Logger.error(error, 'OpenAPI');
  process.exitCode = 1;
});
