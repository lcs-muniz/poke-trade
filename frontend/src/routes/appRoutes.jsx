import { Routes, Route, Navigate } from 'react-router-dom';
import App from '../App';
import Login from '../pages/Login';
import Layout from '../components/Layout';

export default function AppRoutes() {
  return (
  <Routes>
    <Route element={<Layout />}>
      <Route path="/" element={<App />} />
      <Route path="/login" element={<Login />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
</Routes>
  );
}