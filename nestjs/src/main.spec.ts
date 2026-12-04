import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import { fromPartial } from '@total-typescript/shoehorn';

vi.mock('./app.module', () => ({ AppModule: class {} }));
vi.mock('./setup', () => ({ setupApp: vi.fn() }));

it('exits with a failure status when the HTTP port is already in use', async () => {
  const error = Object.assign(new Error('listen EADDRINUSE'), { code: 'EADDRINUSE' });
  vi.spyOn(NestFactory, 'create').mockResolvedValue(fromPartial({ listen: vi.fn().mockRejectedValue(error) }));
  vi.spyOn(SwaggerModule, 'createDocument').mockReturnValue(fromPartial({ paths: {} }));
  vi.spyOn(SwaggerModule, 'setup').mockImplementation(() => undefined);
  const log = vi.spyOn(Logger, 'error').mockImplementation(() => undefined);
  const exit = vi.spyOn(process, 'exit').mockImplementation(vi.fn<typeof process.exit>());

  try {
    await import('./main.js');
    await vi.waitFor(() => expect(exit).toHaveBeenCalledExactlyOnceWith(1));
    expect(log).toHaveBeenCalledWith(error, 'Bootstrap');
  } finally {
    vi.restoreAllMocks();
  }
});
