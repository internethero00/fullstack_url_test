import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import { fetchJobDetail } from '../store/jobsSlice';
import { isFinalStatus } from '../types';


export function useActiveJobPolling(intervalMs = 1500): void {
  const dispatch = useAppDispatch();
  const activeJobId = useAppSelector((s) => s.jobs.activeJobId);
  const status = useAppSelector((s) => s.jobs.activeJob?.status);

  useEffect(() => {
    if (!activeJobId) return;

    // Fetch immediately, then poll.
    void dispatch(fetchJobDetail(activeJobId));

    // Already finished — no need to start an interval.
    if (status && isFinalStatus(status)) return;

    const timer = setInterval(() => {
      void dispatch(fetchJobDetail(activeJobId));
    }, intervalMs);

    return () => clearInterval(timer);
  }, [activeJobId, status, intervalMs, dispatch]);
}
