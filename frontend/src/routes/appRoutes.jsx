import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import ProtectedRoute from './ProtectedRoutes';
import LoadingScreen from '../components/common/LoadingScreen';

const VitrinePage = lazy(() => import('../pages/Vitrine/VitrinePage'));
const ColecaoPage = lazy(() => import('../pages/Colecao/ColecaoPage'));
const PropostasPage = lazy(() => import('../pages/Propostas/PropostasPage'));
const PerfilPage = lazy(() => import('../pages/Perfil/PerfilPage'));
const LoginPage = lazy(() => import('../pages/Login/LoginPage'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<LoadingScreen mensagem="Carregando página..." />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<AppLayout />}>
          <Route path="/" element={<VitrinePage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/colecao" element={<ColecaoPage />} />
            <Route path="/propostas" element={<PropostasPage />} />
            <Route path="/perfil" element={<PerfilPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}