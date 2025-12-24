import { config } from '@app/config';

import { WinstonLoggerService } from '../logger';

import Bugsnag from '@bugsnag/js';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class BugsnagService {
  private readonly logger = new WinstonLoggerService('BugsnagService');
  private bugsnagClient: typeof Bugsnag | null = null;

  initializeBugsnag() {
    const apiKey = config().bugsnagApiKey;

    if (!apiKey) {
      this.logger.warn(
        'BUGSNAG_API_KEY not found in environment variables. Bugsnag will not be initialized.',
      );
      return;
    }

    try {
      Bugsnag.start({
        apiKey,
        releaseStage: process.env.NODE_ENV || 'development',
        enabledReleaseStages: ['production', 'staging', 'development'],
        appVersion: process.env.APP_VERSION || '1.0.0',
        collectUserIp: true,
        autoTrackSessions: true,
        autoDetectErrors: true,
        projectRoot: process.cwd(),
        onError: (event) => {
          event.addMetadata('environment', {
            nodeEnv: process.env.NODE_ENV,
            timestamp: new Date().toISOString(),
            appVersion: process.env.APP_VERSION,
          });

          event.addMetadata('server', {
            platform: process.platform,
            nodeVersion: process.version,
            architecture: process.arch,
            pid: process.pid,
          });

          return true;
        },
      });

      this.bugsnagClient = Bugsnag;
      this.logger.log(
        'Bugsnag initialized successfully with source map support',
      );
    } catch (error) {
      this.logger.error('Failed to initialize Bugsnag', error);
    }
  }

  /**
   * Log an error to Bugsnag
   */
  notify(
    error: Error,
    isHandled?: boolean,
    severity?: 'error' | 'warning' | 'info',
    metaData?: Record<string, any>,
    user?: { id?: string; name?: string; email?: string },
  ) {
    if (!this.bugsnagClient) {
      this.logger.warn(
        'Bugsnag not initialized. Error will only be logged locally:',
        error.message,
      );
      return;
    }

    try {
      this.bugsnagClient.notify(error, (event) => {
        if (metaData) {
          event.addMetadata('custom', metaData);
        }
        if (user) {
          event.setUser(user.id, user.email, user.name);
        }

        event.unhandled = !isHandled;
        event.severity = severity || 'error';
      });
    } catch (bugsnagError) {
      this.logger.error('Failed to send error to Bugsnag', bugsnagError);
    }
  }

  /**
   * Log an error message to Bugsnag
   */
  notifyErrorMessage(
    message: string,
    isHandled?: boolean,
    severity: 'error' | 'warning' | 'info' = 'error',
    metaData?: Record<string, any>,
    user?: { id?: string; name?: string; email?: string },
  ) {
    const error = new Error(message);
    error.name = `${severity.toUpperCase()}: ${message}`;

    this.notify(error, isHandled, severity, metaData, user);
  }

  /**
   * Add breadcrumb for debugging context
   */
  leaveBreadcrumb(
    message: string,
    metaData?: Record<string, any>,
    type?:
      | 'navigation'
      | 'request'
      | 'process'
      | 'log'
      | 'user'
      | 'state'
      | 'error'
      | 'manual',
  ) {
    if (!this.bugsnagClient) {
      return;
    }

    try {
      this.bugsnagClient.leaveBreadcrumb(message, metaData, type);
    } catch (error) {
      this.logger.error('Failed to leave breadcrumb', error);
    }
  }

  /**
   * Set user context for future error reports
   */
  setUser(id?: string, email?: string, name?: string) {
    if (!this.bugsnagClient) {
      return;
    }

    try {
      this.bugsnagClient.setUser(id, email, name);
    } catch (error) {
      this.logger.error('Failed to set user context', error);
    }
  }

  /**
   * Add custom metadata that will be attached to future error reports
   */
  addMetadata(section: string, data: Record<string, any>) {
    if (!this.bugsnagClient) {
      return;
    }

    try {
      this.bugsnagClient.addMetadata(section, data);
    } catch (error) {
      this.logger.error('Failed to add metadata', error);
    }
  }

  /**
   * Clear all metadata
   */
  clearMetadata(section?: string, key?: string) {
    if (!this.bugsnagClient) {
      return;
    }

    try {
      if (section && key) {
        this.bugsnagClient.clearMetadata(section, key);
      } else if (section) {
        this.bugsnagClient.clearMetadata(section);
      } else {
        // Clear all metadata by clearing each section individually
        this.logger.warn(
          'Clearing all metadata sections is not directly supported. Please specify a section.',
        );
      }
    } catch (error) {
      this.logger.error('Failed to clear metadata', error);
    }
  }

  /**
   * Check if Bugsnag is properly initialized
   */
  isInitialized(): boolean {
    return this.bugsnagClient !== null;
  }
}
