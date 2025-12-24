import { BaseEvent } from '../base.event';
import { Events } from '../events.constants';

export class UserLoggedOutEvent extends BaseEvent {
  getEventName(): string {
    return Events.USER_LOGGED_OUT;
  }

  getAggregateName(): string {
    return 'User';
  }

  getAggregateId(): string {
    return this.userId;
  }

  constructor(
    public readonly userId: string,
    public readonly sessionId?: string,
  ) {
    super('1.0');
  }
}
