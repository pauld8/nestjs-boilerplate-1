import { AllExceptionsFilter, CommonModule, LoggerModule } from '@app/common';
import { ConfigModule } from '@app/config';
import { MessagingModule } from '@app/messaging';

import { AuthModule } from './modules/auth/auth.module';
import { OnBookingCreatedListener } from './modules/notifications/test.service';
import { UserModule } from './modules/user/user.module';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';

@Module({
  imports: [
    LoggerModule.forRoot({
      context: 'PostPartumServer',
      isGlobal: true,
    }),
    ConfigModule.forRoot('momiz-app-server'),
    MessagingModule,
    CommonModule,
    AuthModule,
    UserModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    OnBookingCreatedListener,
  ],
})
export class AppModule {}
