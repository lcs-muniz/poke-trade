// api para buscar cartas do pokemon TCG, usado no frontend

import axios from 'axios';

const tcgApi = axios.create({
  baseURL: 'https://api.pokemontcg.io/v2',
});

export const buscarCartasPorNome = async (nome, limite = 8) => {
  if (!nome || !nome.trim()) return [];

  const response = await tcgApi.get('/cards', {
    params: {
      q: `name:"${nome.trim()}*"`,
      pageSize: limite,
    },
  });

  // já devolve os dados mapeados nos exatos nomes das colunas do banco
  return (response.data.data || []).map((carta) => ({
    api_carta_id: carta.id,
    nome_carta: carta.name,
    colecao: carta.set?.name || 'Desconhecida',
    imagem_oficial_url: carta.images?.small || '',
  }));
};