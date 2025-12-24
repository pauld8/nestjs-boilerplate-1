import { config, configValidationSchema } from './config';

import { join } from 'path';

import { Global, Module } from '@nestjs/common';
import {
  ConfigModule as NestConfigModule,
  ConfigModuleOptions,
} from '@nestjs/config';

type AppName = 'momiz-app-server' | 'jobs-server';

@Global()
@Module({})
export class ConfigModule {
  static forRoot(appName: AppName, options?: ConfigModuleOptions) {
    const ENV = process.env.NODE_ENV;

    return NestConfigModule.forRoot({
      isGlobal: true,
      validationSchema: configValidationSchema,
      envFilePath: join(process.cwd(), `apps/${appName}/.env.${ENV}`),
      load: [config],
      ...options,
    });
  }
}
