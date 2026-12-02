import api from './api';
import { OPCOES_PADRAO } from '../utils/constants';

export const cartaService = {
  async obterOpcoes() {
    try {
      const res = await api.get('/cartas/opcoes');
      if (res.data?.estados && res.data?.tipos_negociacao) {
        return res.data;
      }
      return OPCOES_PADRAO;
    } catch {
      return OPCOES_PADRAO;
    }
  },

  async listarVitrine(filtros = {}) {
    const params = {};
    if (filtros.nome?.trim()) params.nome = filtros.nome.trim();
    if (filtros.estado) params.estado = filtros.estado;
    if (filtros.tipo_negociacao) params.tipo_negociacao = filtros.tipo_negociacao;
    if (filtros.cidade?.trim()) params.cidade = filtros.cidade.trim();
    if (filtros.uf) params.uf = filtros.uf;

    const res = await api.get('/cartas', { params });
    const lista = res.data?.data ?? res.data;
    return Array.isArray(lista) ? lista : [];
  },

  async listarMinhasCartas() {
    const res = await api.get('/cartas/minhas');
    const lista = res.data?.data ?? res.data;
    return Array.isArray(lista) ? lista : [];
  },

  async buscarNoCatalogoExterno(nome) {
    const res = await api.get('/cartas/buscar-externa', {
      params: { nome: nome.trim() }
    });
    const lista = res.data?.data ?? res.data;
    return Array.isArray(lista) ? lista : [];
  },

  async criarAnuncio(payload, arquivos = []) {
    if (arquivos.length > 0) {
      const formData = new FormData();

      Object.entries(payload).forEach(([chave, valor]) => {
        if (valor !== undefined && valor !== null && valor !== '') {
          formData.append(chave, String(valor));
        }
      });

      arquivos.forEach((file) => {
        formData.append('midias', file);
      });

      const res = await api.post('/cartas', formData, { timeout: 60000 });
      return res.data;
    }

    const res = await api.post('/cartas', payload);
    return res.data;
  },

  async marcarComoTrocada(cartaId) {
    const res = await api.patch(`/cartas/${cartaId}/trocada`);
    return res.data;
  },

  async atualizarAnuncio(cartaId, payload) {
    const res = await api.put(`/cartas/${cartaId}`, payload);
    return res.data;
  },
  
  async removerAnuncio(cartaId) {
    const res = await api.delete(`/cartas/${cartaId}`);
    return res.data;
  }
  
};