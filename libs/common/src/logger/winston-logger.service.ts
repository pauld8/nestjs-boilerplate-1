import * as winston from 'winston';
import * as DailyRotateFile from 'winston-daily-rotate-file';

import { Injectable, LoggerService, Scope } from '@nestjs/common';

/**
 * Winston-based logger service that extends NestJS LoggerService
 * Provides sophisticated logging with multiple transports, log rotation, and formatting
 */
@Injectable({ scope: Scope.TRANSIENT })
export class WinstonLoggerService implements LoggerService {
  private logger: winston.Logger;
  private context?: string;

  constructor(context?: string) {
    this.context = context;
    this.logger = this.createLogger();
  }

  /**
   * Creates and configures the Winston logger instance
   */
  private createLogger(): winston.Logger {
    const isProduction = process.env.NODE_ENV === 'production';
    const isDevelopment = process.env.NODE_ENV === 'development';

    // Custom format for console output with colors
    const consoleFormat = winston.format.combine(
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      winston.format.errors({ stack: true }),
      winston.format.splat(),
      winston.format.printf(
        ({ timestamp, level, message, context, trace, ...metadata }) => {
          const ctx = context || this.context || 'Application';
          let msg = `${timestamp} [${ctx}] ${level}: ${message}`;

          // Add metadata if present
          if (Object.keys(metadata).length > 0) {
            msg += ` ${JSON.stringify(metadata)}`;
          }

          // Add stack trace if present
          if (trace) {
            msg += `\n${trace}`;
          }

          return msg;
        },
      ),
    );

    // JSON format for file output
    const fileFormat = winston.format.combine(
      winston.format.timestamp(),
      winston.format.errors({ stack: true }),
      winston.format.splat(),
      winston.format.json(),
    );

    const transports: winston.transport[] = [];

    // Console transport - always enabled
    transports.push(
      new winston.transports.Console({
        format: isDevelopment
          ? winston.format.combine(winston.format.colorize(), consoleFormat)
          : consoleFormat,
        level: process.env.LOG_LEVEL || (isDevelopment ? 'debug' : 'info'),
      }),
    );

    // File transports - only in production or if explicitly enabled
    if (isProduction || process.env.ENABLE_FILE_LOGGING === 'true') {
      const logConfig = {
        datePattern: 'YYYY-MM-DD',
        maxSize: '20m',
        maxFiles: '14d',
        zippedArchive: true,
      };

      // Error logs - only errors
      transports.push(
        new DailyRotateFile({
          ...logConfig,
          filename: 'logs/error/error-%DATE%.log',
          level: 'error',
          format: fileFormat,
        }),
      );

      // Warning logs - only warnings
      transports.push(
        new DailyRotateFile({
          ...logConfig,
          filename: 'logs/warn/warn-%DATE%.log',
          level: 'warn',
          format: winston.format.combine(
            winston.format((info) => {
              return info.level === 'warn' ? info : false;
            })(),
            fileFormat,
          ),
        }),
      );

      // Info logs - only info
      transports.push(
        new DailyRotateFile({
          ...logConfig,
          filename: 'logs/info/info-%DATE%.log',
          level: 'info',
          format: winston.format.combine(
            winston.format((info) => {
              return info.level === 'info' ? info : false;
            })(),
            fileFormat,
          ),
        }),
      );

      // Debug logs - only debug (if enabled)s
      if (process.env.LOG_LEVEL === 'debug' || isDevelopment) {
        transports.push(
          new DailyRotateFile({
            ...logConfig,
            filename: 'logs/debug/debug-%DATE%.log',
            level: 'debug',
            format: winston.format.combine(
              winston.format((info) => {
                return info.level === 'debug' ? info : false;
              })(),
              fileFormat,
            ),
          }),
        );
      }

      // Verbose logs - only verbose (if enabled)
      if (process.env.LOG_LEVEL === 'verbose') {
        transports.push(
          new DailyRotateFile({
            ...logConfig,
            filename: 'logs/verbose/verbose-%DATE%.log',
            level: 'verbose',
            format: winston.format.combine(
              winston.format((info) => {
                return info.level === 'verbose' ? info : false;
              })(),
              fileFormat,
            ),
          }),
        );
      }

      // Combined logs - all logs together (for full context when needed)
      transports.push(
        new DailyRotateFile({
          ...logConfig,
          filename: 'logs/combined/combined-%DATE%.log',
          level: process.env.LOG_LEVEL || 'info',
          format: fileFormat,
        }),
      );
    }

    return winston.createLogger({
      level: process.env.LOG_LEVEL || 'info',
      format: fileFormat,
      transports,
      exitOnError: false,
    });
  }

