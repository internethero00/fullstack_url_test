import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { jobsApi } from '../api/jobsApi';
import type { Job, JobSummary } from '../types';

export type JobsState = {
  list: JobSummary[];
  listLoading: boolean;
  listError: string | null;

  creating: boolean;
  createError: string | null;

  activeJobId: string | null;
  activeJob: Job | null;
  detailLoading: boolean;
  detailError: string | null;

  cancelling: boolean;
};

const initialState: JobsState = {
  list: [],
  listLoading: false,
  listError: null,

  creating: false,
  createError: null,

  activeJobId: null,
  activeJob: null,
  detailLoading: false,
  detailError: null,

  cancelling: false,
};

export const fetchJobs = createAsyncThunk('jobs/fetchJobs', () =>
  jobsApi.list(),
);

export const createJob = createAsyncThunk(
  'jobs/createJob',
  async (urls: string[]) => {
    const { jobId } = await jobsApi.create(urls);
    return jobId;
  },
);

export const fetchJobDetail = createAsyncThunk(
  'jobs/fetchJobDetail',
  (id: string) => jobsApi.detail(id),
);

export const cancelJob = createAsyncThunk('jobs/cancelJob', (id: string) =>
  jobsApi.cancel(id),
);

const upsertSummaryFromJob = (state: JobsState, job: Job) => {
  const summary: JobSummary = {
    id: job.id,
    createdAt: job.createdAt,
    status: job.status,
    total: job.urls.length,
    success: job.urls.filter((u) => u.status === 'success').length,
    error: job.urls.filter((u) => u.status === 'error').length,
  };
  const index = state.list.findIndex((j) => j.id === job.id);
  if (index >= 0) {
    state.list[index] = summary;
  }
};

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    setActiveJob(state, action: PayloadAction<string | null>) {
      state.activeJobId = action.payload;
      state.activeJob = null;
      state.detailError = null;
      state.detailLoading = action.payload !== null;
    },
  },
  extraReducers: (builder) => {
    builder
      // list
      .addCase(fetchJobs.pending, (state) => {
        state.listLoading = true;
        state.listError = null;
      })
      .addCase(fetchJobs.fulfilled, (state, action) => {
        state.listLoading = false;
        state.list = action.payload;
      })
      .addCase(fetchJobs.rejected, (state, action) => {
        state.listLoading = false;
        state.listError = action.error.message ?? 'Не удалось загрузить список';
      })

      // create
      .addCase(createJob.pending, (state) => {
        state.creating = true;
        state.createError = null;
      })
      .addCase(createJob.fulfilled, (state, action) => {
        state.creating = false;
        state.activeJobId = action.payload;
        state.activeJob = null;
        state.detailError = null;
        state.detailLoading = true;
      })
      .addCase(createJob.rejected, (state, action) => {
        state.creating = false;
        state.createError = action.error.message ?? 'Не удалось создать задание';
      })
      .addCase(fetchJobDetail.fulfilled, (state, action) => {
        if (action.payload.id !== state.activeJobId) return;
        state.detailLoading = false;
        state.detailError = null;
        state.activeJob = action.payload;
        upsertSummaryFromJob(state, action.payload);
      })
      .addCase(fetchJobDetail.rejected, (state, action) => {
        if (action.meta.arg !== state.activeJobId) return;
        state.detailLoading = false;
        state.detailError = action.error.message ?? 'Не удалось загрузить детали';
      })

      // cancel
      .addCase(cancelJob.pending, (state) => {
        state.cancelling = true;
      })
      .addCase(cancelJob.fulfilled, (state, action) => {
        state.cancelling = false;
        upsertSummaryFromJob(state, action.payload);
        if (action.payload.id === state.activeJobId) {
          state.activeJob = action.payload;
        }
      })
      .addCase(cancelJob.rejected, (state) => {
        state.cancelling = false;
      });
  },
});

export const { setActiveJob } = jobsSlice.actions;
export default jobsSlice.reducer;
