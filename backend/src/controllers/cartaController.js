const Carta = require('../models/Carta');
const cartaService = require('../services/cartaService');
const pokemonApiService = require('../services/pokemonApiService');
const s3Service = require('../services/s3Service');
const { asyncHandler } = require('../middlewares/errorHandler');

const listarOpcoes = (req, res) => {
  return res.status(200).json({
    estados: Carta.ESTADOS_CARTA,
    tipos_negociacao: Carta.TIPOS_NEGOCIACAO
  });
};

const buscarCartas = asyncHandler(async (req, res) => {
  const { nome, estado, cidade, uf, tipo_negociacao } = req.query;
  const cartas = await cartaService.obterTodasCartas({ nome, estado, cidade, uf, tipo_negociacao });
  return res.status(200).json({ data: cartas });
});

const buscarMinhasCartas = asyncHandler(async (req, res) => {
  const idUsuario = req.usuario?.id || req.params.usuarioId;
  const cartas = await cartaService.obterCartasPorUsuario(idUsuario);
  return res.status(200).json({ data: cartas });
});

const buscarCartaPorId = asyncHandler(async (req, res) => {
  const carta = await cartaService.buscarCartaPorId(req.params.id);
  return res.status(200).json(carta);
});

const criarCarta = asyncHandler(async (req, res) => {
  const midiasEnviadas = req.files?.length
    ? await s3Service.uploadMidiasCarta(req.files)
    : [];

  const primeiraImagem = midiasEnviadas.find((m) => m.tipo === 'imagem');

  const dadosCarta = {
    ...req.body,
    usuario_id: req.usuario?.id || req.body.usuario_id,
    midias: midiasEnviadas,
    foto_real_url: req.body.foto_real_url || primeiraImagem?.url || null
  };

  try {
    const novaCarta = await cartaService.criarCarta(dadosCarta);
    return res.status(201).json(novaCarta);
  } catch (error) {
    await s3Service.removerMidiasCarta(midiasEnviadas);
    throw error;
  }
});

const atualizarCarta = asyncHandler(async (req, res) => {
  const carta = await cartaService.atualizarCarta(req.params.id, req.body, req.usuario?.id);
  return res.status(200).json(carta);
});

const marcarComoTrocada = asyncHandler(async (req, res) => {
  const carta = await cartaService.marcarComoTrocada(req.params.id, req.usuario?.id);
  return res.status(200).json(carta);
});

const buscarCartasExternas = asyncHandler(async (req, res) => {
  const { nome = '' } = req.query;
  const resultados = await pokemonApiService.buscarCartasNaApiExterna(String(nome));
  return res.status(200).json({ data: resultados });
});

const proxyImagemExterna = asyncHandler(async (req, res) => {
  const { url } = req.query;
  if (!url || !String(url).startsWith('https://api.pokewallet.io/images/')) {
    return res.status(400).json({ erro: 'URL de imagem inválida.' });
  }

  let resposta;
  try {
    resposta = await fetch(url, {
      headers: {
        'X-API-Key': process.env.POKEWALLET_API_KEY || ''
      }
    });
  } catch {
    return res.status(502).json({ erro: 'Falha de comunicação ao buscar imagem externa.' });
  }

  if (!resposta.ok) {
    return res.status(resposta.status).json({ erro: 'Não foi possível obter a imagem na API externa.' });
  }

  const contentType = resposta.headers.get('content-type') || 'image/png';
  const buffer = Buffer.from(await resposta.arrayBuffer());

  res.setHeader('Content-Type', contentType);
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  return res.send(buffer);
});

const removerCarta = asyncHandler(async (req, res) => {
  const cartaRemovida = await cartaService.removerCarta(req.params.id, req.usuario?.id);
  await s3Service.removerMidiasCarta(cartaRemovida?.midias);
  return res.status(200).json({ message: 'Carta removida com sucesso.' });
});

module.exports = {
  listarOpcoes,
  buscarCartas,
  buscarMinhasCartas,
  buscarCartaPorId,
  criarCarta,
  atualizarCarta,
  marcarComoTrocada,
  removerCarta,
  buscarCartasExternas,
  proxyImagemExterna
};