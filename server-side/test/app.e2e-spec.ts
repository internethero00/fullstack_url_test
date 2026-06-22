import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import type { Job, JobSummary } from './../src/jobs/jobs.types';

type CreateJobResponse = { jobId: string };

describe('JobsController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /api/jobs creates a job and returns a jobId', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/jobs')
      .send({ urls: ['https://example.com'] })
      .expect(201);

    const body = res.body as CreateJobResponse;
    expect(body).toHaveProperty('jobId');
    expect(typeof body.jobId).toBe('string');
  });

  it('POST /api/jobs rejects an invalid payload', () => {
    return request(app.getHttpServer())
      .post('/api/jobs')
      .send({ urls: ['not-a-url'] })
      .expect(400);
  });

  it('GET /api/jobs lists created jobs', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/jobs')
      .send({ urls: ['https://example.com'] })
      .expect(201);
    const { jobId } = created.body as CreateJobResponse;

    const list = await request(app.getHttpServer())
      .get('/api/jobs')
      .expect(200);
    const summaries = list.body as JobSummary[];

    expect(Array.isArray(summaries)).toBe(true);
    expect(summaries.some((j) => j.id === jobId)).toBe(true);
  });

  it('GET /api/jobs/:id returns 404 for unknown id', () => {
    return request(app.getHttpServer())
      .get('/api/jobs/does-not-exist')
      .expect(404);
  });

  it('DELETE /api/jobs/:id cancels a job', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/jobs')
      .send({ urls: ['https://example.com', 'https://example.org'] })
      .expect(201);
    const { jobId } = created.body as CreateJobResponse;

    const res = await request(app.getHttpServer())
      .delete(`/api/jobs/${jobId}`)
      .expect(200);
    const job = res.body as Job;

    expect(job.status).toBe('cancelled');
  });
});
