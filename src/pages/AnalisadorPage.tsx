import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Typography,
  Button,
  TextField,
  Alert,
  Stack,
  useTheme,
  alpha,
  Paper,
  CircularProgress,
  Snackbar,
  IconButton,
  Tooltip,
  Chip,
  Divider,
  Grid
} from '@mui/material';
import {
  ContentCopy as CopyIcon,
  OpenInNew as ExportIcon,
  Clear as ClearIcon,
  Psychology as RobotIcon,
  Keyboard as KeyboardIcon,
  Check as CheckIcon,
  AutoFixHigh as AutoFixIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import { ocorrenciaService, analisadorService } from '../services/api';

const AnalisadorPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [relatorioBruto, setRelatorioBruto] = useState('');
  const [relatorioCorrigido, setRelatorioCorrigido] = useState('');
  const [classificacao, setClassificacao] = useState('');
  const [dadosExtraidos, setDadosExtraidos] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [ocorrenciasPendentes, setOcorrenciasPendentes] = useState(0);

  useEffect(() => {
    // Carregar contagem de ocorrências pendentes
    loadOcorrenciasPendentes();
  }, []);

  const loadOcorrenciasPendentes = async () => {
    try {
      // Carregar contagem de ocorrências pendentes do backend
      const response = await ocorrenciaService.list({ status: 'Registrada' });
      setOcorrenciasPendentes(response.total || 0);
    } catch (error) {
      console.error('Erro ao carregar ocorrências pendentes:', error);
      setOcorrenciasPendentes(0);
    }
  };

  const handleProcessarRelatorio = async () => {
    if (!relatorioBruto.trim()) {
      setError('Por favor, insira um relatório para processar.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setClassificacao('');
      setDadosExtraidos(null);

      // Chamada para o backend analisar o relatório com IA
      const response = await analisadorService.analisarRelatorio(relatorioBruto);

      setRelatorioCorrigido(response.relatorio_processado);
      setClassificacao(response.classificacao);
      setDadosExtraidos(response.dados_extraidos);

      console.log('Análise completa:', response);
    } catch (error) {
      console.error('Erro ao analisar relatório:', error);
      setError('Erro ao analisar relatório. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopiarResultado = async () => {
    if (!relatorioCorrigido) return;

    try {
      await navigator.clipboard.writeText(relatorioCorrigido);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Erro ao copiar:', error);
      // Fallback para navegadores mais antigos
      const textArea = document.createElement('textarea');
      textArea.value = relatorioCorrigido;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleExportarOcorrencia = () => {
    if (!relatorioCorrigido) return;

    // Salvar dados no localStorage para o formulário de ocorrência (padrão do template original)
    localStorage.setItem('novoRelatorioProcessado', relatorioCorrigido);

    // Se houver dados extraídos, salvar também
    if (dadosExtraidos) {
      localStorage.setItem('dadosExtraidosIA', JSON.stringify(dadosExtraidos));
    }

    // Navegar para a página de nova ocorrência
    navigate('/ocorrencias/nova');
  };

  const handleLimparCampos = () => {
    setRelatorioBruto('');
    setRelatorioCorrigido('');
    setClassificacao('');
    setDadosExtraidos(null);
    setError(null);
  };

  const handleCharCount = (text: string) => {
    return text.length;
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Header - Seguindo o padrão do template original */}
      <Box sx={{ textAlign: 'center', mb: 3, mt: 2 }}>
        <Typography variant="h3" component="h1" sx={{
          fontWeight: 700,
          color: theme.palette.primary.main,
          mb: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2
        }}>
          <span style={{ fontSize: '2rem' }}>🤖</span>
          Analisador de Relatórios com IA
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 800, mx: 'auto', fontWeight: 400 }}>
          Cole o relatório bruto abaixo para processamento e correção automática
        </Typography>
      </Box>

      {/* Alert de Ocorrências Pendentes - Estilo Bootstrap */}
      {ocorrenciasPendentes > 0 && (
        <Alert
          severity="warning"
          sx={{
            mb: 3,
            borderRadius: 2,
            '& .MuiAlert-action': {
              padding: 0
            }
          }}
          action={
            <Button
              variant="outlined"
              size="small"
              onClick={() => navigate('/ocorrencias?status=Pendente')}
              sx={{
                borderColor: 'warning.main',
                color: 'warning.main',
                '&:hover': {
                  backgroundColor: 'warning.main',
                  color: 'white'
                }
              }}
            >
              Ver ocorrências pendentes
            </Button>
          }
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <span style={{ fontSize: '1.2rem' }}>⚠️</span>
            <strong>Atenção!</strong> Existem {ocorrenciasPendentes} ocorrência(s) aguardando revisão.
          </Box>
        </Alert>
      )}

      {/* Formulário Principal - Layout otimizado para aproveitar espaço */}
      <Box sx={{
        width: '100%',
        maxWidth: '1800px',
        mx: 'auto',
        px: { xs: 1, md: 2 }
      }}>
        <Box sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr', lg: '2fr 1fr 2fr' },
          gap: 2,
          mb: 3
        }}>

          {/* Coluna Esquerda - Relatório Bruto */}
          <Card sx={{
            borderRadius: 3,
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            height: 'fit-content'
          }}>
            <CardHeader
              title={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <span style={{ fontSize: '1.5rem' }}>⌨️</span>
                  <Typography variant="h6" fontWeight={600} color="primary">
                    1. Relatório Bruto
                  </Typography>
                </Box>
              }
              sx={{
                backgroundColor: alpha(theme.palette.primary.main, 0.08),
                borderBottom: `2px solid ${theme.palette.primary.main}`,
                borderRadius: '12px 12px 0 0'
              }}
            />
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <TextField
                  label="Relatório Bruto"
                  multiline
                  rows={15}
                  value={relatorioBruto}
                  onChange={(e) => setRelatorioBruto(e.target.value)}
                  placeholder="Cole aqui o relatório bruto para processamento..."
                  fullWidth
                  variant="outlined"
                  error={!!error && !relatorioBruto.trim()}
                  helperText={error && !relatorioBruto.trim() ? error : ''}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      fontFamily: 'monospace',
                      fontSize: '0.9rem',
                      '&:hover': {
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: theme.palette.primary.main
                        }
                      }
                    }
                  }}
                />

                <Typography variant="caption" color="text.secondary" align="right" sx={{ fontStyle: 'italic' }}>
                  Caracteres: {handleCharCount(relatorioBruto)} / 12000
                </Typography>

                <Stack direction="column" spacing={2}>
                  <Button
                    variant="contained"
                    size="large"
                    onClick={handleProcessarRelatorio}
                    disabled={loading || !relatorioBruto.trim()}
                    sx={{
                      borderRadius: 2,
                      py: 1.5,
                      fontSize: '1rem',
                      fontWeight: 600,
                      background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                      '&:hover': {
                        background: `linear-gradient(45deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
                        transform: 'translateY(-1px)',
                        boxShadow: '0 4px 8px rgba(0,0,0,0.2)'
                      },
                      '&:disabled': {
                        background: theme.palette.grey[400]
                      }
                    }}
                  >
                    {loading ? (
                      <CircularProgress size={20} color="inherit" />
                    ) : (
                      <>
                        <span style={{ fontSize: '1.2rem', marginRight: '8px' }}>🤖</span>
                        Processar com IA
                      </>
                    )}
                  </Button>

                  <Button
                    variant="outlined"
                    startIcon={<ClearIcon />}
                    onClick={handleLimparCampos}
                    disabled={loading}
                    sx={{
                      borderRadius: 2,
                      py: 1.2,
                      borderColor: theme.palette.grey[400],
                      color: theme.palette.grey[700],
                      '&:hover': {
                        borderColor: theme.palette.grey[600],
                        backgroundColor: theme.palette.grey[50]
                      }
                    }}
                  >
                    Limpar Campos
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </Card>

          {/* Coluna Central - Ferramentas e Estatísticas */}
          <Card sx={{
            borderRadius: 3,
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            height: 'fit-content',
            order: { xs: 3, lg: 2 }
          }}>
            <CardHeader
              title={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <span style={{ fontSize: '1.5rem' }}>⚙️</span>
                  <Typography variant="h6" fontWeight={600} color="info.main">
                    Ferramentas
                  </Typography>
                </Box>
              }
              sx={{
                backgroundColor: alpha(theme.palette.info.main, 0.08),
                borderBottom: `2px solid ${theme.palette.info.main}`,
                borderRadius: '12px 12px 0 0'
              }}
            />
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {/* Estatísticas do Relatório */}
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom sx={{ fontWeight: 600 }}>
                    📊 Estatísticas
                  </Typography>
                  <Stack spacing={1}>
                    <Chip
                      label={`📝 ${relatorioBruto.length} caracteres`}
                      size="small"
                      variant="outlined"
                      sx={{ fontSize: '0.8rem' }}
                    />
                    <Chip
                      label={`📄 ${relatorioBruto.split('\n').length} linhas`}
                      size="small"
                      variant="outlined"
                      sx={{ fontSize: '0.8rem' }}
                    />
                    <Chip
                      label={`🔤 ${relatorioBruto.split(' ').filter(word => word.length > 0).length} palavras`}
                      size="small"
                      variant="outlined"
                      sx={{ fontSize: '0.8rem' }}
                    />
                  </Stack>
                </Box>

                {/* Ações Rápidas */}
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom sx={{ fontWeight: 600 }}>
                    ⚡ Ações Rápidas
                  </Typography>
                  <Stack spacing={1}>
                    <Button
                      variant="outlined"
                      size="small"
                      fullWidth
                      onClick={() => setRelatorioBruto(relatorioBruto.toUpperCase())}
                      disabled={!relatorioBruto.trim()}
                      sx={{ fontSize: '0.8rem', py: 0.5 }}
                    >
                      MAIÚSCULAS
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      fullWidth
                      onClick={() => setRelatorioBruto(relatorioBruto.toLowerCase())}
                      disabled={!relatorioBruto.trim()}
                      sx={{ fontSize: '0.8rem', py: 0.5 }}
                    >
                      minúsculas
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      fullWidth
                      onClick={() => setRelatorioBruto(relatorioBruto.trim())}
                      disabled={!relatorioBruto.trim()}
                      sx={{ fontSize: '0.8rem', py: 0.5 }}
                    >
                      Remover Espaços
                    </Button>
                  </Stack>
                </Box>

                {/* Templates de Relatório */}
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom sx={{ fontWeight: 600 }}>
                    📋 Templates
                  </Typography>
                  <Stack spacing={1}>
                    <Button
                      variant="outlined"
                      size="small"
                      fullWidth
                      onClick={() => setRelatorioBruto('Data: __/__/____\nHora: __:__\nLocal: ________________\n\nOcorrência: ________________\n\nRelato:\n\nAções Realizadas:\n\nResponsável pelo registro: ________________')}
                      sx={{ fontSize: '0.8rem', py: 0.5 }}
                    >
                      Template Básico
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      fullWidth
                      onClick={() => setRelatorioBruto('Data: __/__/____\nHora: __:__\nLocal: ________________\n\nOcorrência: ________________\n\nRelato:\n\nEnvolvidos/Testemunhas:\n\nVeículo (envolvido na ocorrência):\n\nAções Realizadas:\n\nAcionamentos:\n( ) Central\n( ) PM\n( ) GCM\n\nResponsável pelo registro: ________________')}
                      sx={{ fontSize: '0.8rem', py: 0.5 }}
                    >
                      Template Completo
                    </Button>
                  </Stack>
                </Box>

                {/* Status da Análise */}
                {loading && (
                  <Box sx={{ textAlign: 'center', py: 2 }}>
                    <CircularProgress size={30} />
                    <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                      Processando...
                    </Typography>
                  </Box>
                )}

                {classificacao && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom sx={{ fontWeight: 600 }}>
                      🏷️ Classificação
                    </Typography>
                    <Chip
                      label={classificacao}
                      color="primary"
                      size="small"
                      sx={{ fontSize: '0.8rem' }}
                    />
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>

          {/* Coluna Direita - Relatório Corrigido */}
          <Card sx={{
            borderRadius: 3,
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            height: 'fit-content',
            order: { xs: 2, lg: 3 }
          }}>
            <CardHeader
              title={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <span style={{ fontSize: '1.5rem' }}>🤖</span>
                  <Typography variant="h6" fontWeight={600} color="secondary">
                    2. Relatório Corrigido
                  </Typography>
                </Box>
              }
              sx={{
                backgroundColor: alpha(theme.palette.secondary.main, 0.08),
                borderBottom: `2px solid ${theme.palette.secondary.main}`,
                borderRadius: '12px 12px 0 0'
              }}
            />
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <TextField
                  label="Resultado da Análise"
                  multiline
                  rows={15}
                  value={relatorioCorrigido}
                  placeholder="O resultado da análise aparecerá aqui..."
                  fullWidth
                  variant="outlined"
                  InputProps={{ readOnly: true }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      fontFamily: 'monospace',
                      fontSize: '0.9rem',
                      backgroundColor: alpha(theme.palette.background.default, 0.6),
                      '&:hover': {
                        backgroundColor: alpha(theme.palette.background.default, 0.8)
                      }
                    }
                  }}
                />

                {relatorioCorrigido && (
                  <Stack direction="row" spacing={2}>
                    <Button
                      variant="contained"
                      color="info"
                      startIcon={copied ? <CheckIcon /> : <CopyIcon />}
                      onClick={handleCopiarResultado}
                      fullWidth
                      sx={{
                        borderRadius: 2,
                        py: 1.2,
                        fontWeight: 600,
                        '&:hover': {
                          transform: 'translateY(-1px)',
                          boxShadow: '0 4px 8px rgba(0,0,0,0.2)'
                        }
                      }}
                    >
                      {copied ? 'Copiado!' : 'Copiar'}
                    </Button>

                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<ExportIcon />}
                      onClick={handleExportarOcorrencia}
                      fullWidth
                      sx={{
                        borderRadius: 2,
                        py: 1.2,
                        fontWeight: 600,
                        '&:hover': {
                          transform: 'translateY(-1px)',
                          boxShadow: '0 4px 8px rgba(0,0,0,0.2)'
                        }
                      }}
                    >
                      Exportar para Ocorrência
                    </Button>
                  </Stack>
                )}
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Seção de Dados Extraídos - Estilo melhorado */}
        {(classificacao || dadosExtraidos) && (
          <Card sx={{
            mt: 3,
            borderRadius: 3,
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            border: `2px solid ${theme.palette.info.main}`
          }}>
            <CardHeader
              title={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <span style={{ fontSize: '1.5rem' }}>🔍</span>
                  <Typography variant="h6" fontWeight={600} color="info.main">
                    3. Dados Extraídos pela IA
                  </Typography>
                </Box>
              }
              sx={{
                backgroundColor: alpha(theme.palette.info.main, 0.08),
                borderBottom: `2px solid ${theme.palette.info.main}`,
                borderRadius: '12px 12px 0 0'
              }}
            />
            <CardContent sx={{ p: 3 }}>
              <Grid container spacing={3}>
                {/* Classificação */}
                {classificacao && (
                  <Grid item xs={12} md={6}>
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="subtitle1" color="text.secondary" gutterBottom sx={{ fontWeight: 600 }}>
                        <span style={{ marginRight: '8px' }}>🏷️</span>
                        Tipo de Ocorrência Detectado:
                      </Typography>
                      <Chip
                        label={classificacao}
                        color="primary"
                        variant="filled"
                        icon={<InfoIcon />}
                        sx={{
                          fontWeight: 600,
                          fontSize: '1rem',
                          py: 1,
                          px: 2,
                          backgroundColor: theme.palette.primary.main,
                          color: 'white'
                        }}
                      />
                    </Box>
                  </Grid>
                )}

                {/* Dados Extraídos */}
                {dadosExtraidos && (
                  <Grid item xs={12} md={6}>
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="subtitle1" color="text.secondary" gutterBottom sx={{ fontWeight: 600 }}>
                        <span style={{ marginRight: '8px' }}>📊</span>
                        Informações Extraídas:
                      </Typography>
                      <Stack spacing={1.5}>
                        {dadosExtraidos.data_hora_ocorrencia && (
                          <Chip
                            label={`📅 Data/Hora: ${dadosExtraidos.data_hora_ocorrencia}`}
                            size="medium"
                            variant="outlined"
                            sx={{
                              fontWeight: 500,
                              borderColor: theme.palette.success.main,
                              color: theme.palette.success.main
                            }}
                          />
                        )}
                        {dadosExtraidos.turno && (
                          <Chip
                            label={`⏰ Turno: ${dadosExtraidos.turno}`}
                            size="medium"
                            variant="outlined"
                            sx={{
                              fontWeight: 500,
                              borderColor: theme.palette.warning.main,
                              color: theme.palette.warning.main
                            }}
                          />
                        )}
                        {dadosExtraidos.endereco_especifico && (
                          <Chip
                            label={`📍 Local: ${dadosExtraidos.endereco_especifico}`}
                            size="medium"
                            variant="outlined"
                            sx={{
                              fontWeight: 500,
                              borderColor: theme.palette.info.main,
                              color: theme.palette.info.main
                            }}
                          />
                        )}
                        {dadosExtraidos.condominio_id && (
                          <Chip
                            label={`🏢 Condomínio ID: ${dadosExtraidos.condominio_id}`}
                            size="medium"
                            variant="outlined"
                            sx={{
                              fontWeight: 500,
                              borderColor: theme.palette.secondary.main,
                              color: theme.palette.secondary.main
                            }}
                          />
                        )}
                        {dadosExtraidos.ocorrencia_tipo_id && (
                          <Chip
                            label={`📋 Tipo ID: ${dadosExtraidos.ocorrencia_tipo_id}`}
                            size="medium"
                            variant="outlined"
                            sx={{
                              fontWeight: 500,
                              borderColor: theme.palette.error.main,
                              color: theme.palette.error.main
                            }}
                          />
                        )}
                      </Stack>
                    </Box>
                  </Grid>
                )}
              </Grid>

              {/* Botão para criar ocorrência com dados extraídos */}
              {(classificacao || dadosExtraidos) && (
                <Box sx={{
                  mt: 4,
                  pt: 3,
                  borderTop: `2px solid ${theme.palette.divider}`,
                  textAlign: 'center'
                }}>
                  <Button
                    variant="contained"
                    color="success"
                    size="large"
                    startIcon={<ExportIcon />}
                    onClick={handleExportarOcorrencia}
                    sx={{
                      borderRadius: 3,
                      py: 1.5,
                      px: 4,
                      fontSize: '1.1rem',
                      fontWeight: 600,
                      background: `linear-gradient(45deg, ${theme.palette.success.main}, ${theme.palette.success.dark})`,
                      '&:hover': {
                        background: `linear-gradient(45deg, ${theme.palette.success.dark}, ${theme.palette.success.main})`,
                        transform: 'translateY(-2px)',
                        boxShadow: '0 6px 12px rgba(0,0,0,0.3)'
                      }
                    }}
                  >
                    <span style={{ marginRight: '8px' }}>🚀</span>
                    Criar Ocorrência com Dados Extraídos
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        )}
      </Box>

      {/* Snackbar para feedback de cópia - Estilo melhorado */}
      <Snackbar
        open={copied}
        autoHideDuration={3000}
        onClose={() => setCopied(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{
          '& .MuiSnackbarContent-root': {
            borderRadius: 3,
            backgroundColor: theme.palette.success.main,
            color: 'white',
            fontWeight: 600,
            fontSize: '1rem',
            padding: '12px 24px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
          }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <span style={{ fontSize: '1.2rem' }}>✅</span>
          Relatório copiado para a área de transferência!
        </Box>
      </Snackbar>
    </Box>
  );
};

export default AnalisadorPage; 