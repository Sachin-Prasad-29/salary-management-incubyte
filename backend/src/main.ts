import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import { serveClient } from './client.setup';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  configureApp(app);

  const config = app.get(ConfigService);
  const clientDir = config.get<string>('CLIENT_DIR');
  if (clientDir) {
    serveClient(app, clientDir);
  }

  const swaggerConfig = new DocumentBuilder()
    .setTitle('ACME Salary Management API')
    .setDescription(
      'Manage employee salary data and answer how ACME pays people. Salaries are stored in local currency; org-wide figures use a static USD exchange-rate snapshot.',
    )
    .setVersion('1.0')
    .build();
  SwaggerModule.setup(
    'api/docs',
    app,
    SwaggerModule.createDocument(app, swaggerConfig),
  );

  const port = config.get<number>('PORT') ?? 3000;
  await app.listen(port);
}
void bootstrap();
