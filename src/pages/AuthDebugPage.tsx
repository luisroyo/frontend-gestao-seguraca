import React from 'react';
import { useAppSelector } from '../hooks/useAppSelector';
import { clearAuthAndReload, getAuthData, isAuthenticated } from '../utils/authUtils';

const AuthDebugPage: React.FC = () => {
    const auth = useAppSelector((state) => state.auth);
    const { token, user } = getAuthData();

    return (
        <div style={{ padding: '20px', fontFamily: 'monospace' }}>
            <h1>Debug de Autenticação</h1>

            <h2>Estado do Redux:</h2>
            <pre>{JSON.stringify(auth, null, 2)}</pre>

            <h2>LocalStorage:</h2>
            <p><strong>Token:</strong> {token ? `${token.substring(0, 20)}...` : 'null'}</p>
            <p><strong>User:</strong> {user || 'null'}</p>

            <h2>Ações:</h2>
            <button
                onClick={clearAuthAndReload}
                style={{
                    padding: '10px 20px',
                    backgroundColor: '#ff4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                }}
            >
                Limpar Autenticação
            </button>

            <h2>Análise:</h2>
            <ul>
                <li>isAuthenticated (Redux): {auth.isAuthenticated ? 'true' : 'false'}</li>
                <li>isAuthenticated (Utils): {isAuthenticated() ? 'true' : 'false'}</li>
                <li>loading: {auth.loading ? 'true' : 'false'}</li>
                <li>hasToken: {token ? 'true' : 'false'}</li>
                <li>hasUser: {auth.user ? 'true' : 'false'}</li>
                <li>error: {auth.error || 'null'}</li>
            </ul>

            {auth.isAuthenticated && (
                <div style={{ backgroundColor: '#e8f5e8', padding: '10px', borderRadius: '4px' }}>
                    <strong>Usuário está autenticado!</strong> Por isso não está sendo redirecionado para o login.
                </div>
            )}

            {!auth.isAuthenticated && token && (
                <div style={{ backgroundColor: '#fff3cd', padding: '10px', borderRadius: '4px' }}>
                    <strong>Atenção:</strong> Há um token no localStorage mas o usuário não está autenticado.
                    Isso pode indicar um token inválido ou expirado.
                </div>
            )}
        </div>
    );
};

export default AuthDebugPage; 