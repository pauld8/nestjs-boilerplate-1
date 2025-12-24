import { BugsnagService, WinstonLoggerService } from '@app/common'; // Add this import
import { config } from '@app/config';

import { AppModule } from './app.module';

import { NestFactory } from '@nestjs/core';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true, // Buffer logs until logger is attached
  });

  // Attach Winston logger to the application
  const logger = new WinstonLoggerService('Bootstrap');
  app.useLogger(logger);

  // Set global prefix for the API
  app.setGlobalPrefix('api');

  // Run the application
  const port = config().port ?? 3000;
  await app.listen(port);

  // Initialize Bugsnag
  app.get(BugsnagService).initializeBugsnag();

  // Use the logger instead of console.log
  logger.log(`🚀 Application is running on port ${port}`);
  logger.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
}

bootstrap().catch((error: Error) => {
  const logger = new WinstonLoggerService('Bootstrap');
  logger.error('Failed to start application', error.stack);
  process.exit(1);
});
