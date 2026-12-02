import api from './api';

export const authService = {
  async login(email, senha) {
    try {
      const res = await api.post('/auth/login', { email, senha });
      return res.data;
    } catch (err) {
      if (err.response?.status === 404) {
        const fallback = await api.post('/login', { email, senha });
        return fallback.data;
      }
      throw err;
    }
  },

  async loginGoogle(credential) {
    const res = await api.post('/auth/google', { credential });
    return res.data;
  },

  async cadastrar(dadosUsuario) {
    const res = await api.post('/usuarios', dadosUsuario);
    return res.data;
  },

  async atualizarPerfil(usuarioId, dadosPerfil) {
    const res = await api.patch(`/usuarios/${usuarioId}`, dadosPerfil);
    return res.data;
  },

  async buscarPorId(usuarioId) {
    const res = await api.get(`/usuarios/${usuarioId}`);
    return res.data;
  },
  
  async excluirConta(usuarioId) {
    const res = await api.delete(`/usuarios/${usuarioId}`);
    return res.data;
  }
};