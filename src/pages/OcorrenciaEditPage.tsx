import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Alert,
  Stack,
  useTheme,
  alpha,
  Chip,
  Divider,
  IconButton,
  InputAdornment
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  LocationOn as LocationIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  Description as DescriptionIcon,
  Build as BuildIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import LoadingSpinner from '../components/LoadingSpinner';
import { ocorrenciaService, userService } from '../services/api';
import type { Ocorrencia, User, OcorrenciaTipo, Condominio } from '../types';

const OcorrenciaEditPage: React.FC = () => {
  const theme = useTheme();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const isNewOcorrencia = !id;
  const [ocorrencia, setOcorrencia] = useState<Ocorrencia | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [tipos, setTipos] = useState<OcorrenciaTipo[]>([]);
  const [condominios, setCondominios] = useState<Condominio[]>([]);

  // Form data
  const [formData, setFormData] = useState({
    condominio_id: '',
    supervisor_id: '',
    data_hora_ocorrencia: '',
    turno: '',
    tipo_id: '',
    status: '',
    endereco: '',
    colaboradores: [] as string[],
    orgaos_publicos: [] as string[]
  });

  // Relatório final
  const [relatorioFinal, setRelatorioFinal] = useState({
    relato: '',
    acoes_realizadas: '',
    responsavel: ''
  });

  useEffect(() => {
    if (id) {
      loadOcorrencia(parseInt(id));
    } else {
      // Nova ocorrência - verificar dados do analisador
      const dadosAnalisador = location.state;

      // Verificar localStorage para dados do analisador (padrão do template original)
      const relatorioProcessado = localStorage.getItem('novoRelatorioProcessado');
      const dadosExtraidosIA = localStorage.getItem('dadosExtraidosIA');

      if (relatorioProcessado) {
        console.log('Relatório processado encontrado no localStorage:', relatorioProcessado);
        setRelatorioFinal({
          relato: relatorioProcessado,
          acoes_realizadas: '',
          responsavel: ''
        });

        // Limpar localStorage após usar
        localStorage.removeItem('novoRelatorioProcessado');
      }

      if (dadosExtraidosIA) {
        try {
          const dadosIA = JSON.parse(dadosExtraidosIA);
          console.log('Dados extraídos pela IA:', dadosIA);

          // Preencher formulário com dados extraídos pela IA
          if (dadosIA.data_hora_ocorrencia) {
            setFormData(prev => ({
              ...prev,
              data_hora_ocorrencia: dadosIA.data_hora_ocorrencia
            }));
          }

          if (dadosIA.turno) {
            setFormData(prev => ({
              ...prev,
              turno: dadosIA.turno
            }));
          }

          if (dadosIA.endereco_especifico) {
            setFormData(prev => ({
              ...prev,
              endereco: dadosIA.endereco_especifico
            }));
          }

          if (dadosIA.condominio_id) {
            setFormData(prev => ({
              ...prev,
              condominio_id: dadosIA.condominio_id.toString()
            }));
          }

          if (dadosIA.ocorrencia_tipo_id) {
            setFormData(prev => ({
              ...prev,
              tipo_id: dadosIA.ocorrencia_tipo_id.toString()
            }));
          }

          if (dadosIA.colaboradores_envolvidos && Array.isArray(dadosIA.colaboradores_envolvidos)) {
            setFormData(prev => ({
              ...prev,
              colaboradores: dadosIA.colaboradores_envolvidos.map((id: number) => id.toString())
            }));
          }

          // Limpar localStorage após usar
          localStorage.removeItem('dadosExtraidosIA');
        } catch (error) {
          console.error('Erro ao processar dados extraídos pela IA:', error);
        }
      }

      // Também verificar dados passados via state (fallback)
      if (dadosAnalisador) {
        console.log('Dados recebidos via state:', dadosAnalisador);

        if (dadosAnalisador.relatorio_final && !relatorioProcessado) {
          setRelatorioFinal({
            relato: dadosAnalisador.relatorio_final,
            acoes_realizadas: '',
            responsavel: ''
          });
        }

        if (dadosAnalisador.data_hora_ocorrencia && !dadosExtraidosIA) {
          setFormData(prev => ({
            ...prev,
            data_hora_ocorrencia: dadosAnalisador.data_hora_ocorrencia
          }));
        }

        if (dadosAnalisador.turno) {
          setFormData(prev => ({
            ...prev,
            turno: dadosAnalisador.turno
          }));
        }

        if (dadosAnalisador.endereco_especifico) {
          setFormData(prev => ({
            ...prev,
            endereco: dadosAnalisador.endereco_especifico
          }));
        }

        if (dadosAnalisador.condominio_id) {
          setFormData(prev => ({
            ...prev,
            condominio_id: dadosAnalisador.condominio_id.toString()
          }));
        }

        if (dadosAnalisador.ocorrencia_tipo_id) {
          setFormData(prev => ({
            ...prev,
            tipo_id: dadosAnalisador.ocorrencia_tipo_id.toString()
          }));
        }
      }

      setLoading(false);
    }
  }, [id, location.state]);

  useEffect(() => {
    loadFormData();
  }, []);

  const loadOcorrencia = async (ocorrenciaId: number) => {
    try {
      setLoading(true);
      setError(null);
      const data = await ocorrenciaService.getById(ocorrenciaId);
      setOcorrencia(data);

      // Preencher formulário com dados atuais
      setFormData({
        condominio_id: data.condominio_id?.toString() || '',
        supervisor_id: data.supervisor_id?.toString() || '',
        data_hora_ocorrencia: data.data_hora_ocorrencia ? format(new Date(data.data_hora_ocorrencia), 'dd/MM/yyyy HH:mm') : '',
        turno: data.turno || '',
        tipo_id: data.ocorrencia_tipo_id?.toString() || '',
        status: data.status || '',
        endereco: data.endereco || '',
        colaboradores: data.colaboradores || [],
        orgaos_publicos: data.orgaos_publicos || []
      });

      // Preencher relatório final
      setRelatorioFinal({
        relato: data.descricao || '',
        acoes_realizadas: data.acoes_realizadas || '',
        responsavel: data.registrado_por || ''
      });
    } catch (error) {
      console.error('Erro ao carregar ocorrência:', error);
      setError('Erro ao carregar detalhes da ocorrência. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const loadFormData = async () => {
    try {
      const [usersData, tiposData, condominiosData] = await Promise.all([
        userService.list(),
        ocorrenciaService.getTipos(),
        ocorrenciaService.getCondominios()
      ]);

      // Ajustar para a estrutura correta retornada pelas APIs
      const users = Array.isArray(usersData) ? usersData : ((usersData as any)?.users || []);
      const tipos = Array.isArray(tiposData) ? tiposData : ((tiposData as any)?.tipos || []);
      const condominios = Array.isArray(condominiosData) ? condominiosData : ((condominiosData as any)?.condominios || []);

      setUsers(users);
      setTipos(tipos);
      setCondominios(condominios);
    } catch (error) {
      console.error('Erro ao carregar dados do formulário:', error);
    }
  };

  const handleInputChange = (field: string, value: string | string[]) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleRelatorioChange = (field: string, value: string) => {
    setRelatorioFinal(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddColaborador = (colaborador: string) => {
    if (colaborador && !formData.colaboradores.includes(colaborador)) {
      setFormData(prev => ({
        ...prev,
        colaboradores: [...prev.colaboradores, colaborador]
      }));
    }
  };

  const handleRemoveColaborador = (colaborador: string) => {
    setFormData(prev => ({
      ...prev,
      colaboradores: prev.colaboradores.filter(c => c !== colaborador)
    }));
  };

  const handleSave = async () => {
    if (!isNewOcorrencia && !ocorrencia) return;

    try {
      setSaving(true);
      setError(null);

      const dadosOcorrencia = {
        condominio_id: formData.condominio_id ? parseInt(formData.condominio_id) : undefined,
        supervisor_id: formData.supervisor_id ? parseInt(formData.supervisor_id) : undefined,
        data_hora_ocorrencia: formData.data_hora_ocorrencia,
        turno: formData.turno,
        ocorrencia_tipo_id: formData.tipo_id ? parseInt(formData.tipo_id) : undefined,
        status: formData.status || 'Registrada',
        endereco_especifico: formData.endereco,
        colaboradores: formData.colaboradores,
        orgaos_publicos: formData.orgaos_publicos,
        relatorio_final: relatorioFinal.relato
      };

      if (isNewOcorrencia) {
        // Criar nova ocorrência
        const response = await ocorrenciaService.create(dadosOcorrencia);
        navigate(`/ocorrencias/${response.ocorrencia_id}`);
      } else {
        // Atualizar ocorrência existente
        await ocorrenciaService.update(ocorrencia!.id, dadosOcorrencia);
        navigate(`/ocorrencias/${ocorrencia!.id}`);
      }
    } catch (error) {
      console.error('Erro ao salvar ocorrência:', error);
      setError('Erro ao salvar ocorrência. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate(isNewOcorrencia ? '/ocorrencias' : `/ocorrencias/${id}`);
  };

  if (loading) {
    return <LoadingSpinner message="Carregando ocorrência..." size="large" />;
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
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

  // Para edição, verificar se a ocorrência foi carregada
  if (!isNewOcorrencia && !ocorrencia) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          Ocorrência não encontrada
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
    <Box sx={{ p: 3, backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 600, color: theme.palette.primary.main }}>
            {isNewOcorrencia ? 'Nova Ocorrência' : `Editar Ocorrência #${ocorrencia?.id}`}
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(isNewOcorrencia ? '/ocorrencias' : `/ocorrencias/${ocorrencia?.id}`)}
        >
          {isNewOcorrencia ? 'Voltar ao Histórico' : 'Voltar aos Detalhes'}
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Painel Esquerdo - Formulário */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 2, boxShadow: 2 }}>
            <CardContent sx={{ p: 3 }}>
              {/* Contexto da Ocorrência */}
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: theme.palette.primary.main }}>
                Contexto da Ocorrência
              </Typography>

              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>CONDOMÍNIO</InputLabel>
                    <Select
                      value={formData.condominio_id}
                      onChange={(e) => handleInputChange('condominio_id', e.target.value)}
                      label="CONDOMÍNIO"
                    >
                      {condominios.map((condominio) => (
                        <MenuItem key={condominio.id} value={condominio.id}>
                          {condominio.nome}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>SUPERVISOR</InputLabel>
                    <Select
                      value={formData.supervisor_id}
                      onChange={(e) => handleInputChange('supervisor_id', e.target.value)}
                      label="SUPERVISOR"
                    >
                      {users.filter((user: any) => user.is_supervisor === true).map((user) => (
                        <MenuItem key={user.id} value={user.id}>
                          {user.username}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    label="DATA E HORA DA OCORRÊNCIA"
                    value={formData.data_hora_ocorrencia}
                    onChange={(e) => handleInputChange('data_hora_ocorrencia', e.target.value)}
                    fullWidth
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <CalendarIcon />
                        </InputAdornment>
                      ),
                    }}
                    placeholder="dd/mm/aaaa hh:mm"
                  />
                </Grid>

                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>TURNO</InputLabel>
                    <Select
                      value={formData.turno}
                      onChange={(e) => handleInputChange('turno', e.target.value)}
                      label="TURNO"
                    >
                      <MenuItem value="Manhã">Manhã</MenuItem>
                      <MenuItem value="Tarde">Tarde</MenuItem>
                      <MenuItem value="Noturno">Noturno</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />

              {/* Detalhes do Registro */}
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: theme.palette.primary.main }}>
                Detalhes do Registro
              </Typography>

              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>TIPO DA OCORRÊNCIA</InputLabel>
                    <Select
                      value={formData.tipo_id}
                      onChange={(e) => handleInputChange('tipo_id', e.target.value)}
                      label="TIPO DA OCORRÊNCIA"
                    >
                      {tipos.map((tipo) => (
                        <MenuItem key={tipo.id} value={tipo.id}>
                          {tipo.nome}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>STATUS</InputLabel>
                    <Select
                      value={formData.status}
                      onChange={(e) => handleInputChange('status', e.target.value)}
                      label="STATUS"
                    >
                      <MenuItem value="Registrada">Registrada</MenuItem>
                      <MenuItem value="Em andamento">Em andamento</MenuItem>
                      <MenuItem value="Concluída">Concluída</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    label="ENDEREÇO ESPECÍFICO (OPCIONAL)"
                    value={formData.endereco}
                    onChange={(e) => handleInputChange('endereco', e.target.value)}
                    fullWidth
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LocationIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                {/* Colaboradores Envolvidos */}
                <Grid item xs={12}>
                  <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                    COLABORADORES ENVOLVIDOS
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                    {formData.colaboradores.map((colaborador, index) => (
                      <Chip
                        key={index}
                        label={colaborador}
                        onDelete={() => handleRemoveColaborador(colaborador)}
                        deleteIcon={<CloseIcon />}
                        color="primary"
                        variant="outlined"
                      />
                    ))}
                  </Box>
                  <TextField
                    placeholder="Adicionar colaborador..."
                    fullWidth
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        const input = e.target as HTMLInputElement;
                        handleAddColaborador(input.value);
                        input.value = '';
                      }
                    }}
                  />
                </Grid>

                {/* Órgãos Públicos */}
                <Grid item xs={12}>
                  <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                    ÓRGÃOS PÚBLICOS ACIONADOS
                  </Typography>
                  <TextField
                    placeholder="Selecione um ou mais órgãos"
                    fullWidth
                    multiline
                    rows={2}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Painel Direito - Relatório Final */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 2, boxShadow: 2, height: 'fit-content' }}>
            <CardContent sx={{ p: 0 }}>
              {/* Header do Relatório */}
              <Box sx={{
                backgroundColor: theme.palette.primary.main,
                color: 'white',
                p: 2,
                borderRadius: '8px 8px 0 0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <DescriptionIcon sx={{ mr: 1 }} />
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Relatório Final Oficial
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  startIcon={<BuildIcon />}
                  sx={{
                    backgroundColor: alpha(theme.palette.primary.light, 0.8),
                    '&:hover': { backgroundColor: alpha(theme.palette.primary.light, 0.9) }
                  }}
                >
                  Analisar e Preencher
                </Button>
              </Box>

              <Box sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  RELATÓRIO FINAL
                </Typography>

                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Data: {formData.data_hora_ocorrencia.split(' ')[0] || 'N/A'}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Hora: {formData.data_hora_ocorrencia.split(' ')[1] || 'N/A'}</Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">
                      Local: {formData.endereco || 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">
                      Ocorrência: {tipos.find(t => t.id.toString() === formData.tipo_id)?.nome || 'N/A'}
                    </Typography>
                  </Grid>
                </Grid>

                <TextField
                  label="Relato:"
                  value={relatorioFinal.relato}
                  onChange={(e) => handleRelatorioChange('relato', e.target.value)}
                  fullWidth
                  multiline
                  rows={4}
                  sx={{ mb: 2 }}
                />

                <TextField
                  label="Ações Realizadas:"
                  value={relatorioFinal.acoes_realizadas}
                  onChange={(e) => handleRelatorioChange('acoes_realizadas', e.target.value)}
                  fullWidth
                  sx={{ mb: 2 }}
                />

                <Typography variant="body2" color="text.secondary">
                  Responsável pelo registro: {relatorioFinal.responsavel || 'N/A'}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Botões de Ação */}
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 4 }}>
        <Button
          variant="outlined"
          startIcon={<CancelIcon />}
          onClick={handleCancel}
          disabled={saving}
          sx={{
            px: 4,
            py: 1.5,
            backgroundColor: theme.palette.secondary.main,
            color: 'white',
            borderColor: theme.palette.secondary.main,
            '&:hover': {
              backgroundColor: theme.palette.secondary.dark,
              borderColor: theme.palette.secondary.dark
            }
          }}
        >
          Cancelar
        </Button>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={handleSave}
          disabled={saving}
          sx={{
            px: 4,
            py: 1.5,
            backgroundColor: theme.palette.primary.main,
            '&:hover': {
              backgroundColor: theme.palette.primary.dark
            }
          }}
        >
          {saving ? 'Salvando...' : 'Salvar Alterações'}
        </Button>
      </Box>
    </Box>
  );
};

export default OcorrenciaEditPage; 