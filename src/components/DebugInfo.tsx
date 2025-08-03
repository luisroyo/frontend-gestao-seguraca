import React from 'react';
import { useAppSelector } from '../hooks/useAppSelector';

const DebugInfo: React.FC = () => {
    const auth = useAppSelector((state) => state.auth);
    const token = localStorage.getItem('access_token');
    const user = localStorage.getItem('user');

    return (
        <div style={{
            position: 'fixed',
            top: '10px',
            right: '10px',
            background: 'rgba(0,0,0,0.8)',
            color: 'white',
            padding: '10px',
            borderRadius: '5px',
            fontSize: '12px',
            zIndex: 9999,
            maxWidth: '300px'
        }}>
            <h4>Debug Info</h4>
            <div>Token: {token ? 'Presente' : 'Ausente'}</div>
            <div>User LocalStorage: {user ? 'Presente' : 'Ausente'}</div>
            <div>isAuthenticated: {auth.isAuthenticated ? 'Sim' : 'Não'}</div>
            <div>Loading: {auth.loading ? 'Sim' : 'Não'}</div>
            <div>User State: {auth.user ? 'Presente' : 'Ausente'}</div>
            <div>Error: {auth.error || 'Nenhum'}</div>
        </div>
    );
};

export default DebugInfo; 