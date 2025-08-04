import axios from 'axios';
import type { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  User,
  DashboardStats,
  RelatorioRequest,
  RelatorioResponse,
  Ocorrencia,
  Ronda,
  Condominio,
  ApiResponse,
  PaginatedResponse,
  RecentOcorrencia,
  RecentRonda,
  OcorrenciaTipo,
  OrgaoPublico,
  Colaborador,
  RondaTempoReal,
  IniciarRondaRequest,
  FinalizarRondaRequest
} from '../types';

// Configuração base da API
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Criar instância do Axios
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token de autenticação
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('Token adicionado à requisição:', token.substring(0, 20) + '...');
    } else {
      console.log('Nenhum token encontrado no localStorage');
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para tratar respostas e erros
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expirado ou inválido - não redirecionar automaticamente
      // Deixar o componente lidar com isso
      console.log('Token inválido detectado, limpando dados locais');
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      // Remover redirecionamento automático
      // window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Função helper para tratar respostas
const handleApiResponse = <T>(response: AxiosResponse): T => {
  return response.data;
};

// Função helper para tratar erros
const handleApiError = (error: AxiosError): never => {
  if (error.response?.data) {
    const errorData = error.response.data as any;
    throw new Error(errorData.error || errorData.message || 'Erro desconhecido');
  }
  throw new Error(error.message || 'Erro de conexão');
};

// Serviços de Autenticação
export const authService = {
  // Login
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    try {
      const response = await api.post<LoginResponse>('/auth/login', credentials);
      return handleApiResponse<LoginResponse>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Registro
  register: async (userData: RegisterRequest): Promise<{ message: string; user_id: number }> => {
    try {
      const response = await api.post<{ message: string; user_id: number }>('/auth/register', userData);
      return handleApiResponse<{ message: string; user_id: number }>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Obter perfil do usuário
  getProfile: async (): Promise<User> => {
    try {
      const response = await api.get<User>('/auth/profile');
      return handleApiResponse<User>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Logout
  logout: async (): Promise<{ message: string }> => {
    try {
      const response = await api.post<{ message: string }>('/auth/logout');
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      return handleApiResponse<{ message: string }>(response);
    } catch (error) {
      // Mesmo com erro, limpar dados locais
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      throw handleApiError(error as AxiosError);
    }
  },

  // Renovar token
  refresh: async (): Promise<{ access_token: string }> => {
    try {
      const response = await api.post<{ access_token: string }>('/auth/refresh');
      return handleApiResponse<{ access_token: string }>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },
};

// Serviços de Dashboard
export const dashboardService = {
  // Obter estatísticas
  getStats: async (): Promise<DashboardStats> => {
    try {
      const response = await api.get<DashboardStats>('/dashboard/stats');
      return handleApiResponse<DashboardStats>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Obter ocorrências recentes
  getRecentOcorrencias: async (): Promise<RecentOcorrencia[]> => {
    try {
      const response = await api.get<{ ocorrencias: RecentOcorrencia[] }>('/dashboard/recent-ocorrencias');
      const data = handleApiResponse<{ ocorrencias: RecentOcorrencia[] }>(response);
      return data.ocorrencias;
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Obter rondas recentes
  getRecentRondas: async (): Promise<RecentRonda[]> => {
    try {
      const response = await api.get<{ rondas: RecentRonda[] }>('/dashboard/recent-rondas');
      const data = handleApiResponse<{ rondas: RecentRonda[] }>(response);
      return data.rondas;
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Obter condomínios
  getCondominios: async (): Promise<Condominio[]> => {
    try {
      const response = await api.get<{ condominios: Condominio[] }>('/dashboard/condominios');
      const data = handleApiResponse<{ condominios: Condominio[] }>(response);
      return data.condominios;
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },
};

// Serviços de Analisador
export const analisadorService = {
  // Analisar relatório com IA
  analisarRelatorio: async (relatorioBruto: string): Promise<{
    classificacao: string;
    relatorio_processado: string;
    dados_extraidos?: {
      data_hora_ocorrencia?: string;
      turno?: string;
      endereco_especifico?: string;
      condominio_id?: number;
      ocorrencia_tipo_id?: number;
      colaboradores_envolvidos?: number[];
    };
  }> => {
    try {
      const response = await api.post('/ocorrencias/analyze-report', {
        relatorio_bruto: relatorioBruto
      });
      return handleApiResponse(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Processar relatório (mantido para compatibilidade)
  processarRelatorio: async (data: RelatorioRequest): Promise<RelatorioResponse> => {
    try {
      const response = await api.post<RelatorioResponse>('/main/processar-relatorio', data);
      return handleApiResponse<RelatorioResponse>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },
};

// Serviços de Ocorrências
export const ocorrenciaService = {
  // Listar ocorrências
  list: async (filters?: any): Promise<PaginatedResponse<Ocorrencia>> => {
    try {
      const response = await api.get<PaginatedResponse<Ocorrencia>>('/ocorrencias/', { params: filters });
      return handleApiResponse<PaginatedResponse<Ocorrencia>>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Obter ocorrência por ID
  getById: async (id: number): Promise<Ocorrencia> => {
    try {
      const response = await api.get<Ocorrencia>(`/ocorrencias/${id}`);
      return handleApiResponse<Ocorrencia>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Criar ocorrência
  create: async (data: Partial<Ocorrencia>): Promise<{ message: string; ocorrencia_id: number }> => {
    try {
      const response = await api.post<{ message: string; ocorrencia_id: number }>('/ocorrencias/', data);
      return handleApiResponse<{ message: string; ocorrencia_id: number }>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Atualizar ocorrência
  update: async (id: number, data: Partial<Ocorrencia>): Promise<Ocorrencia> => {
    try {
      const response = await api.put<Ocorrencia>(`/ocorrencias/${id}`, data);
      return handleApiResponse<Ocorrencia>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Deletar ocorrência
  delete: async (id: number): Promise<void> => {
    try {
      await api.delete(`/ocorrencias/${id}`);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Obter tipos de ocorrência
  getTipos: async (): Promise<OcorrenciaTipo[]> => {
    try {
      const response = await api.get<{ tipos: OcorrenciaTipo[] }>('/ocorrencias/tipos');
      const data = handleApiResponse<{ tipos: OcorrenciaTipo[] }>(response);
      return data.tipos;
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Obter condomínios para filtros
  getCondominios: async (): Promise<Condominio[]> => {
    try {
      const response = await api.get<{ condominios: Condominio[] }>('/ocorrencias/condominios');
      const data = handleApiResponse<{ condominios: Condominio[] }>(response);
      return data.condominios;
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },
};

// Serviços de Rondas
export const rondaService = {
  // Listar rondas
  list: async (filters?: any): Promise<PaginatedResponse<Ronda>> => {
    try {
      const response = await api.get<PaginatedResponse<Ronda>>('/rondas/', { params: filters });
      return handleApiResponse<PaginatedResponse<Ronda>>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Obter ronda por ID
  getById: async (id: number): Promise<Ronda> => {
    try {
      const response = await api.get<Ronda>(`/rondas/${id}`);
      return handleApiResponse<Ronda>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Criar ronda
  create: async (data: Partial<Ronda>): Promise<Ronda> => {
    try {
      const response = await api.post<Ronda>('/rondas/', data);
      return handleApiResponse<Ronda>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Atualizar ronda
  update: async (id: number, data: Partial<Ronda>): Promise<Ronda> => {
    try {
      const response = await api.put<Ronda>(`/rondas/${id}`, data);
      return handleApiResponse<Ronda>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Deletar ronda
  delete: async (id: number): Promise<void> => {
    try {
      await api.delete(`/rondas/${id}`);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Rondas em tempo real
  getEmAndamento: async (): Promise<RondaTempoReal[]> => {
    try {
      const response = await api.get<{ rondas: RondaTempoReal[] }>('/rondas/tempo-real/em-andamento');
      const data = handleApiResponse<{ rondas: RondaTempoReal[] }>(response);
      return data.rondas;
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Iniciar ronda em tempo real
  iniciarTempoReal: async (data: IniciarRondaRequest): Promise<{ success: boolean; message: string; ronda: RondaTempoReal }> => {
    try {
      const response = await api.post<{ success: boolean; message: string; ronda: RondaTempoReal }>('/rondas/tempo-real/iniciar', data);
      return handleApiResponse<{ success: boolean; message: string; ronda: RondaTempoReal }>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Finalizar ronda em tempo real
  finalizarTempoReal: async (id: number, data: FinalizarRondaRequest): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await api.post<{ success: boolean; message: string }>(`/rondas/tempo-real/finalizar/${id}`, data);
      return handleApiResponse<{ success: boolean; message: string }>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },
};

// Serviços de Condomínios
export const condominioService = {
  // Listar condomínios
  list: async (): Promise<Condominio[]> => {
    try {
      const response = await api.get<Condominio[]>('/condominios');
      return handleApiResponse<Condominio[]>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Obter condomínio por ID
  getById: async (id: number): Promise<Condominio> => {
    try {
      const response = await api.get<Condominio>(`/condominios/${id}`);
      return handleApiResponse<Condominio>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },
};

// Serviços de Órgãos Públicos
export const orgaoPublicoService = {
  // Listar órgãos públicos
  list: async (): Promise<OrgaoPublico[]> => {
    try {
      const response = await api.get<OrgaoPublico[]>('/orgaos-publicos');
      return handleApiResponse<OrgaoPublico[]>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },
};

// Serviços de Usuários
export const userService = {
  // Listar usuários
  list: async (): Promise<User[]> => {
    try {
      const response = await api.get<User[]>('/users/');
      return handleApiResponse<User[]>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },

  // Obter usuário por ID
  getById: async (id: number): Promise<User> => {
    try {
      const response = await api.get<User>(`/users/${id}`);
      return handleApiResponse<User>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },
};

// Serviços de Colaboradores
export const colaboradorService = {
  // Listar colaboradores
  list: async (): Promise<Colaborador[]> => {
    try {
      const response = await api.get<Colaborador[]>('/colaboradores');
      return handleApiResponse<Colaborador[]>(response);
    } catch (error) {
      throw handleApiError(error as AxiosError);
    }
  },
};

// Exportar instância da API para uso direto se necessário
export { api };

// Exportar configurações
export const apiConfig = {
  baseURL: API_BASE_URL,
  timeout: 10000,
}; 