import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RelatorioRequest, RelatorioResponse } from '../../types';
import { analisadorService } from '../../services/api';

// Estado inicial
interface AnalisadorState {
  relatorioCorrigido: string;
  sugestoes: string[];
  loading: boolean;
  error: string | null;
}

const initialState: AnalisadorState = {
  relatorioCorrigido: '',
  sugestoes: [],
  loading: false,
  error: null,
};

// Thunks assíncronos
export const processarRelatorio = createAsyncThunk(
  'analisador/processarRelatorio',
  async (data: RelatorioRequest, { rejectWithValue }) => {
    try {
      const response = await analisadorService.processarRelatorio(data);
      return response;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Erro ao processar relatório');
    }
  }
);

// Slice
const analisadorSlice = createSlice({
  name: 'analisador',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearRelatorio: (state) => {
      state.relatorioCorrigido = '';
      state.sugestoes = [];
    },
    setRelatorioCorrigido: (state, action: PayloadAction<string>) => {
      state.relatorioCorrigido = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Processar Relatório
    builder
      .addCase(processarRelatorio.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(processarRelatorio.fulfilled, (state, action) => {
        state.loading = false;
        state.relatorioCorrigido = action.payload.relatorio_corrigido;
        state.sugestoes = action.payload.sugestoes || [];
        state.error = null;
      })
      .addCase(processarRelatorio.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearRelatorio, setRelatorioCorrigido } = analisadorSlice.actions;
export default analisadorSlice.reducer; 