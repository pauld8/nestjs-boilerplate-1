import { Injectable, Logger } from '@nestjs/common';
import { EventHandler } from '@app/messaging';
import { Events } from '@app/common';
import { CurrentUser } from '@app/auth/decorators/current-user.decorator';
import { User } from '@prisma/client';

@Injectable()
export class OnBookingCreatedListener {
  private readonly logger = new Logger(OnBookingCreatedListener.name);

  @EventHandler(Events.USER_LOGGED_IN)
  async handle(@CurrentUser() user: User) {
    this.logger.log(`Handling booking.created: ${event}`, event);
  }
}
