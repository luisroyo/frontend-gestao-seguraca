import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import { fetchDashboardStats, fetchRecentOcorrencias, fetchRecentRondas } from '../store/slices/dashboardSlice';
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    Avatar,
    Chip,
    List,
    ListItem,
    ListItemText,
    ListItemAvatar,
    Divider,
    useTheme,
    alpha,
    Paper,
    Stack
} from '@mui/material';
import {
    TrendingUp as TrendingUpIcon,
    Report as ReportIcon,
    Security as SecurityIcon,
    Business as BusinessIcon,
    Schedule as ScheduleIcon,
    Timeline as TimelineIcon,
    LocationOn as LocationIcon,
    AccessTime as TimeIcon,
    Person as PersonIcon
} from '@mui/icons-material';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import LoadingSpinner from '../components/LoadingSpinner';
import type { RecentOcorrencia, RecentRonda } from '../types';

const DashboardPage: React.FC = () => {
    const theme = useTheme();
    const dispatch = useAppDispatch();
    const { stats, recentOcorrencias, recentRondas, loading, error } = useAppSelector((state) => state.dashboard);

    useEffect(() => {
        dispatch(fetchDashboardStats());
        dispatch(fetchRecentOcorrencias());
        dispatch(fetchRecentRondas());
    }, [dispatch]);

    const getStatusColor = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'finalizada': return 'success';
            case 'em andamento': return 'warning';
            case 'registrada': return 'info';
            case 'pendente': return 'info';
            case 'cancelada': return 'error';
            default: return 'default';
        }
    };

    const formatDate = (dateString: string) => {
        try {
            return format(new Date(dateString), 'dd/MM/yyyy HH:mm', { locale: ptBR });
        } catch {
            return dateString;
        }
    };

    if (loading) {
        return <LoadingSpinner message="Carregando dashboard..." size="large" />;
    }

    if (error) {
        return (
            <Box sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="h6" color="error">
                    Erro ao carregar dashboard: {error}
                </Typography>
            </Box>
        );
    }

    const safeRecentOcorrencias = Array.isArray(recentOcorrencias) ? recentOcorrencias : [];
    const safeRecentRondas = Array.isArray(recentRondas) ? recentRondas : [];

    return (
        <Box sx={{ p: 3 }}>
            {/* Header */}
            <Box sx={{ mb: 4 }}>
                <Typography variant="h3" component="h1" sx={{
                    fontWeight: 700,
                    background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    mb: 1
                }}>
                    Dashboard
                </Typography>
                <Typography variant="h6" color="text.secondary">
                    Visão geral do sistema de gestão de segurança
                </Typography>
            </Box>

            {/* Estatísticas */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{
                        borderRadius: 3,
                        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)}, ${alpha(theme.palette.primary.main, 0.05)})`,
                        border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`
                    }}>
                        <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <Avatar sx={{
                                    bgcolor: theme.palette.primary.main,
                                    mr: 2,
                                    width: 48,
                                    height: 48
                                }}>
                                    <ReportIcon />
                                </Avatar>
                                <Box>
                                    <Typography variant="h4" fontWeight={700} color="primary">
                                        {stats?.stats?.total_ocorrencias || 0}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Total de Ocorrências
                                    </Typography>
                                </Box>
                            </Box>
                            <Chip
                                label={`${stats?.stats?.ocorrencias_ultimo_mes || 0} este mês`}
                                size="small"
                                color="primary"
                                variant="outlined"
                            />
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{
                        borderRadius: 3,
                        background: `linear-gradient(135deg, ${alpha(theme.palette.secondary.main, 0.1)}, ${alpha(theme.palette.secondary.main, 0.05)})`,
                        border: `1px solid ${alpha(theme.palette.secondary.main, 0.2)}`
                    }}>
                        <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <Avatar sx={{
                                    bgcolor: theme.palette.secondary.main,
                                    mr: 2,
                                    width: 48,
                                    height: 48
                                }}>
                                    <SecurityIcon />
                                </Avatar>
                                <Box>
                                    <Typography variant="h4" fontWeight={700} color="secondary">
                                        {stats?.stats?.total_rondas || 0}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Total de Rondas
                                    </Typography>
                                </Box>
                            </Box>
                            <Chip
                                label={`${stats?.stats?.rondas_ultimo_mes || 0} este mês`}
                                size="small"
                                color="secondary"
                                variant="outlined"
                            />
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{
                        borderRadius: 3,
                        background: `linear-gradient(135deg, ${alpha(theme.palette.success.main, 0.1)}, ${alpha(theme.palette.success.main, 0.05)})`,
                        border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`
                    }}>
                        <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <Avatar sx={{
                                    bgcolor: theme.palette.success.main,
                                    mr: 2,
                                    width: 48,
                                    height: 48
                                }}>
                                    <BusinessIcon />
                                </Avatar>
                                <Box>
                                    <Typography variant="h4" fontWeight={700} color="success.main">
                                        {stats?.stats?.total_condominios || 0}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Condomínios
                                    </Typography>
                                </Box>
                            </Box>
                            <Chip
                                label="Ativos"
                                size="small"
                                color="success"
                                variant="outlined"
                            />
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{
                        borderRadius: 3,
                        background: `linear-gradient(135deg, ${alpha(theme.palette.warning.main, 0.1)}, ${alpha(theme.palette.warning.main, 0.05)})`,
                        border: `1px solid ${alpha(theme.palette.warning.main, 0.2)}`
                    }}>
                        <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <Avatar sx={{
                                    bgcolor: theme.palette.warning.main,
                                    mr: 2,
                                    width: 48,
                                    height: 48
                                }}>
                                    <ScheduleIcon />
                                </Avatar>
                                <Box>
                                    <Typography variant="h4" fontWeight={700} color="warning.main">
                                        {stats?.stats?.rondas_em_andamento || 0}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Rondas em Andamento
                                    </Typography>
                                </Box>
                            </Box>
                            <Chip
                                label="Tempo Real"
                                size="small"
                                color="warning"
                                variant="outlined"
                            />
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Conteúdo Principal */}
            <Grid container spacing={3}>
                {/* Ocorrências Recentes */}
                <Grid item xs={12} lg={6}>
                    <Card sx={{ borderRadius: 3, height: '100%' }}>
                        <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                                <ReportIcon color="primary" sx={{ mr: 1 }} />
                                <Typography variant="h6" fontWeight={600}>
                                    Ocorrências Recentes
                                </Typography>
                            </Box>

                            {safeRecentOcorrencias.length > 0 ? (
                                <List sx={{ p: 0 }}>
                                    {safeRecentOcorrencias.map((ocorrencia: RecentOcorrencia, index: number) => (
                                        <React.Fragment key={ocorrencia.id}>
                                            <ListItem sx={{ px: 0, py: 1.5 }}>
                                                <ListItemAvatar>
                                                    <Avatar sx={{
                                                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                                                        color: theme.palette.primary.main
                                                    }}>
                                                        <ReportIcon />
                                                    </Avatar>
                                                </ListItemAvatar>
                                                <ListItemText
                                                    primary={
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                                            <Typography variant="subtitle2" fontWeight={600}>
                                                                {ocorrencia.tipo}
                                                            </Typography>
                                                            <Chip
                                                                label={ocorrencia.status || 'Registrada'}
                                                                size="small"
                                                                color={getStatusColor(ocorrencia.status) as any}
                                                                variant="outlined"
                                                            />
                                                        </Box>
                                                    }
                                                    secondary={
                                                        <Box component="div">
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                                                <LocationIcon fontSize="small" color="action" />
                                                                <Typography component="span" variant="body2" color="text.secondary">
                                                                    {ocorrencia.condominio}
                                                                </Typography>
                                                            </Box>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                                                <TimeIcon fontSize="small" color="action" />
                                                                <Typography component="span" variant="body2" color="text.secondary">
                                                                    {formatDate(ocorrencia.data)}
                                                                </Typography>
                                                            </Box>
                                                            <Typography component="span" variant="body2" color="text.secondary">
                                                                {ocorrencia.descricao}
                                                            </Typography>
                                                        </Box>
                                                    }
                                                />
                                            </ListItem>
                                            {index < safeRecentOcorrencias.length - 1 && <Divider />}
                                        </React.Fragment>
                                    ))}
                                </List>
                            ) : (
                                <Box sx={{ textAlign: 'center', py: 4 }}>
                                    <ReportIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                                    <Typography variant="body1" color="text.secondary">
                                        Nenhuma ocorrência recente
                                    </Typography>
                                </Box>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                {/* Rondas Recentes */}
                <Grid item xs={12} lg={6}>
                    <Card sx={{ borderRadius: 3, height: '100%' }}>
                        <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                                <SecurityIcon color="secondary" sx={{ mr: 1 }} />
                                <Typography variant="h6" fontWeight={600}>
                                    Rondas Recentes
                                </Typography>
                            </Box>

                            {safeRecentRondas.length > 0 ? (
                                <List sx={{ p: 0 }}>
                                    {safeRecentRondas.map((ronda: RecentRonda, index: number) => (
                                        <React.Fragment key={ronda.id}>
                                            <ListItem sx={{ px: 0, py: 1.5 }}>
                                                <ListItemAvatar>
                                                    <Avatar sx={{
                                                        bgcolor: alpha(theme.palette.secondary.main, 0.1),
                                                        color: theme.palette.secondary.main
                                                    }}>
                                                        <SecurityIcon />
                                                    </Avatar>
                                                </ListItemAvatar>
                                                <ListItemText
                                                    primary={
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                                            <Typography variant="subtitle2" fontWeight={600}>
                                                                {ronda.condominio}
                                                            </Typography>
                                                            <Chip
                                                                label={ronda.status}
                                                                size="small"
                                                                color={getStatusColor(ronda.status) as any}
                                                                variant="outlined"
                                                            />
                                                        </Box>
                                                    }
                                                    secondary={
                                                        <Box component="div">
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                                                <TimeIcon fontSize="small" color="action" />
                                                                <Typography component="span" variant="body2" color="text.secondary">
                                                                    {ronda.data_plantao}
                                                                </Typography>
                                                            </Box>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                                                <ScheduleIcon fontSize="small" color="action" />
                                                                <Typography component="span" variant="body2" color="text.secondary">
                                                                    {ronda.escala_plantao}
                                                                </Typography>
                                                            </Box>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                <TrendingUpIcon fontSize="small" color="action" />
                                                                <Typography component="span" variant="body2" color="text.secondary">
                                                                    {ronda.total_rondas} rondas realizadas
                                                                </Typography>
                                                            </Box>
                                                        </Stack>
                                                    }
                                                />
                                            </ListItem>
                                            {index < safeRecentRondas.length - 1 && <Divider />}
                                        </React.Fragment>
                                    ))}
                                </List>
                            ) : (
                                <Box sx={{ textAlign: 'center', py: 4 }}>
                                    <SecurityIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                                    <Typography variant="body1" color="text.secondary">
                                        Nenhuma ronda recente
                                    </Typography>
                                </Box>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default DashboardPage; 