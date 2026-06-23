import { useEffect } from 'react';
import { useAppDispatch } from './store';
import { fetchJobs } from './store/jobsSlice';
import { useActiveJobPolling } from './hooks/useActiveJobPolling';
import { CreateJobForm } from './components/CreateJobForm';
import { JobsList } from './components/JobsList';
import { JobDetail } from './components/JobDetail';

export function App() {
  const dispatch = useAppDispatch();
  useActiveJobPolling();

  useEffect(() => {
    void dispatch(fetchJobs());
  }, [dispatch]);

  return (
    <div className="app">
      <header>
        <h1>Проверка доступности URL</h1>
      </header>

      <CreateJobForm />

      <div className="columns">
        <aside className="col-left">
          <JobsList />
        </aside>
        <main className="col-right">
          <JobDetail />
        </main>
      </div>
    </div>
  );
}
