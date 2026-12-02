const propostaService = require('../services/propostaService');
const { asyncHandler } = require('../middlewares/errorHandler');

const criarProposta = asyncHandler(async (req, res) => {
  const proposta = await propostaService.criarProposta({
    ofertanteId: req.usuario.id,
    ...req.body
  });
  return res.status(201).json(proposta);
});

const listarRecebidas = asyncHandler(async (req, res) => {
  const propostas = await propostaService.listarPropostasRecebidas(req.usuario.id);
  return res.status(200).json(propostas);
});

const listarEnviadas = asyncHandler(async (req, res) => {
  const propostas = await propostaService.listarPropostasEnviadas(req.usuario.id);
  return res.status(200).json(propostas);
});

const responderProposta = asyncHandler(async (req, res) => {
  const proposta = await propostaService.responderProposta({
    propostaId: Number(req.params.id),
    usuarioId: req.usuario.id,
    acao: req.body.status
  });
  return res.status(200).json(proposta);
});

const cancelarProposta = asyncHandler(async (req, res) => {
  const proposta = await propostaService.cancelarProposta({
    propostaId: Number(req.params.id),
    usuarioId: req.usuario.id
  });
  return res.status(200).json(proposta);
});

module.exports = {
  criarProposta,
  listarRecebidas,
  listarEnviadas,
  responderProposta,
  cancelarProposta
};