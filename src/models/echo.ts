import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';

extendZodWithOpenApi(z);

export const EchoRequestSchema = z
  .object({
    message: z.string().min(1).openapi({
      description: 'Message to echo back',
      example: 'Hello, World!',
    }),
  })
  .openapi('EchoRequest');

export const EchoResponseSchema = z
  .object({
    message: z.string().openapi({
      description: 'Echoed message',
      example: 'Hello, World!',
    }),
  })
  .openapi('EchoResponse');

export type EchoRequest = z.infer<typeof EchoRequestSchema>;
export type EchoResponse = z.infer<typeof EchoResponseSchema>;
