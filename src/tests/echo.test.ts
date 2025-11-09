import { describe, it, expect } from 'vitest';

import { EchoRequestSchema, EchoResponseSchema } from '../models/echo';

describe('Echo Schemas', () => {
  describe('EchoRequestSchema', () => {
    it('should validate a valid request', () => {
      const result = EchoRequestSchema.safeParse({
        message: 'Hello, World!',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.message).toBe('Hello, World!');
      }
    });

    it('should reject an empty message', () => {
      const result = EchoRequestSchema.safeParse({ message: '' });
      expect(result.success).toBe(false);
    });

    it('should reject a missing message', () => {
      const result = EchoRequestSchema.safeParse({});
      expect(result.success).toBe(false);
    });

    it('should reject a non-string message', () => {
      const result = EchoRequestSchema.safeParse({ message: 123 });
      expect(result.success).toBe(false);
    });
  });

  describe('EchoResponseSchema', () => {
    it('should validate a valid response', () => {
      const result = EchoResponseSchema.safeParse({
        message: 'Echo response',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.message).toBe('Echo response');
      }
    });

    it('should reject a missing message', () => {
      const result = EchoResponseSchema.safeParse({});
      expect(result.success).toBe(false);
    });
  });
});
