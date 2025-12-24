// libs/messaging/src/event-handler.registry.ts
import {
  EVENT_HANDLER_METADATA,
  EventHandlerMetadata,
} from './event-handler.decorator';

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { DiscoveryService, MetadataScanner, Reflector } from '@nestjs/core';
import { InstanceWrapper } from '@nestjs/core/injector/instance-wrapper';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class EventHandlerRegistry implements OnModuleInit {
  private readonly logger = new Logger('EventHandlerRegistry');

  constructor(
    private readonly discoveryService: DiscoveryService,
    private readonly metadataScanner: MetadataScanner,
    private readonly reflector: Reflector,
    private readonly eventEmitter: EventEmitter2, // For monolith
    // Future: Inject RabbitMQ/Kafka client
    // private readonly rabbitMQ?: AmqpConnection,
  ) {}

  onModuleInit() {
    this.registerEventHandlers();
  }

  private registerEventHandlers() {
    const providers = this.discoveryService.getProviders();

    providers.forEach((wrapper: InstanceWrapper) => {
      const { instance } = wrapper;
      if (!instance || typeof instance === 'string') {
        return;
      }

      // Scan all methods of the provider
      const methodNames = this.metadataScanner.getAllMethodNames(
        Object.getPrototypeOf(instance),
      );

      methodNames.forEach((methodName: string) => {
        const methodRef = instance[methodName];
        const metadata = this.reflector.get<EventHandlerMetadata>(
          EVENT_HANDLER_METADATA,
          methodRef,
        );

        if (metadata) {
          this.registerHandler(instance, methodName, metadata);
        }
      });
    });
  }

  private registerHandler(
    instance: any,
    methodName: string,
    metadata: EventHandlerMetadata,
  ) {
    const { eventName } = metadata;

    this.logger.log(
      `Registering event handler: ${instance.constructor.name}.${methodName} for event '${eventName}'`,
    );

    // For monolith: Use EventEmitter2
    this.eventEmitter.on(eventName, async (event: any) => {
      try {
        await instance[methodName](event);
      } catch (error) {
        this.logger.error(
          `Error handling event '${eventName}' in ${instance.constructor.name}.${methodName}`,
          error.stack,
        );
      }
    });

    // For microservices (future - commented out):
    // this.rabbitMQ.subscribe(eventName, async (event: any) => {
    //   try {
    //     await instance[methodName](event);
    //   } catch (error) {
    //     this.logger.error(
    //       `Error handling event '${eventName}' in ${instance.constructor.name}.${methodName}`,
    //       error.stack,
    //     );
    //     // Optionally: Send to dead letter queue
    //   }
    // });
  }
}
