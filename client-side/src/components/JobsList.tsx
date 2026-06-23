import { useAppDispatch, useAppSelector } from '../store';
import { fetchJobs, setActiveJob } from '../store/jobsSlice';
import { JOB_STATUS_LABEL, formatDate } from '../format';

export function JobsList() {
  const dispatch = useAppDispatch();
  const list = useAppSelector((s) => s.jobs.list);
  const listLoading = useAppSelector((s) => s.jobs.listLoading);
  const listError = useAppSelector((s) => s.jobs.listError);
  const activeJobId = useAppSelector((s) => s.jobs.activeJobId);

  return (
    <div className="card">
      <div className="card-head">
        <h2>Задания</h2>
        <button
          type="button"
          className="ghost"
          onClick={() => void dispatch(fetchJobs())}
          disabled={listLoading}
        >
          Обновить
        </button>
      </div>

      {listError && <p className="error">{listError}</p>}
      {list.length === 0 && !listLoading && (
        <p className="hint">Заданий пока нет.</p>
      )}

      <ul className="jobs">
        {list.map((job) => (
          <li
            key={job.id}
            className={job.id === activeJobId ? 'job active' : 'job'}
            onClick={() => dispatch(setActiveJob(job.id))}
          >
            <div className="job-row">
              <span className={`badge status-${job.status}`}>
                {JOB_STATUS_LABEL[job.status]}
              </span>
              <span className="job-date">{formatDate(job.createdAt)}</span>
            </div>
            <div className="job-row job-stats">
              <span>Всего: {job.total}</span>
              <span className="ok">✓ {job.success}</span>
              <span className="bad">✕ {job.error}</span>
            </div>
            <code className="job-id">{job.id}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}
