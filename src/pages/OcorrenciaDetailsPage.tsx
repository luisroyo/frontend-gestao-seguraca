import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Typography,
  Button,
  Chip,
  Grid,
  List,
  ListItem,
  ListItemText,
  Divider,
  Alert,
  Stack,
  useTheme,
  alpha,
  Paper,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  ContentCopy as CopyIcon,
  Check as CheckIcon
} from '@mui/icons-material';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import LoadingSpinner from '../components/LoadingSpinner';
import { ocorrenciaService } from '../services/api';
import type { Ocorrencia } from '../types';

const OcorrenciaDetailsPage: React.FC = () => {
  const theme = useTheme();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [ocorrencia, setOcorrencia] = useState<Ocorrencia | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (id) {
      loadOcorrencia(parseInt(id));
    }
  }, [id]);

  const loadOcorrencia = async (ocorrenciaId: number) => {
    try {
      setLoading(true);
      setError(null);
      const data = await ocorrenciaService.getById(ocorrenciaId);
      setOcorrencia(data);
    } catch (error) {
      console.error('Erro ao carregar ocorrência:', error);
      setError('Erro ao carregar detalhes da ocorrência. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyRelatorio = async () => {
    if (!ocorrencia?.relatorio_final) return;

    try {
      await navigator.clipboard.writeText(ocorrencia.relatorio_final);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Erro ao copiar:', error);
      // Fallback para navegadores mais antigos
      const textArea = document.createElement('textarea');
      textArea.value = ocorrencia.relatorio_final;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleAprovar = async () => {
    if (!ocorrencia || !window.confirm('Confirmar aprovação desta ocorrência?')) return;
    
    try {
      // Implementar aprovação
      console.log('Aprovando ocorrência:', ocorrencia.id);
      // await ocorrenciaService.aprovar(ocorrencia.id);
      // Recarregar dados
      await loadOcorrencia(ocorrencia.id);
    } catch (error) {
      console.error('Erro ao aprovar ocorrência:', error);
    }
  };

  const handleRejeitar = async () => {
    if (!ocorrencia || !window.confirm('Confirmar rejeição desta ocorrência?')) return;
    
    try {
      // Implementar rejeição
      console.log('Rejeitando ocorrência:', ocorrencia.id);
      // await ocorrenciaService.rejeitar(ocorrencia.id);
      // Recarregar dados
      await loadOcorrencia(ocorrencia.id);
    } catch (error) {
      console.error('Erro ao rejeitar ocorrência:', error);
    }
  };

  const handleDelete = async () => {
    if (!ocorrencia || !window.confirm('Tem certeza que deseja excluir esta ocorrência? Esta ação não pode ser desfeita.')) return;
    
    try {
      await ocorrenciaService.delete(ocorrencia.id);
      navigate('/ocorrencias');
    } catch (error) {
      console.error('Erro ao excluir ocorrência:', error);
    }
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
    return <LoadingSpinner message="Carregando detalhes da ocorrência..." size="large" />;
  }

  if (error || !ocorrencia) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error || 'Ocorrência não encontrada'}
        </Alert>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/ocorrencias')}
        >
          Voltar ao Histórico
        </Button>
      </Box>
    );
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
            📄 Detalhes da Ocorrência #{ocorrencia.id}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            Detalhes completos da ocorrência oficial registrada
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/ocorrencias')}
          >
            Voltar ao Histórico
          </Button>
        </Stack>
      </Box>

      {/* Card Principal */}
      <Card sx={{ mb: 3, borderRadius: 3, boxShadow: theme.shadows[3] }}>
        <CardHeader
          title={
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6" fontWeight={600}>
                Resumo da Ocorrência
              </Typography>
              <Chip
                label={ocorrencia.status || 'N/A'}
                color={getStatusColor(ocorrencia.status || '') as any}
                sx={{ borderRadius: 2, fontWeight: 600 }}
              />
            </Box>
          }
          sx={{ 
            backgroundColor: alpha(theme.palette.primary.main, 0.05),
            borderBottom: `1px solid ${theme.palette.divider}`
          }}
        />
        <CardContent>
          <Grid container spacing={4}>
            {/* Coluna Esquerda */}
            <Grid item xs={12} md={6}>
              <List dense>
                <ListItem sx={{ px: 0 }}>
                  <ListItemText
                    primary="ID da Ocorrência"
                    secondary={ocorrencia.id}
                    primaryTypographyProps={{ fontWeight: 600, color: 'text.primary' }}
                  />
                </ListItem>
                <ListItem sx={{ px: 0 }}>
                  <ListItemText
                    primary="Tipo"
                    secondary={ocorrencia.tipo?.nome || 'N/A'}
                    primaryTypographyProps={{ fontWeight: 600, color: 'text.primary' }}
                  />
                </ListItem>
                <ListItem sx={{ px: 0 }}>
                  <ListItemText
                    primary="Data e Hora"
                    secondary={formatDate(ocorrencia.data_hora_ocorrencia || '')}
                    primaryTypographyProps={{ fontWeight: 600, color: 'text.primary' }}
                  />
                </ListItem>
                <ListItem sx={{ px: 0 }}>
                  <ListItemText
                    primary="Registrada por"
                    secondary={ocorrencia.registrado_por?.username || 'N/A'}
                    primaryTypographyProps={{ fontWeight: 600, color: 'text.primary' }}
                  />
                </ListItem>
                <ListItem sx={{ px: 0 }}>
                  <ListItemText
                    primary="Supervisor"
                    secondary={ocorrencia.supervisor?.username || 'N/A'}
                    primaryTypographyProps={{ fontWeight: 600, color: 'text.primary' }}
                  />
                </ListItem>
                <ListItem sx={{ px: 0 }}>
                  <ListItemText
                    primary="Condomínio"
                    secondary={ocorrencia.condominio?.nome || 'N/A'}
                    primaryTypographyProps={{ fontWeight: 600, color: 'text.primary' }}
                  />
                </ListItem>
                <ListItem sx={{ px: 0 }}>
                  <ListItemText
                    primary="Turno"
                    secondary={ocorrencia.turno || 'N/A'}
                    primaryTypographyProps={{ fontWeight: 600, color: 'text.primary' }}
                  />
                </ListItem>
              </List>
            </Grid>

            {/* Coluna Direita */}
            <Grid item xs={12} md={6}>
              <List dense>
                <ListItem sx={{ px: 0 }}>
                  <ListItemText
                    primary="Endereço Específico"
                    secondary={ocorrencia.endereco_especifico || 'Não informado'}
                    primaryTypographyProps={{ fontWeight: 600, color: 'text.primary' }}
                  />
                </ListItem>
                <ListItem sx={{ px: 0 }}>
                  <ListItemText
                    primary="Órgãos Acionados"
                    secondary={
                      ocorrencia.orgaos_acionados && ocorrencia.orgaos_acionados.length > 0 ? (
                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                          {ocorrencia.orgaos_acionados.map((orgao, index) => (
                            <Chip
                              key={index}
                              label={orgao.nome}
                              size="small"
                              color="info"
                              variant="outlined"
                              sx={{ borderRadius: 2 }}
                            />
                          ))}
                        </Stack>
                      ) : (
                        'Nenhum'
                      )
                    }
                    primaryTypographyProps={{ fontWeight: 600, color: 'text.primary' }}
                  />
                </ListItem>
                <ListItem sx={{ px: 0 }}>
                  <ListItemText
                    primary="Colaboradores Envolvidos"
                    secondary={
                      ocorrencia.colaboradores_envolvidos && ocorrencia.colaboradores_envolvidos.length > 0 ? (
                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                          {ocorrencia.colaboradores_envolvidos.map((colaborador, index) => (
                            <Chip
                              key={index}
                              label={colaborador.nome_completo}
                              size="small"
                              variant="outlined"
                              sx={{ borderRadius: 2 }}
                            />
                          ))}
                        </Stack>
                      ) : (
                        'Nenhum'
                      )
                    }
                    primaryTypographyProps={{ fontWeight: 600, color: 'text.primary' }}
                  />
                </ListItem>
              </List>
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          {/* Relatório Final */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" fontWeight={600}>
              Relatório Final Oficial
            </Typography>
            <Button
              variant="outlined"
              startIcon={copied ? <CheckIcon /> : <CopyIcon />}
              onClick={handleCopyRelatorio}
              color={copied ? 'success' : 'primary'}
              size="small"
            >
              {copied ? 'Copiado!' : 'Copiar Relatório'}
            </Button>
          </Box>

          <Paper
            sx={{
              p: 3,
              backgroundColor: alpha(theme.palette.background.default, 0.5),
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 2,
              fontFamily: 'monospace',
              whiteSpace: 'pre-wrap',
              maxHeight: 400,
              overflow: 'auto'
            }}
          >
            {ocorrencia.relatorio_final || 'Nenhum relatório disponível'}
          </Paper>
        </CardContent>
      </Card>

      {/* Ações */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/ocorrencias')}
        >
          Voltar ao Histórico
        </Button>

        <Stack direction="row" spacing={2}>
          {ocorrencia.status === 'Pendente' ? (
            <>
              <Button
                variant="contained"
                color="success"
                startIcon={<CheckCircleIcon />}
                onClick={handleAprovar}
                sx={{
                  background: `linear-gradient(45deg, ${theme.palette.success.main}, ${theme.palette.success.dark})`,
                  '&:hover': {
                    background: `linear-gradient(45deg, ${theme.palette.success.dark}, ${theme.palette.success.main})`
                  }
                }}
              >
                Aprovar Ocorrência
              </Button>
              <Button
                variant="contained"
                color="error"
                startIcon={<CancelIcon />}
                onClick={handleRejeitar}
                sx={{
                  background: `linear-gradient(45deg, ${theme.palette.error.main}, ${theme.palette.error.dark})`,
                  '&:hover': {
                    background: `linear-gradient(45deg, ${theme.palette.error.dark}, ${theme.palette.error.main})`
                  }
                }}
              >
                Rejeitar Ocorrência
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="contained"
                color="warning"
                startIcon={<EditIcon />}
                onClick={() => navigate(`/ocorrencias/${ocorrencia.id}/editar`)}
              >
                Editar Ocorrência
              </Button>
              <Button
                variant="contained"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={handleDelete}
              >
                Excluir Ocorrência
              </Button>
            </>
          )}
        </Stack>
      </Box>
    </Box>
  );
};

export default OcorrenciaDetailsPage; 