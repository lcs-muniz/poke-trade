import { Routes, Route, Navigate } from 'react-router-dom';
import Home from '../pages/Home';
import Login from '../pages/Login';
import Layout from '../components/Layout';
import Perfil from '../pages/Perfil';

export default function AppRoutes() {
  return (
  <Routes>
    <Route element={<Layout />}>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/perfil" element={<Perfil />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
</Routes>
  );
}