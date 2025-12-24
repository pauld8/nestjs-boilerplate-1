import { SetMetadata } from '@nestjs/common';

export const EVENT_HANDLER_METADATA = 'EVENT_HANDLER_METADATA';

export interface EventHandlerMetadata {
  eventName: string;
  async?: boolean;
}

/**
 * Universal event handler decorator that works with any messaging system
 * @param eventName - Name of the event to handle
 */
export function EventHandler(eventName: string) {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    // Store metadata about this event handler
    SetMetadata(EVENT_HANDLER_METADATA, {
      eventName,
      async: true,
    })(target, propertyKey, descriptor);

    return descriptor;
  };
}
