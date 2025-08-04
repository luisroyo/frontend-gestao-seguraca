import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { store } from './store';
import { getTheme } from './utils/theme';
import { useAppSelector } from './hooks/useAppSelector';

// Componentes
import Layout from './components/Layout/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import AnalisadorPage from './pages/AnalisadorPage';
import OcorrenciasPage from './pages/OcorrenciasPage';
import OcorrenciaDetailsPage from './pages/OcorrenciaDetailsPage';
import OcorrenciaEditPage from './pages/OcorrenciaEditPage';
import RondasPage from './pages/RondasPage';
import TestJwtPage from './pages/TestJwtPage';
import TestApiPage from './pages/TestApiPage';
import AuthDebugPage from './pages/AuthDebugPage';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';

// Componente principal da aplicação
const AppContent: React.FC = () => {
  const theme = useAppSelector((state) => state.ui.theme);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  return (
    <ThemeProvider theme={getTheme(theme)}>
      <CssBaseline />
      <Router>
        <Routes>
          {/* Rotas públicas */}
          <Route path="/login" element={
            isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />
          } />
          <Route path="/register" element={
            isAuthenticated ? <Navigate to="/dashboard" replace /> : <RegisterPage />
          } />

          {/* Rotas protegidas */}
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="analisador" element={<AnalisadorPage />} />
            <Route path="ocorrencias" element={<OcorrenciasPage />} />
            <Route path="ocorrencias/nova" element={<OcorrenciaEditPage />} />
            <Route path="ocorrencias/:id/editar" element={<OcorrenciaEditPage />} />
            <Route path="ocorrencias/:id" element={<OcorrenciaDetailsPage />} />
            <Route path="rondas" element={<RondasPage />} />
            <Route path="test-jwt" element={<TestJwtPage />} />
            <Route path="test-api" element={<TestApiPage />} />
            <Route path="auth-debug" element={<AuthDebugPage />} />
          </Route>

          {/* Rota 404 */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>

      {/* Toast notifications */}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={theme}
      />
    </ThemeProvider>
  );
};

// Componente principal com Provider do Redux
const App: React.FC = () => {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
};

export default App;
