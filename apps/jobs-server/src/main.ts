import { NestFactory } from '@nestjs/core';
import { JobsServerModule } from './jobs-server.module';

async function bootstrap() {
  const app = await NestFactory.create(JobsServerModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
