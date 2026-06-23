import type { Job, JobSummary } from '../types';

const BASE_URL = '/api/jobs';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });

  if (!response.ok) {
    let message = `Ошибка ${response.status}`;
    try {
      const body = (await response.json()) as { message?: string | string[] };
      if (body.message) {
        message = Array.isArray(body.message)
          ? body.message.join(', ')
          : body.message;
      }
    } catch {
      // response had no JSON body — keep the generic message
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export const jobsApi = {
  list(): Promise<JobSummary[]> {
    return request<JobSummary[]>(BASE_URL);
  },

  detail(id: string): Promise<Job> {
    return request<Job>(`${BASE_URL}/${id}`);
  },

  create(urls: string[]): Promise<{ jobId: string }> {
    return request<{ jobId: string }>(BASE_URL, {
      method: 'POST',
      body: JSON.stringify({ urls }),
    });
  },

  cancel(id: string): Promise<Job> {
    return request<Job>(`${BASE_URL}/${id}`, { method: 'DELETE' });
  },
};
