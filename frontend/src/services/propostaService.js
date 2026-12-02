import api from './api';

export const propostaService = {
  async enviarProposta(payload) {
    const res = await api.post('/propostas', payload);
    return res.data;
  },

  async listarRecebidas() {
    const res = await api.get('/propostas/recebidas');
    return Array.isArray(res.data) ? res.data : res.data?.data || [];
  },

  async listarEnviadas() {
    const res = await api.get('/propostas/enviadas');
    return Array.isArray(res.data) ? res.data : res.data?.data || [];
  },

  async responderProposta(id, status) {
    const res = await api.patch(`/propostas/${id}/responder`, { status });
    return res.data;
  },

  async cancelarProposta(id) {
    const res = await api.patch(`/propostas/${id}/cancelar`);
    return res.data;
  }
};