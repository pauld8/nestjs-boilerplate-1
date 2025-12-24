import { Test, TestingModule } from '@nestjs/testing';
import { JobsServerController } from './jobs-server.controller';
import { JobsServerService } from './jobs-server.service';

describe('JobsServerController', () => {
  let jobsServerController: JobsServerController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [JobsServerController],
      providers: [JobsServerService],
    }).compile();

    jobsServerController = app.get<JobsServerController>(JobsServerController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(jobsServerController.getHello()).toBe('Hello World!');
    });
  });
});