  /**
   * Set the context for this logger instance
   */
  setContext(context: string): void {
    this.context = context;
  }

  /**
   * Write a log message at the 'log' level
   */
  log(message: any, context?: string): void;
  log(message: any, ...optionalParams: any[]): void;
  log(message: any, ...optionalParams: any[]): void {
    const { context, ...meta } = this.extractContextAndMeta(optionalParams);
    this.logger.info(message, { context: context || this.context, ...meta });
  }

  /**
   * Write an error message
   */
  error(message: any, trace?: string, context?: string): void;
  error(message: any, ...optionalParams: any[]): void;
  error(message: any, ...optionalParams: any[]): void {
    const { context, trace, ...meta } =
      this.extractContextAndMeta(optionalParams);
    this.logger.error(message, {
      context: context || this.context,
      trace,
      ...meta,
    });
  }

  /**
   * Write a warning message
   */
  warn(message: any, context?: string): void;
  warn(message: any, ...optionalParams: any[]): void;
  warn(message: any, ...optionalParams: any[]): void {
    const { context, ...meta } = this.extractContextAndMeta(optionalParams);
    this.logger.warn(message, { context: context || this.context, ...meta });
  }

  /**
   * Write a debug message
   */
  debug(message: any, context?: string): void;
  debug(message: any, ...optionalParams: any[]): void;
  debug(message: any, ...optionalParams: any[]): void {
    const { context, ...meta } = this.extractContextAndMeta(optionalParams);
    this.logger.debug(message, { context: context || this.context, ...meta });
  }

  /**
   * Write a verbose message
   */
  verbose(message: any, context?: string): void;
  verbose(message: any, ...optionalParams: any[]): void;
  verbose(message: any, ...optionalParams: any[]): void {
    const { context, ...meta } = this.extractContextAndMeta(optionalParams);
    this.logger.verbose(message, { context: context || this.context, ...meta });
  }

  /**
   * Write a fatal message (mapped to error level with fatal metadata)
   */
  fatal(message: any, trace?: string, context?: string): void;
  fatal(message: any, ...optionalParams: any[]): void;
  fatal(message: any, ...optionalParams: any[]): void {
    const { context, trace, ...meta } =
      this.extractContextAndMeta(optionalParams);
    this.logger.error(message, {
      context: context || this.context,
      trace,
      fatal: true,
      ...meta,
    });
  }

  /**
   * Extract context and metadata from optional parameters
   */
  private extractContextAndMeta(optionalParams: any[]): {
    context?: string;
    trace?: string;
    [key: string]: any;
  } {
    if (!optionalParams || optionalParams.length === 0) {
      return {};
    }

    const result: any = {};

    // Check if last parameter is a string (context)
    const lastParam = optionalParams[optionalParams.length - 1];
    if (typeof lastParam === 'string') {
      result.context = lastParam;
      optionalParams = optionalParams.slice(0, -1);
    }

    // Check if there's a trace (second parameter when called as error)
    if (optionalParams.length > 0 && typeof optionalParams[0] === 'string') {
      result.trace = optionalParams[0];
      optionalParams = optionalParams.slice(1);
    }

    // Add remaining parameters as metadata
    optionalParams.forEach((param, index) => {
      if (typeof param === 'object' && param !== null) {
        Object.assign(result, param);
      } else {
        result[`param${index}`] = param;
      }
    });

    return result;
  }

  /**
   * Create a child logger with a specific context
   */
  createChildLogger(context: string): WinstonLoggerService {
    return new WinstonLoggerService(context);
  }

  /**
   * Get the underlying Winston logger instance
   */
  getWinstonLogger(): winston.Logger {
    return this.logger;
  }
}
