// Mirrors the backend response shapes (server-side/src/jobs/jobs.types.ts).

export type JobStatus =
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'failed';

export type UrlStatus =
  | 'pending'
  | 'in_progress'
  | 'success'
  | 'error'
  | 'cancelled';

export type UrlCheck = {
  url: string;
  status: UrlStatus;
  httpStatus?: number;
  error?: string;
  startedAt?: string;
  finishedAt?: string;
  durationMs?: number;
};

export type Job = {
  id: string;
  createdAt: string;
  status: JobStatus;
  urls: UrlCheck[];
};

export type JobSummary = {
  id: string;
  createdAt: string;
  status: JobStatus;
  total: number;
  success: number;
  error: number;
};

export const FINAL_JOB_STATUSES: JobStatus[] = [
  'completed',
  'cancelled',
  'failed',
];

export const isFinalStatus = (status: JobStatus): boolean =>
  FINAL_JOB_STATUSES.includes(status);
