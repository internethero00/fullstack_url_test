import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { FINAL_JOB_STATUSES, Job, JobSummary, UrlCheck } from './jobs.types';

const MAX_CONCURRENCY = 5;
const MAX_DELAY_MS = 10_000;
/** Per-request timeout for the HEAD probe (excludes the artificial delay). */
const REQUEST_TIMEOUT_MS = 15_000;

@Injectable()
export class JobsService {
  private readonly logger = new Logger(JobsService.name);
  private readonly jobs = new Map<string, Job>();
  private readonly controllers = new Map<string, AbortController>();

  create(urls: string[]): string {
    const id = randomUUID();
    const job: Job = {
      id,
      createdAt: new Date(),
      status: 'pending',
      urls: urls.map((url) => ({ url, status: 'pending' })),
    };
    this.jobs.set(id, job);

    const controller = new AbortController();
    this.controllers.set(id, controller);

    // Fire-and-forget: processing runs in the background.
    void this.process(job, controller.signal);

    return id;
  }

  findAll(): JobSummary[] {
    return [...this.jobs.values()]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((job) => this.toSummary(job));
  }

  findOne(id: string): Job {
    const job = this.jobs.get(id);
    if (!job) {
      throw new NotFoundException(`Job ${id} not found`);
    }
    return job;
  }

  cancel(id: string): Job {
    const job = this.findOne(id);
    if (FINAL_JOB_STATUSES.has(job.status)) {
      return job;
    }

    job.status = 'cancelled';
    this.controllers.get(id)?.abort();

    // Not-started (and in-flight) URLs are marked cancelled; the worker pool
    // observes the aborted signal and stops picking up new work.
    for (const url of job.urls) {
      if (url.status === 'pending' || url.status === 'in_progress') {
        url.status = 'cancelled';
        url.finishedAt ??= new Date();
        if (url.startedAt && url.durationMs === undefined) {
          url.durationMs = url.finishedAt.getTime() - url.startedAt.getTime();
        }
      }
    }

    return job;
  }

  private toSummary(job: Job): JobSummary {
    let success = 0;
    let error = 0;
    for (const url of job.urls) {
      if (url.status === 'success') success++;
      else if (url.status === 'error') error++;
    }
    return {
      id: job.id,
      createdAt: job.createdAt,
      status: job.status,
      total: job.urls.length,
      success,
      error,
    };
  }

  private async process(job: Job, signal: AbortSignal): Promise<void> {
    if (signal.aborted) return;
    job.status = 'in_progress';

    let next = 0;
    const worker = async (): Promise<void> => {
      while (!signal.aborted) {
        const index = next++;
        if (index >= job.urls.length) return;
        await this.checkUrl(job.urls[index], signal);
      }
    };

    try {
      const workerCount = Math.min(MAX_CONCURRENCY, job.urls.length);
      await Promise.all(Array.from({ length: workerCount }, () => worker()));

      // cancel() already set the final status when aborted.
      if (!signal.aborted) {
        job.status = 'completed';
      }
    } catch (err) {
      this.logger.error(`Job ${job.id} failed`, err as Error);
      if (!signal.aborted) {
        job.status = 'failed';
      }
    } finally {
      this.controllers.delete(job.id);
    }
  }

  private async checkUrl(check: UrlCheck, signal: AbortSignal): Promise<void> {
    if (signal.aborted) {
      check.status = 'cancelled';
      return;
    }

    check.status = 'in_progress';
    check.startedAt = new Date();

    try {
      const response = await fetch(check.url, {
        method: 'HEAD',
        redirect: 'follow',
        signal: AbortSignal.any([
          signal,
          AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        ]),
      });

      // Artificial delay before persisting the result (0–10s), interruptible.
      await this.delay(Math.floor(Math.random() * MAX_DELAY_MS), signal);

      check.httpStatus = response.status;
      if (response.ok) {
        check.status = 'success';
      } else {
        check.status = 'error';
        check.error = `HTTP ${response.status} ${response.statusText}`.trim();
      }
    } catch (err) {
      if (signal.aborted) {
        check.status = 'cancelled';
      } else {
        check.status = 'error';
        check.error = err instanceof Error ? err.message : String(err);
      }
    } finally {
      check.finishedAt = new Date();
      if (check.startedAt) {
        check.durationMs =
          check.finishedAt.getTime() - check.startedAt.getTime();
      }
    }
  }

  private delay(ms: number, signal: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
      if (signal.aborted) {
        reject(new DOMException('Aborted', 'AbortError'));
        return;
      }
      const timer = setTimeout(() => {
        signal.removeEventListener('abort', onAbort);
        resolve();
      }, ms);
      const onAbort = () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      };
      signal.addEventListener('abort', onAbort, { once: true });
    });
  }
}
