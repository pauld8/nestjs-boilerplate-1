import { BaseEvent } from '../base.event';
import { Events } from '../events.constants';

export class UserSignedUpEvent extends BaseEvent {
  getEventName(): string {
    return Events.USER_SIGNED_UP;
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
    public readonly phoneNumber?: string,
  ) {
    super('1.0');
  }
}
