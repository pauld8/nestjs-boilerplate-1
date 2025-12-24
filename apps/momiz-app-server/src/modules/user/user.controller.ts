import { MessagingService } from '@app/messaging';

import { UserService } from './user.service';

import { Controller, Get } from '@nestjs/common';

@Controller('user')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly messagingService: MessagingService,
  ) {}

  @Get()
  async search() {
    return 'hello user';
  }
}
