import { useAppDispatch, useAppSelector } from '../store';
import { cancelJob } from '../store/jobsSlice';
import {
  JOB_STATUS_LABEL,
  URL_STATUS_LABEL,
  formatDuration,
} from '../format';
import { isFinalStatus } from '../types';

export function JobDetail() {
  const dispatch = useAppDispatch();
  const job = useAppSelector((s) => s.jobs.activeJob);
  const activeJobId = useAppSelector((s) => s.jobs.activeJobId);
  const detailLoading = useAppSelector((s) => s.jobs.detailLoading);
  const detailError = useAppSelector((s) => s.jobs.detailError);
  const cancelling = useAppSelector((s) => s.jobs.cancelling);

  if (!activeJobId) {
    return (
      <div className="card">
        <p className="hint">Выберите задание слева или создайте новое.</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="card">
        {detailError ? (
          <p className="error">{detailError}</p>
        ) : (
          <p className="hint">Загрузка…</p>
        )}
      </div>
    );
  }

  const processed = job.urls.filter((u) => u.status !== 'pending').length;
  const canCancel = !isFinalStatus(job.status);

  return (
    <div className="card">
      <div className="card-head">
        <h2>
          Задание{' '}
          <span className={`badge status-${job.status}`}>
            {JOB_STATUS_LABEL[job.status]}
          </span>
        </h2>
        <button
          type="button"
          className="danger"
          onClick={() => void dispatch(cancelJob(job.id))}
          disabled={!canCancel || cancelling}
        >
          {cancelling ? 'Отмена…' : 'Отменить задание'}
        </button>
      </div>

      <p className="progress">
        Обработано {processed} из {job.urls.length}
        {detailLoading && <span className="hint"> · обновление…</span>}
      </p>
      {detailError && <p className="error">{detailError}</p>}

      <table className="urls">
        <thead>
          <tr>
            <th>URL</th>
            <th>Статус</th>
            <th>HTTP</th>
            <th>Длит.</th>
            <th>Сообщение</th>
          </tr>
        </thead>
        <tbody>
          {job.urls.map((u, i) => (
            <tr key={`${u.url}-${i}`}>
              <td className="url-cell">{u.url}</td>
              <td>
                <span className={`badge url-${u.status}`}>
                  {URL_STATUS_LABEL[u.status]}
                </span>
              </td>
              <td>{u.httpStatus ?? '—'}</td>
              <td>{formatDuration(u.durationMs)}</td>
              <td className="msg-cell">{u.error ?? ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
