import { Injectable } from '@nestjs/common';

@Injectable()
export class JobsServerService {
  getHello(): string {
    return 'Hello World!';
  }
}
