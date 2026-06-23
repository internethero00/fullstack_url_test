import type { JobStatus, UrlStatus } from './types';

export const JOB_STATUS_LABEL: Record<JobStatus, string> = {
  pending: 'Ожидает',
  in_progress: 'В работе',
  completed: 'Завершено',
  cancelled: 'Отменено',
  failed: 'Ошибка',
};

export const URL_STATUS_LABEL: Record<UrlStatus, string> = {
  pending: 'Ожидает',
  in_progress: 'В работе',
  success: 'Успех',
  error: 'Ошибка',
  cancelled: 'Отменено',
};

export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleString('ru-RU');

export const formatDuration = (ms?: number): string =>
  ms === undefined ? '—' : `${(ms / 1000).toFixed(1)} с`;
