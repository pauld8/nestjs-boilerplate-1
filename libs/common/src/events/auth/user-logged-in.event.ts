import { BaseEvent } from '../base.event';
import { Events } from '../events.constants';

export class UserLoggedInEvent extends BaseEvent {
  getEventName(): string {
    return Events.USER_LOGGED_IN;
  }

  getAggregateName(): string {
    return 'User';
  }

  getAggregateId(): string {
    return this.userId;
  }

  constructor(
    public readonly userId: string,
    public readonly email: string,
    public readonly ipAddress?: string,
    public readonly userAgent?: string,
  ) {
    super('1.0');
  }
}
