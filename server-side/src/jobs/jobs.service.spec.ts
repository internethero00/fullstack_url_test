import { NotFoundException } from '@nestjs/common';
import { JobsService } from './jobs.service';

describe('JobsService', () => {
  let service: JobsService;

  beforeEach(() => {
    service = new JobsService();
    // Deterministic fast checks: skip the random 0–10s delay.
    jest.spyOn(Math, 'random').mockReturnValue(0);
    global.fetch = jest.fn().mockResolvedValue({
      status: 200,
      statusText: 'OK',
      ok: true,
    }) as unknown as typeof fetch;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('creates a job in pending/in_progress state and returns an id', () => {
    const id = service.create(['https://example.com']);
    expect(typeof id).toBe('string');

    const job = service.findOne(id);
    expect(job.urls).toHaveLength(1);
    expect(['pending', 'in_progress']).toContain(job.status);
  });

  it('completes a job and records per-url results', async () => {
    const id = service.create(['https://a.test', 'https://b.test']);

    await waitFor(() => service.findOne(id).status === 'completed');

    const job = service.findOne(id);
    expect(job.status).toBe('completed');
    for (const url of job.urls) {
      expect(url.status).toBe('success');
      expect(url.httpStatus).toBe(200);
      expect(url.durationMs).toBeGreaterThanOrEqual(0);
    }

    const [summary] = service.findAll();
    expect(summary.id).toBe(id);
    expect(summary.success).toBe(2);
    expect(summary.error).toBe(0);
  });

  it('marks failed requests as error with a message', async () => {
    global.fetch = jest
      .fn()
      .mockRejectedValue(new Error('getaddrinfo ENOTFOUND')) as unknown as typeof fetch;

    const id = service.create(['https://nope.invalid']);
    await waitFor(() => service.findOne(id).status === 'completed');

    const [url] = service.findOne(id).urls;
    expect(url.status).toBe('error');
    expect(url.error).toContain('ENOTFOUND');
  });

  it('cancels a job and marks unfinished urls cancelled', () => {
    const id = service.create(['https://a.test', 'https://b.test']);
    const job = service.cancel(id);

    expect(job.status).toBe('cancelled');
    expect(
      job.urls.every(
        (u) => u.status === 'cancelled' || u.status === 'success',
      ),
    ).toBe(true);
  });

  it('throws NotFoundException for an unknown id', () => {
    expect(() => service.findOne('missing')).toThrow(NotFoundException);
  });
});

async function waitFor(
  predicate: () => boolean,
  timeoutMs = 2000,
): Promise<void> {
  const start = Date.now();
  while (!predicate()) {
    if (Date.now() - start > timeoutMs) {
      throw new Error('waitFor: condition not met within timeout');
    }
    await new Promise((r) => setTimeout(r, 10));
  }
}
