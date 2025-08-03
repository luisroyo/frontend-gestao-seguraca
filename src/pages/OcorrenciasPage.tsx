import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Typography,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  Pagination,
  Stack,
  Divider,
  useTheme,
  alpha
} from '@mui/material';
import {
  Add as AddIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  FilterList as FilterIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import LoadingSpinner from '../components/LoadingSpinner';
import { ocorrenciaService } from '../services/api';
import type { Ocorrencia, OcorrenciaFilters } from '../types';

interface OcorrenciaListResponse {
  ocorrencias: Ocorrencia[];
  pagination: {
    page: number;
    pages: number;
    total: number;
    per_page: number;
    has_next: boolean;
    has_prev: boolean;
  };
}

const OcorrenciasPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    per_page: 10,
    has_next: false,
    has_prev: false
  });

  // Filtros baseados no backend
  const [filters, setFilters] = useState<OcorrenciaFilters>({
    data_inicio: '',
    data_fim: '',
    supervisor_id: '',
    condominio_id: '',
    tipo_id: '',
    status: '',
    texto_relatorio: '',
    page: 1,
    per_page: 10
  });

  // Dados para os filtros (seriam carregados do backend)
  const [supervisors, setSupervisors] = useState<Array<{ id: number; username: string }>>([]);
  const [condominios, setCondominios] = useState<Array<{ id: number; nome: string }>>([]);
  const [tiposOcorrencia, setTiposOcorrencia] = useState<Array<{ id: number; nome: string }>>([]);
  const [statusList] = useState(['Pendente', 'Aprovada', 'Rejeitada', 'Em Análise']);

  useEffect(() => {
    loadOcorrencias();
    loadFilterData();
  }, [filters]);

  const loadFilterData = async () => {
    try {
      // Aqui você carregaria os dados dos filtros do backend
      // Por enquanto, usando dados mock
      setSupervisors([
        { id: 1, username: 'João Silva' },
        { id: 2, username: 'Maria Santos' },
        { id: 3, username: 'Pedro Costa' }
      ]);
      setCondominios([
        { id: 1, nome: 'Residencial Primavera' },
        { id: 2, nome: 'Condomínio Solar' },
        { id: 3, nome: 'Vila das Flores' }
      ]);
      setTiposOcorrencia([
        { id: 1, nome: 'Roubo' },
        { id: 2, nome: 'Vandalismo' },
        { id: 3, nome: 'Perturbação' },
        { id: 4, nome: 'Acidente' }
      ]);
    } catch (error) {
      console.error('Erro ao carregar dados dos filtros:', error);
    }
  };

  const loadOcorrencias = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await ocorrenciaService.list(filters);
      setOcorrencias(response.ocorrencias || []);
      setPagination(response.pagination || {
        page: 1,
        pages: 1,
        total: 0,
        per_page: 10,
        has_next: false,
        has_prev: false
      });
    } catch (error) {
      console.error('Erro ao carregar ocorrências:', error);
      setError('Erro ao carregar ocorrências. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field: keyof OcorrenciaFilters, value: string | number) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
      page: 1 // Reset para primeira página ao filtrar
    }));
  };

  const handlePageChange = (event: React.ChangeEvent<unknown>, page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const clearFilters = () => {
    setFilters({
      data_inicio: '',
      data_fim: '',
      supervisor_id: '',
      condominio_id: '',
      tipo_id: '',
      status: '',
      texto_relatorio: '',
      page: 1,
      per_page: 10
    });
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'aprovada': return 'success';
      case 'pendente': return 'warning';
      case 'rejeitada': return 'error';
      case 'em análise': return 'info';
      default: return 'default';
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd/MM/yyyy HH:mm', { locale: ptBR });
    } catch {
      return 'N/A';
    }
  };

  if (loading) {
    return <LoadingSpinner message="Carregando ocorrências..." size="large" />;
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" component="h1" sx={{ 
            fontWeight: 600,
            background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            📋 Histórico de Ocorrências
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            Lista de todas as ocorrências registradas no sistema
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/ocorrencias/nova')}
          sx={{
            borderRadius: 2,
            px: 3,
            py: 1.5,
            background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
            '&:hover': {
              background: `linear-gradient(45deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`
            }
          }}
        >
          Registrar Nova Ocorrência
        </Button>
      </Box>

      {/* Filtros */}
      <Card sx={{ mb: 3, borderRadius: 3, boxShadow: theme.shadows[2] }}>
        <CardHeader
          title={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <FilterIcon color="primary" />
              <Typography variant="h6" fontWeight={600}>
                Filtros de Pesquisa
              </Typography>
            </Box>
          }
          sx={{ 
            backgroundColor: alpha(theme.palette.primary.main, 0.05),
            borderBottom: `1px solid ${theme.palette.divider}`
          }}
        />
        <CardContent>
          <Grid container spacing={3} alignItems="end">
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                label="Data de Início"
                type="date"
                value={filters.data_inicio}
                onChange={(e) => handleFilterChange('data_inicio', e.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                label="Data de Fim"
                type="date"
                value={filters.data_fim}
                onChange={(e) => handleFilterChange('data_fim', e.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel>Supervisor</InputLabel>
                <Select
                  value={filters.supervisor_id}
                  onChange={(e) => handleFilterChange('supervisor_id', e.target.value)}
                  label="Supervisor"
                >
                  <MenuItem value="">Todos</MenuItem>
                  {supervisors.map((supervisor) => (
                    <MenuItem key={supervisor.id} value={supervisor.id}>
                      {supervisor.username}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel>Condomínio</InputLabel>
                <Select
                  value={filters.condominio_id}
                  onChange={(e) => handleFilterChange('condominio_id', e.target.value)}
                  label="Condomínio"
                >
                  <MenuItem value="">Todos</MenuItem>
                  {condominios.map((condominio) => (
                    <MenuItem key={condominio.id} value={condominio.id}>
                      {condominio.nome}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel>Tipo de Ocorrência</InputLabel>
                <Select
                  value={filters.tipo_id}
                  onChange={(e) => handleFilterChange('tipo_id', e.target.value)}
                  label="Tipo de Ocorrência"
                >
                  <MenuItem value="">Todos</MenuItem>
                  {tiposOcorrencia.map((tipo) => (
                    <MenuItem key={tipo.id} value={tipo.id}>
                      {tipo.nome}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  label="Status"
                >
                  <MenuItem value="">Todos</MenuItem>
                  {statusList.map((status) => (
                    <MenuItem key={status} value={status}>
                      {status}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                label="Buscar no Relatório"
                value={filters.texto_relatorio}
                onChange={(e) => handleFilterChange('texto_relatorio', e.target.value)}
                placeholder="Ex: placa, nome, etc."
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Stack direction="row" spacing={1}>
                <Button
                  variant="contained"
                  startIcon={<SearchIcon />}
                  onClick={loadOcorrencias}
                  fullWidth
                  sx={{ borderRadius: 2 }}
                >
                  Filtrar
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<ClearIcon />}
                  onClick={clearFilters}
                  sx={{ borderRadius: 2 }}
                >
                  Limpar
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tabela de Ocorrências */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {ocorrencias.length > 0 ? (
        <Card sx={{ borderRadius: 3, overflow: 'hidden', boxShadow: theme.shadows[2] }}>
          <TableContainer component={Paper} sx={{ boxShadow: 'none' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: alpha(theme.palette.primary.main, 0.05) }}>
                  <TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Data</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Supervisor</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Condomínio</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Tipo</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {ocorrencias.map((ocorrencia) => (
                  <TableRow key={ocorrencia.id} hover>
                    <TableCell>{ocorrencia.id}</TableCell>
                    <TableCell>{formatDate(ocorrencia.data_hora_ocorrencia || '')}</TableCell>
                    <TableCell>{ocorrencia.supervisor?.username || 'N/A'}</TableCell>
                    <TableCell>{ocorrencia.condominio?.nome || 'N/A'}</TableCell>
                    <TableCell>{ocorrencia.tipo?.nome || 'N/A'}</TableCell>
                    <TableCell>
                      <Chip
                        label={ocorrencia.status || 'N/A'}
                        color={getStatusColor(ocorrencia.status || '') as any}
                        size="small"
                        sx={{ borderRadius: 2 }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <Tooltip title="Ver Detalhes">
                          <IconButton
                            color="info"
                            onClick={() => navigate(`/ocorrencias/${ocorrencia.id}`)}
                            sx={{ 
                              backgroundColor: alpha(theme.palette.info.main, 0.1),
                              '&:hover': { backgroundColor: alpha(theme.palette.info.main, 0.2) }
                            }}
                          >
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Editar Ocorrência">
                          <IconButton
                            color="warning"
                            onClick={() => navigate(`/ocorrencias/${ocorrencia.id}/editar`)}
                            sx={{ 
                              backgroundColor: alpha(theme.palette.warning.main, 0.1),
                              '&:hover': { backgroundColor: alpha(theme.palette.warning.main, 0.2) }
                            }}
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Excluir Ocorrência">
                          <IconButton
                            color="error"
                            onClick={() => {
                              if (window.confirm('Tem certeza que deseja excluir esta ocorrência?')) {
                                // Implementar exclusão
                              }
                            }}
                            sx={{ 
                              backgroundColor: alpha(theme.palette.error.main, 0.1),
                              '&:hover': { backgroundColor: alpha(theme.palette.error.main, 0.2) }
                            }}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Paginação */}
          {pagination.pages > 1 && (
            <Box sx={{ p: 3, display: 'flex', justifyContent: 'center' }}>
              <Pagination
                count={pagination.pages}
                page={pagination.page}
                onChange={handlePageChange}
                color="primary"
                size="large"
                showFirstButton
                showLastButton
              />
            </Box>
          )}
        </Card>
      ) : (
        <Card sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
          <Typography variant="h5" color="text.secondary" gutterBottom>
            Nenhuma ocorrência encontrada
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            Tente ajustar os filtros ou limpar a pesquisa
          </Typography>
          <Button variant="outlined" onClick={clearFilters}>
            Limpar Filtros
          </Button>
        </Card>
      )}
    </Box>
  );
};

export default OcorrenciasPage; 