// libs/messaging/src/messaging.module.ts
import { EventHandlerRegistry } from './event-handler.registry';
import { MessagingService } from './messaging.service';

import { Global, Module } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';

@Global()
@Module({
  imports: [
    EventEmitterModule.forRoot({
      wildcard: true,
      delimiter: '.',
      maxListeners: 20,
      verboseMemoryLeak: true,
    }),
    DiscoveryModule, // ⭐ Required for auto-discovery
  ],
  providers: [
    MessagingService,
    EventHandlerRegistry, // ⭐ Auto-registers all handlers
  ],
  exports: [MessagingService],
})
export class MessagingModule {}
