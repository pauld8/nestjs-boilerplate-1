import { config } from '@app/config';

import { CommonService } from './common.service';
import { BugsnagService, JwtHelper } from './helpers';

import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: config().jwtSecret,
        signOptions: {
          expiresIn: config().jwtExpirationTime,
        },
      }),
    }),
  ],
  providers: [CommonService, JwtHelper, BugsnagService],
  exports: [CommonService, JwtHelper, BugsnagService],
})
export class CommonModule {}
