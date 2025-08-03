import { api } from '../services/api';

export const testApiConnection = async () => {
    try {
        console.log('Testando conexão com a API...');
        const response = await api.get('/health');
        console.log('API conectada com sucesso:', response.data);
        return true;
    } catch (error) {
        console.error('Erro ao conectar com a API:', error);
        return false;
    }
};

export const testAuthEndpoint = async () => {
    try {
        console.log('Testando endpoint de autenticação...');
        const response = await api.get('/auth/profile');
        console.log('Endpoint de auth funcionando:', response.data);
        return true;
    } catch (error) {
        console.error('Erro no endpoint de auth:', error);
        return false;
    }
}; 