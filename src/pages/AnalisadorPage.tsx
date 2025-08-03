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
  Tooltip
} from '@mui/material';
import {
  ContentCopy as CopyIcon,
  OpenInNew as ExportIcon,
  Clear as ClearIcon,
  Psychology as RobotIcon,
  Keyboard as KeyboardIcon,
  Check as CheckIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';

const AnalisadorPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [relatorioBruto, setRelatorioBruto] = useState('');
  const [relatorioCorrigido, setRelatorioCorrigido] = useState('');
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
      // Aqui você carregaria a contagem de ocorrências pendentes do backend
      // Por enquanto, usando valor mock
      setOcorrenciasPendentes(3);
    } catch (error) {
      console.error('Erro ao carregar ocorrências pendentes:', error);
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

      // Aqui você faria a chamada para o backend processar o relatório com IA
      // Por enquanto, simulando o processamento
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Simulando resposta do backend
      const relatorioProcessado = `RELATÓRIO CORRIGIDO E FORMATADO

Data: ${new Date().toLocaleDateString('pt-BR')}
Hora: ${new Date().toLocaleTimeString('pt-BR')}

${relatorioBruto}

--- PROCESSADO COM IA ---
Relatório corrigido automaticamente com melhorias na formatação, ortografia e estrutura.

Observações:
- Texto corrigido e formatado
- Informações organizadas cronologicamente
- Dados estruturados para melhor compreensão`;

      setRelatorioCorrigido(relatorioProcessado);
    } catch (error) {
      console.error('Erro ao processar relatório:', error);
      setError('Erro ao processar relatório. Tente novamente.');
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

    // Navegar para a página de nova ocorrência com o relatório pré-preenchido
    navigate('/ocorrencias/nova', {
      state: { relatorio_final: relatorioCorrigido }
    });
  };

  const handleLimparCampos = () => {
    setRelatorioBruto('');
    setRelatorioCorrigido('');
    setError(null);
  };

  const handleCharCount = (text: string) => {
    return text.length;
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Typography variant="h3" component="h1" sx={{
          fontWeight: 700,
          background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          mb: 2
        }}>
          🤖 Analisador de Relatórios com IA
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
          Cole o relatório bruto abaixo para processamento e correção automática
        </Typography>
      </Box>

      {/* Alert de Ocorrências Pendentes */}
      {ocorrenciasPendentes > 0 && (
        <Alert
          severity="warning"
          sx={{ mb: 3, borderRadius: 2 }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => navigate('/ocorrencias?status=Pendente')}
            >
              Ver ocorrências pendentes
            </Button>
          }
        >
          <strong>Atenção!</strong> Existem {ocorrenciasPendentes} ocorrência(s) aguardando revisão.
        </Alert>
      )}

      {/* Formulário Principal */}
      <Box sx={{ maxWidth: 1400, mx: 'auto' }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, gap: 4 }}>

          {/* Coluna Esquerda - Relatório Bruto */}
          <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[3], height: 'fit-content' }}>
            <CardHeader
              title={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <KeyboardIcon color="primary" />
                  <Typography variant="h6" fontWeight={600}>
                    1. Relatório Bruto
                  </Typography>
                </Box>
              }
              sx={{
                backgroundColor: alpha(theme.palette.primary.main, 0.05),
                borderBottom: `1px solid ${theme.palette.divider}`
              }}
            />
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 2 }}>
                <TextField
                  label="Relatório Bruto"
                  multiline
                  rows={18}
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
                      fontFamily: 'monospace'
                    }
                  }}
                />

                <Typography variant="caption" color="text.secondary" align="right">
                  Caracteres: {handleCharCount(relatorioBruto)} / 12000
                </Typography>

                <Stack direction="column" spacing={2} sx={{ mt: 'auto' }}>
                  <Button
                    variant="contained"
                    size="large"
                    onClick={handleProcessarRelatorio}
                    disabled={loading || !relatorioBruto.trim()}
                    sx={{
                      borderRadius: 2,
                      py: 1.5,
                      background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                      '&:hover': {
                        background: `linear-gradient(45deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`
                      }
                    }}
                  >
                    {loading ? (
                      <CircularProgress size={20} color="inherit" />
                    ) : (
                      <>
                        <RobotIcon sx={{ mr: 1 }} />
                        Processar com IA
                      </>
                    )}
                  </Button>

                  <Button
                    variant="outlined"
                    startIcon={<ClearIcon />}
                    onClick={handleLimparCampos}
                    disabled={loading}
                    sx={{ borderRadius: 2 }}
                  >
                    Limpar Campos
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </Card>

          {/* Coluna Direita - Relatório Corrigido */}
          <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[3], height: 'fit-content' }}>
            <CardHeader
              title={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <RobotIcon color="secondary" />
                  <Typography variant="h6" fontWeight={600}>
                    2. Relatório Corrigido
                  </Typography>
                </Box>
              }
              sx={{
                backgroundColor: alpha(theme.palette.secondary.main, 0.05),
                borderBottom: `1px solid ${theme.palette.divider}`
              }}
            />
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 2 }}>
                <TextField
                  label="Resultado da Análise"
                  multiline
                  rows={18}
                  value={relatorioCorrigido}
                  placeholder="O resultado da análise aparecerá aqui..."
                  fullWidth
                  variant="outlined"
                  InputProps={{ readOnly: true }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      fontFamily: 'monospace',
                      backgroundColor: alpha(theme.palette.background.default, 0.5)
                    }
                  }}
                />

                {relatorioCorrigido && (
                  <Stack direction="row" spacing={2} sx={{ mt: 'auto' }}>
                    <Button
                      variant="contained"
                      color="info"
                      startIcon={copied ? <CheckIcon /> : <CopyIcon />}
                      onClick={handleCopiarResultado}
                      fullWidth
                      sx={{ borderRadius: 2 }}
                    >
                      {copied ? 'Copiado!' : 'Copiar'}
                    </Button>

                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<ExportIcon />}
                      onClick={handleExportarOcorrencia}
                      fullWidth
                      sx={{ borderRadius: 2 }}
                    >
                      Exportar para Ocorrência
                    </Button>
                  </Stack>
                )}
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Snackbar para feedback de cópia */}
      <Snackbar
        open={copied}
        autoHideDuration={2000}
        onClose={() => setCopied(false)}
        message="Relatório copiado para a área de transferência!"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
};

export default AnalisadorPage; 