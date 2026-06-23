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
  startedAt?: Date;
  finishedAt?: Date;
  durationMs?: number;
};

export type Job = {
  id: string;
  createdAt: Date;
  status: JobStatus;
  urls: UrlCheck[];
};

/** Short representation used in the jobs list. */
export type JobSummary = {
  id: string;
  createdAt: Date;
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
