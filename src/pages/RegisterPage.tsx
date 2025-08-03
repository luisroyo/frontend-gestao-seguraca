import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
    Box,
    Paper,
    TextField,
    Button,
    Typography,
    Link,
    CircularProgress,
    Alert
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '../hooks';
import { register } from '../store/slices/authSlice';

const schema = yup.object({
    username: yup.string().required('Nome de usuário é obrigatório').min(3, 'Mínimo 3 caracteres'),
    email: yup.string().email('Email inválido').required('Email é obrigatório'),
    password: yup.string().required('Senha é obrigatória').min(6, 'Mínimo 6 caracteres'),
    confirmPassword: yup.string()
        .oneOf([yup.ref('password')], 'Senhas devem ser iguais')
        .required('Confirmação de senha é obrigatória'),
}).required();

type RegisterFormData = yup.InferType<typeof schema>;

const RegisterPage: React.FC = () => {
    const dispatch = useAppDispatch();
    const { loading, error } = useAppSelector((state) => state.auth);

    const {
        register: registerField,
        handleSubmit,
        formState: { errors },
    } = useForm<RegisterFormData>({
        resolver: yupResolver(schema),
    });

    const onSubmit = async (data: RegisterFormData) => {
        try {
            const result = await dispatch(register({
                username: data.username,
                email: data.email,
                password: data.password,
            })).unwrap();

            toast.success('Registro realizado com sucesso!');
        } catch (error: any) {
            toast.error(error.message || 'Erro ao realizar registro');
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                p: 2,
            }}
        >
            <Paper
                elevation={8}
                sx={{
                    p: 4,
                    width: '100%',
                    maxWidth: 400,
                    borderRadius: 2,
                }}
            >
                <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ mb: 3 }}>
                    Criar Conta
                </Typography>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <form onSubmit={handleSubmit(onSubmit)}>
                    <TextField
                        {...registerField('username')}
                        label="Nome de Usuário"
                        fullWidth
                        margin="normal"
                        error={!!errors.username}
                        helperText={errors.username?.message}
                        disabled={loading}
                    />

                    <TextField
                        {...registerField('email')}
                        label="Email"
                        type="email"
                        fullWidth
                        margin="normal"
                        error={!!errors.email}
                        helperText={errors.email?.message}
                        disabled={loading}
                    />

                    <TextField
                        {...registerField('password')}
                        label="Senha"
                        type="password"
                        fullWidth
                        margin="normal"
                        error={!!errors.password}
                        helperText={errors.password?.message}
                        disabled={loading}
                    />

                    <TextField
                        {...registerField('confirmPassword')}
                        label="Confirmar Senha"
                        type="password"
                        fullWidth
                        margin="normal"
                        error={!!errors.confirmPassword}
                        helperText={errors.confirmPassword?.message}
                        disabled={loading}
                    />

                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        size="large"
                        disabled={loading}
                        sx={{ mt: 3, mb: 2 }}
                    >
                        {loading ? <CircularProgress size={24} /> : 'Criar Conta'}
                    </Button>

                    <Box textAlign="center">
                        <Typography variant="body2">
                            Já tem uma conta?{' '}
                            <Link component={RouterLink} to="/login" variant="body2">
                                Faça login
                            </Link>
                        </Typography>
                    </Box>
                </form>
            </Paper>
        </Box>
    );
};

export default RegisterPage; 