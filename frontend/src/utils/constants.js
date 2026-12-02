export const UFS_BRASIL = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

export const OPCOES_PADRAO = {
  estados: ['Nova (M)', 'Quase Nova (NM)', 'Jogada (MP)', 'Muito Jogada (HP)', 'Danificada (DM)'],
  tipos_negociacao: ['troca', 'venda', 'ambos']
};

export const LABEL_NEGOCIACAO = {
  troca: 'Troca',
  venda: 'Venda',
  ambos: 'Troca / Venda'
};

export const getClasseCondicao = (estado = '') => {
  if (estado.includes('(M)')) return 'pt-cond-pill m';
  if (estado.includes('(NM)')) return 'pt-cond-pill nm';
  if (estado.includes('(MP)')) return 'pt-cond-pill mp';
  return 'pt-cond-pill hp';
};

export const extrairSiglaCondicao = (estado = '') => {
  const match = estado.match(/\(([^)]+)\)/);
  return match ? match[1] : estado;
};