import { BusinessLogicException, NotFoundException } from '@app/common';

import { Public } from './decorators/public.decorator';

import { AuthService } from './auth.service';

import { Controller, Get } from '@nestjs/common';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get()
  @Public()
  async search() {
    throw new BusinessLogicException('Insufficient balance', {
      metadata: { userId: '123' },
      reportToBugsnag: true,
    });
    return ['asfsad'];
  }
}
