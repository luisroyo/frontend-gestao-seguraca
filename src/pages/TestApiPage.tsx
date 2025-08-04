import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Typography,
  Button,
  Alert,
  Stack,
  useTheme,
  alpha,
  Chip,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  BugReport as BugReportIcon,
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import LoadingSpinner from '../components/LoadingSpinner';
import { ocorrenciaService, userService, condominioService } from '../services/api';

const TestApiPage: React.FC = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Record<string, any>>({});
  const [error, setError] = useState<string | null>(null);

  const testApis = async () => {
    setLoading(true);
    setError(null);
    setResults({});

    try {
      console.log('🧪 Iniciando testes de API...');

      // Teste 1: Listar ocorrências
      console.log('📋 Testando listagem de ocorrências...');
      const ocorrenciasResponse = await ocorrenciaService.list({ page: 1, per_page: 5 });
      console.log('✅ Ocorrências:', ocorrenciasResponse);
      setResults((prev: Record<string, any>) => ({ ...prev, ocorrencias: ocorrenciasResponse }));

      // Teste 2: Listar usuários
      console.log('👥 Testando listagem de usuários...');
      const usersResponse = await userService.list();
      console.log('✅ Usuários:', usersResponse);
      setResults((prev: Record<string, any>) => ({ ...prev, users: usersResponse }));

      // Teste 3: Listar condomínios
      console.log('🏢 Testando listagem de condomínios...');
      const condominiosResponse = await condominioService.list();
      console.log('✅ Condomínios:', condominiosResponse);
      setResults((prev: Record<string, any>) => ({ ...prev, condominios: condominiosResponse }));

      // Teste 4: Obter tipos de ocorrência
      console.log('🏷️ Testando tipos de ocorrência...');
      const tiposResponse = await ocorrenciaService.getTipos();
      console.log('✅ Tipos:', tiposResponse);
      setResults((prev: Record<string, any>) => ({ ...prev, tipos: tiposResponse }));

      // Teste 5: Obter detalhes de uma ocorrência (se existir)
      if (ocorrenciasResponse.ocorrencias && ocorrenciasResponse.ocorrencias.length > 0) {
        const primeiraOcorrencia = ocorrenciasResponse.ocorrencias[0];
        console.log('🔍 Testando detalhes da ocorrência:', primeiraOcorrencia.id);
        const detalhesResponse = await ocorrenciaService.getById(primeiraOcorrencia.id);
        console.log('✅ Detalhes da ocorrência:', detalhesResponse);
        setResults((prev: Record<string, any>) => ({ ...prev, detalhesOcorrencia: detalhesResponse }));
      }

      console.log('🎉 Todos os testes concluídos!');
    } catch (error) {
      console.error('❌ Erro nos testes:', error);
      setError(`Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    testApis();
  }, []);

  const formatJson = (data: any) => {
    try {
      return JSON.stringify(data, null, 2);
    } catch {
      return 'Erro ao formatar dados';
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString('pt-BR');
    } catch {
      return dateString;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'concluída':
      case 'concluido':
        return 'success';
      case 'em andamento':
      case 'pendente':
        return 'warning';
      case 'cancelada':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" sx={{
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          mb: 1
        }}>
          🧪 Teste de APIs
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Página para testar e debugar as chamadas de API
        </Typography>
      </Box>

      {/* Botão de teste */}
      <Box sx={{ mb: 3 }}>
        <Button
          variant="contained"
          startIcon={<RefreshIcon />}
          onClick={testApis}
          disabled={loading}
          sx={{ mr: 2 }}
        >
          {loading ? 'Testando...' : 'Executar Testes'}
        </Button>
        <Button
          variant="outlined"
          startIcon={<BugReportIcon />}
          onClick={() => {
            console.log('📊 Estado atual dos resultados:', results);
            console.log('🔧 Configuração da API:', {
              baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
              token: localStorage.getItem('access_token') ? 'Presente' : 'Ausente'
            });
          }}
        >
          Log no Console
        </Button>
      </Box>

      {/* Loading */}
      {loading && (
        <Box sx={{ mb: 3 }}>
          <LoadingSpinner message="Executando testes de API..." size="large" />
        </Box>
      )}

      {/* Erro */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Resultados */}
      {Object.keys(results).length > 0 && (
        <Stack spacing={3}>
          {/* Ocorrências */}
          {results.ocorrencias && (
            <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[2] }}>
              <CardHeader
                title="📋 Ocorrências"
                subheader={`Total: ${results.ocorrencias.total || 0} | Página: ${results.ocorrencias.pagination?.page || 1}`}
                sx={{ backgroundColor: alpha(theme.palette.primary.main, 0.05) }}
              />
              <CardContent>
                <Typography variant="body2" component="pre" sx={{
                  backgroundColor: alpha(theme.palette.background.default, 0.5),
                  p: 2,
                  borderRadius: 2,
                  fontFamily: 'monospace',
                  fontSize: '0.75rem',
                  overflow: 'auto',
                  maxHeight: 300
                }}>
                  {formatJson(results.ocorrencias)}
                </Typography>
              </CardContent>
            </Card>
          )}

          {/* Usuários */}
          {results.users && (
            <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[2] }}>
              <CardHeader
                title="👥 Usuários"
                subheader={`Total: ${results.users.length || 0} usuários`}
                sx={{ backgroundColor: alpha(theme.palette.secondary.main, 0.05) }}
              />
              <CardContent>
                <Typography variant="body2" component="pre" sx={{
                  backgroundColor: alpha(theme.palette.background.default, 0.5),
                  p: 2,
                  borderRadius: 2,
                  fontFamily: 'monospace',
                  fontSize: '0.75rem',
                  overflow: 'auto',
                  maxHeight: 300
                }}>
                  {formatJson(results.users)}
                </Typography>
              </CardContent>
            </Card>
          )}

          {/* Condomínios */}
          {results.condominios && (
            <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[2] }}>
              <CardHeader
                title="🏢 Condomínios"
                subheader={`Total: ${results.condominios.length || 0} condomínios`}
                sx={{ backgroundColor: alpha(theme.palette.success.main, 0.05) }}
              />
              <CardContent>
                <Typography variant="body2" component="pre" sx={{
                  backgroundColor: alpha(theme.palette.background.default, 0.5),
                  p: 2,
                  borderRadius: 2,
                  fontFamily: 'monospace',
                  fontSize: '0.75rem',
                  overflow: 'auto',
                  maxHeight: 300
                }}>
                  {formatJson(results.condominios)}
                </Typography>
              </CardContent>
            </Card>
          )}

          {/* Tipos */}
          {results.tipos && (
            <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[2] }}>
              <CardHeader
                title="🏷️ Tipos de Ocorrência"
                subheader={`Total: ${results.tipos.length || 0} tipos`}
                sx={{ backgroundColor: alpha(theme.palette.warning.main, 0.05) }}
              />
              <CardContent>
                <Typography variant="body2" component="pre" sx={{
                  backgroundColor: alpha(theme.palette.background.default, 0.5),
                  p: 2,
                  borderRadius: 2,
                  fontFamily: 'monospace',
                  fontSize: '0.75rem',
                  overflow: 'auto',
                  maxHeight: 300
                }}>
                  {formatJson(results.tipos)}
                </Typography>
              </CardContent>
            </Card>
          )}

          {/* Detalhes da Ocorrência */}
          {results.detalhesOcorrencia && (
            <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[2] }}>
              <CardHeader
                title="🔍 Detalhes da Ocorrência"
                subheader={`ID: ${results.detalhesOcorrencia.id}`}
                sx={{ backgroundColor: alpha(theme.palette.info.main, 0.05) }}
              />
              <CardContent>
                <Typography variant="body2" component="pre" sx={{
                  backgroundColor: alpha(theme.palette.background.default, 0.5),
                  p: 2,
                  borderRadius: 2,
                  fontFamily: 'monospace',
                  fontSize: '0.75rem',
                  overflow: 'auto',
                  maxHeight: 300
                }}>
                  {formatJson(results.detalhesOcorrencia)}
                </Typography>
              </CardContent>
            </Card>
          )}
        </Stack>
      )}
    </Box>
  );
};

export default TestApiPage; 