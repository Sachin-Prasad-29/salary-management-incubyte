import { ServiceUnavailableException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { HealthController } from './health.controller';

function controllerWith(query: jest.Mock): HealthController {
  return new HealthController({ query } as unknown as DataSource);
}

describe('HealthController', () => {
  it('reports the database as up when it answers', async () => {
    const controller = controllerWith(jest.fn().mockResolvedValue([]));

    await expect(controller.check()).resolves.toEqual({
      status: 'ok',
      database: 'up',
    });
  });

  it('responds 503 with the database marked down when it is unreachable', async () => {
    const controller = controllerWith(
      jest.fn().mockRejectedValue(new Error('connect ECONNREFUSED')),
    );

    const error: unknown = await controller.check().catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ServiceUnavailableException);
    expect((error as ServiceUnavailableException).getResponse()).toEqual({
      status: 'error',
      database: 'down',
    });
  });
});
