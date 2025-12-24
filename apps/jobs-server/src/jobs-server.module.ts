import { Module } from '@nestjs/common';
import { JobsServerController } from './jobs-server.controller';
import { JobsServerService } from './jobs-server.service';

@Module({
  imports: [],
  controllers: [JobsServerController],
  providers: [JobsServerService],
})
export class JobsServerModule {}
