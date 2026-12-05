import { describe, expect, it, vi } from 'vitest';
import worker from '../backend/api-worker';

const execution = {
  waitUntil: vi.fn(),
  passThroughOnException: vi.fn(),
};

describe('API Worker security response headers', () => {
  it('adds framing and MIME protections to not-found API responses', async () => {
    const response = await worker.fetch(
      new Request('https://opencourts.us/api/not-a-route'),
      {} as never,
      execution,
    );

    expect(response.status).toBe(404);
    expect(response.headers.get('X-Frame-Options')).toBe('DENY');
    expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(response.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(response.headers.get('Access-Control-Allow-Origin')).toBeNull();
  });

  it('adds framing protection to non-API responses without setting HSTS', async () => {
    const response = await worker.fetch(
      new Request('https://opencourts.us/not-an-api'),
      {} as never,
      execution,
    );

    expect(response.status).toBe(404);
    expect(response.headers.get('X-Frame-Options')).toBe('DENY');
    expect(response.headers.get('Strict-Transport-Security')).toBeNull();
  });
});
