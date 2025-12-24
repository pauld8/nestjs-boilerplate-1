import { DynamicModule, Global, Module } from '@nestjs/common';
import { WinstonLoggerService } from './winston-logger.service';

export interface LoggerModuleOptions {
  /**
   * Global context for the logger
   */
  context?: string;

  /**
   * Whether to make the module global
   * @default true
   */
  isGlobal?: boolean;
}

/**
 * Logger module that provides Winston-based logging
 * This module is global by default and can be imported once in the root module
 */
@Global()
@Module({})
export class LoggerModule {
  /**
   * Register the logger module with default configuration
   */
  static forRoot(options: LoggerModuleOptions = {}): DynamicModule {
    const { context, isGlobal = true } = options;

    const loggerProvider = {
      provide: WinstonLoggerService,
      useFactory: () => {
        return new WinstonLoggerService(context);
      },
    };

    return {
      global: isGlobal,
      module: LoggerModule,
      providers: [loggerProvider],
      exports: [WinstonLoggerService],
    };
  }

  /**
   * Create a logger with a specific context
   * Useful when you need multiple logger instances with different contexts
   */
  static forFeature(context: string): DynamicModule {
    const loggerProvider = {
      provide: `${WinstonLoggerService.name}_${context}`,
      useFactory: () => {
        return new WinstonLoggerService(context);
      },
    };

    return {
      module: LoggerModule,
      providers: [loggerProvider],
      exports: [loggerProvider.provide],
    };
  }
}
