import { Controller, Get } from '@nestjs/common';
import { JobsServerService } from './jobs-server.service';

@Controller()
export class JobsServerController {
  constructor(private readonly jobsServerService: JobsServerService) {}

  @Get()
  getHello(): string {
    return this.jobsServerService.getHello();
  }
}
