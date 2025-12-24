// libs/messaging/src/messaging.service.ts
import { BaseEvent, WinstonLoggerService } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

/**
 * Abstraction over event bus implementation.
 * Currently uses EventEmitter2 for in-process events.
 * Can be extended to RabbitMQ/Kafka for microservices.
 */
@Injectable()
export class MessagingService {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    private readonly logger: WinstonLoggerService,
  ) {
    this.logger.setContext(MessagingService.name);
  }

  /**
   * Emit an event to all registered listeners
   * @param eventOrName - Event instance (recommended) or event name string
   * @param payload - Event payload (only needed if first param is event name)
   */
  async emit(
    eventOrName: BaseEvent | string,
    payload?: BaseEvent,
  ): Promise<void> {
    // Determine event name and payload based on arguments
    const event = typeof eventOrName === 'string' ? payload! : eventOrName;
    const eventName =
      typeof eventOrName === 'string'
        ? eventOrName
        : eventOrName.getEventName();

    this.logger.debug(`Emitting event: ${eventName}`, {
      eventId: event.eventId,
      eventVersion: event.eventVersion,
      aggregateName: event.getAggregateName(),
      aggregateId: event.getAggregateId(),
    });

    try {
      // Emit event using EventEmitter2
      this.eventEmitter.emit(eventName, event);

      this.logger.log(`Event emitted successfully: ${eventName}`, {
        eventId: event.eventId,
      });
    } catch (error) {
      this.logger.error(`Failed to emit event: ${eventName}`, error.stack, {
        eventId: event.eventId,
        payload: event,
      });

      // Don't throw - we don't want to fail the main operation
      // if event emission fails (fire and forget)
      // In production, you might want to store failed events for retry
    }
  }

  /**
   * Emit multiple events in sequence
   * Useful when multiple domain events occur in one transaction
   * @param events - Array of BaseEvent instances or [eventName, payload] tuples
   */
  async emitBatch(
    events: Array<BaseEvent | [string, BaseEvent]>,
  ): Promise<void> {
    this.logger.debug(`Emitting batch of ${events.length} events`);

    for (const event of events) {
      if (Array.isArray(event)) {
        await this.emit(event[0], event[1]);
      } else {
        await this.emit(event);
      }
    }

    this.logger.log(`Batch of ${events.length} events emitted`);
  }

  /**
   * Subscribe to an event (rarely used - prefer @OnEvent decorator)
   * @param eventName - Event name to subscribe to
   * @param handler - Handler function
   */
  subscribe(eventName: string, handler: (payload: any) => void): void {
    this.logger.debug(`Subscribing to event: ${eventName}`);
    this.eventEmitter.on(eventName, handler);
  }

  /**
   * Unsubscribe from an event
   * @param eventName - Event name
   * @param handler - Handler function to remove
   */
  unsubscribe(eventName: string, handler: (payload: any) => void): void {
    this.logger.debug(`Unsubscribing from event: ${eventName}`);
    this.eventEmitter.off(eventName, handler);
  }

  /**
   * Get listener count for an event (useful for debugging)
   * @param eventName - Event name
   */
  getListenerCount(eventName: string): number {
    return this.eventEmitter.listenerCount(eventName);
  }
}
