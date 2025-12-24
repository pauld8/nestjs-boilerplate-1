// libs/common/src/events/base.event.ts
export abstract class BaseEvent {
  public readonly occurredOn: Date;
  public readonly eventId: string;
  public readonly eventVersion: string;

  constructor(version: string = '1.0') {
    this.occurredOn = new Date();
    this.eventId = this.generateEventId();
    this.eventVersion = version;
  }

  private generateEventId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  abstract getEventName(): string;
  abstract getAggregateName(): string;
  abstract getAggregateId(): string;
}
