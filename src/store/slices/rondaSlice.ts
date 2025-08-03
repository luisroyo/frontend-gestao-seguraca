import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Ronda, PaginatedResponse } from '../../types';
import { rondaService } from '../../services/api';

interface RondaState {
  items: Ronda[];
  currentItem: Ronda | null;
  pagination: {
    total: number;
    page: number;
    per_page: number;
    pages: number;
  };
  loading: boolean;
  error: string | null;
}

const initialState: RondaState = {
  items: [],
  currentItem: null,
  pagination: {
    total: 0,
    page: 1,
    per_page: 10,
    pages: 0,
  },
  loading: false,
  error: null,
};

export const fetchRondas = createAsyncThunk(
  'ronda/fetchRondas',
  async (filters?: any, { rejectWithValue }) => {
    try {
      const response = await rondaService.list(filters);
      return response;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Erro ao carregar rondas');
    }
  }
);

export const fetchRondaById = createAsyncThunk(
  'ronda/fetchRondaById',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await rondaService.getById(id);
      return response;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Erro ao carregar ronda');
    }
  }
);

const rondaSlice = createSlice({
  name: 'ronda',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentItem: (state) => {
      state.currentItem = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRondas.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRondas.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.pagination = {
          total: action.payload.total,
          page: action.payload.page,
          per_page: action.payload.per_page,
          pages: action.payload.pages,
        };
        state.error = null;
      })
      .addCase(fetchRondas.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchRondaById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRondaById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentItem = action.payload;
        state.error = null;
      })
      .addCase(fetchRondaById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearCurrentItem } = rondaSlice.actions;
export default rondaSlice.reducer; 