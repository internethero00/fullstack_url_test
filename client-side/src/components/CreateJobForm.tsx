import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import { createJob, fetchJobs } from '../store/jobsSlice';

export function CreateJobForm() {
  const dispatch = useAppDispatch();
  const creating = useAppSelector((s) => s.jobs.creating);
  const createError = useAppSelector((s) => s.jobs.createError);
  const [text, setText] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const urls = text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (urls.length === 0) return;

    const result = await dispatch(createJob(urls));
    if (createJob.fulfilled.match(result)) {
      setText('');
      // Refresh the list so the new job appears in it right away.
      void dispatch(fetchJobs());
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Новая проверка</h2>
      <p className="hint">Вставьте URL — по одному на строку.</p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={6}
        placeholder={'https://example.com\nhttps://nestjs.com'}
        disabled={creating}
      />
      {createError && <p className="error">{createError}</p>}
      <button type="submit" disabled={creating || text.trim().length === 0}>
        {creating ? 'Запуск…' : 'Запустить проверку'}
      </button>
    </form>
  );
}
