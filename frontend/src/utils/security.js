const STORAGE_TOKEN_KEY = 'poketrade_token';
const STORAGE_USER_KEY = 'poketrade_user';

export const sanitizarUsuarioParaSessao = (usuario) => {
  if (!usuario || typeof usuario !== 'object') return null;

  return {
    id: usuario.id,
    nome: String(usuario.nome || '').trim(),
    email: String(usuario.email || '').trim(),
    cidade: usuario.cidade ? String(usuario.cidade).trim() : '',
    estado_uf: usuario.estado_uf ? String(usuario.estado_uf).trim().toUpperCase() : '',
    contato: usuario.contato ? String(usuario.contato).trim() : '',
    foto: sanitizarUrlImagem(usuario.foto)
  };
};

export const salvarSessaoSegura = (token, usuario) => {
  if (token && typeof token === 'string') {
    localStorage.setItem(STORAGE_TOKEN_KEY, token);
  }
  const usuarioLimpo = sanitizarUsuarioParaSessao(usuario);
  if (usuarioLimpo) {
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(usuarioLimpo));
  }
  return usuarioLimpo;
};

export const lerUsuarioSessao = () => {
  try {
    const bruto = localStorage.getItem(STORAGE_USER_KEY);
    if (!bruto) return null;
    return sanitizarUsuarioParaSessao(JSON.parse(bruto));
  } catch {
    limparSessao();
    return null;
  }
};

export const obterTokenSessao = () => {
  return localStorage.getItem(STORAGE_TOKEN_KEY);
};

export const limparSessao = () => {
  localStorage.removeItem(STORAGE_TOKEN_KEY);
  localStorage.removeItem(STORAGE_USER_KEY);
};

export const sanitizarUrlImagem = (url) => {
  if (!url || typeof url !== 'string') return '';
  const limpa = url.trim();
  try {
    const parsed = new URL(limpa);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return '';
  } catch {
    return '';
  }
};

export const montarLinkWhatsappSeguro = (carta) => {
  const telefone = String(carta?.usuario?.contato || '').replace(/\D/g, '');
  if (telefone.length < 10) return null;

  const numeroComDdi = telefone.startsWith('55') ? telefone : `55${telefone}`;
  const nomeDono = carta?.usuario?.nome || 'Treinador';
  const nomeCarta = carta?.nome_carta || 'carta';
  const estadoCarta = carta?.estado || '';

  const mensagem = encodeURIComponent(
    `Olá ${nomeDono}! Vi sua carta *${nomeCarta}* (${estadoCarta}) no PokéTrade e gostaria de negociar.`
  );

  return `https://wa.me/${numeroComDdi}?text=${mensagem}`;
};