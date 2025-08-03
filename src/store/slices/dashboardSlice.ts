import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { DashboardStats, Ocorrencia, Ronda } from '../../types';
import { dashboardService } from '../../services/api';

// Estado inicial
interface DashboardState {
  stats: DashboardStats | null;
  recentOcorrencias: Ocorrencia[];
  recentRondas: Ronda[];
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  stats: null,
  recentOcorrencias: [],
  recentRondas: [],
  loading: false,
  error: null,
};

// Thunks assíncronos
export const fetchDashboardStats = createAsyncThunk(
  'dashboard/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const stats = await dashboardService.getStats();
      return stats;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Erro ao carregar estatísticas');
    }
  }
);

export const fetchRecentOcorrencias = createAsyncThunk(
  'dashboard/fetchRecentOcorrencias',
  async (_, { rejectWithValue }) => {
    try {
      const ocorrencias = await dashboardService.getRecentOcorrencias();
      return ocorrencias;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Erro ao carregar ocorrências recentes');
    }
  }
);

export const fetchRecentRondas = createAsyncThunk(
  'dashboard/fetchRecentRondas',
  async (_, { rejectWithValue }) => {
    try {
      const rondas = await dashboardService.getRecentRondas();
      return rondas;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Erro ao carregar rondas recentes');
    }
  }
);

// Slice
const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    updateStats: (state, action: PayloadAction<Partial<DashboardStats>>) => {
      if (state.stats) {
        state.stats = { ...state.stats, ...action.payload };
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch Stats
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
        state.error = null;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch Recent Ocorrencias
    builder
      .addCase(fetchRecentOcorrencias.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRecentOcorrencias.fulfilled, (state, action) => {
        state.loading = false;
        state.recentOcorrencias = action.payload;
        state.error = null;
      })
      .addCase(fetchRecentOcorrencias.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch Recent Rondas
    builder
      .addCase(fetchRecentRondas.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRecentRondas.fulfilled, (state, action) => {
        state.loading = false;
        state.recentRondas = action.payload;
        state.error = null;
      })
      .addCase(fetchRecentRondas.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, updateStats } = dashboardSlice.actions;
export default dashboardSlice.reducer; 