import { describe, expect, it } from 'vitest';
import { ApiError } from '../../src/api/client.js';

describe('Phase 01 frontend client', () => {
  it('constructs ApiError with status, code, message, and details', () => {
    const err = new ApiError(422, 'VALIDATION_FAILED', 'Invalid input', [
      { field: 'email', message: 'Required' },
    ]);
    expect(err.status).toBe(422);
    expect(err.code).toBe('VALIDATION_FAILED');
    expect(err.details).toHaveLength(1);
  });
});
