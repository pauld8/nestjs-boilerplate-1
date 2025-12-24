import { UserLoggedInEvent, UserSignedUpEvent } from '@app/common';
import { MessagingService } from '@app/messaging';

import { AppService } from './app.service';

import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly messagingService: MessagingService,
  ) {}

  @Get()
  getHello(): string {
    // Event automatically knows its event name!
    this.messagingService.emit(
      new UserLoggedInEvent('123', 'user@example.com', '+1234567890'),
    );
    return this.appService.getHello();
  }
}
