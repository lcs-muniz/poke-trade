const { Op } = require('sequelize');
const { sequelize } = require('../instances/mysql');
const Proposta = require('../models/Proposta');
const Carta = require('../models/Carta');
const Usuario = require('../models/Usuario');
const AppError = require('../utils/AppError');

const STATUS_PROPOSTA = Proposta.STATUS || {
  PENDENTE: 'pendente',
  ACEITA: 'aceita',
  RECUSADA: 'recusada',
  CANCELADA: 'cancelada'
};

const STATUS_CARTA = Carta.STATUS || {
  DISPONIVEL: 'disponivel',
  TROCADA: 'trocada'
};

const ATRIBUTOS_USUARIO = ['id', 'nome', 'cidade', 'estado_uf', 'contato'];
const ATRIBUTOS_CARTA = [
  'id',
  'usuario_id',
  'nome_carta',
  'colecao',
  'imagem_oficial_url',
  'estado',
  'preco_referencia',
  'tipo_negociacao',
  'status'
];

const INCLUDE_PROPOSTA = [
  {
    model: Carta,
    as: 'carta_alvo',
    attributes: ATRIBUTOS_CARTA,
    include: [{ model: Usuario, as: 'usuario', attributes: ATRIBUTOS_USUARIO }]
  },
  {
    model: Carta,
    as: 'carta_ofertada',
    attributes: ATRIBUTOS_CARTA
  },
  {
    model: Usuario,
    as: 'ofertante',
    attributes: ATRIBUTOS_USUARIO
  }
];

const omitirContatoPrivado = (usuario) => {
  if (!usuario) return null;
  const { contato, email, ...dadosPublicos } = usuario;
  return dadosPublicos;
};

const sanitizarPrivacidadeProposta = (proposta) => {
  if (!proposta) return null;
  const dados = typeof proposta.toJSON === 'function' ? proposta.toJSON() : { ...proposta };

  if (dados.status === STATUS_PROPOSTA.ACEITA) {
    return dados;
  }

  return {
    ...dados,
    ofertante: omitirContatoPrivado(dados.ofertante),
    carta_alvo: dados.carta_alvo
      ? { ...dados.carta_alvo, usuario: omitirContatoPrivado(dados.carta_alvo.usuario) }
      : null
  };
};

const normalizarValorOfertado = (valor) => {
  if (valor === undefined || valor === null || valor === '') return null;
  const numero = Number(valor);
  if (Number.isNaN(numero) || numero <= 0) {
    throw new AppError('O valor ofertado deve ser maior que zero.', 400);
  }
  return numero;
};

const validarCartaAlvo = async (cartaAlvoId, ofertanteId) => {
  if (!cartaAlvoId) {
    throw new AppError('O campo carta_alvo_id é obrigatório.', 400);
  }

  const cartaAlvo = await Carta.findByPk(cartaAlvoId);
  if (!cartaAlvo) {
    throw new AppError('Carta anunciada não encontrada.', 404);
  }
  if (cartaAlvo.status !== STATUS_CARTA.DISPONIVEL) {
    throw new AppError('Esta carta não está mais disponível para negociação.', 400);
  }
  if (Number(cartaAlvo.usuario_id) === Number(ofertanteId)) {
    throw new AppError('Você não pode enviar proposta para o seu próprio anúncio.', 400);
  }

  return cartaAlvo;
};

const validarRegrasNegociacao = (cartaAlvo, { temCartaOfertada, valorNumerico, mensagemLimpa }) => {
  const temValor = valorNumerico !== null;

  if (!temCartaOfertada && !temValor && !mensagemLimpa) {
    throw new AppError('Informe uma carta da sua coleção, um valor ofertado ou uma mensagem.', 400);
  }
  if (cartaAlvo.tipo_negociacao === 'venda' && !temValor) {
    throw new AppError('Este anúncio aceita apenas compra. Informe um valor ofertado.', 400);
  }
  if (cartaAlvo.tipo_negociacao === 'troca' && !temCartaOfertada && !mensagemLimpa) {
    throw new AppError('Este anúncio aceita apenas troca. Selecione uma carta ou descreva sua oferta.', 400);
  }
};

const validarCartaOfertada = async (cartaOfertadaId, ofertanteId, cartaAlvoId) => {
  const cartaOfertada = await Carta.findByPk(cartaOfertadaId);
  if (!cartaOfertada) {
    throw new AppError('Carta ofertada não encontrada.', 404);
  }
  if (Number(cartaOfertada.usuario_id) !== Number(ofertanteId)) {
    throw new AppError('Você só pode oferecer cartas da sua própria coleção.', 403);
  }
  if (cartaOfertada.status !== STATUS_CARTA.DISPONIVEL) {
    throw new AppError('A carta ofertada não está mais disponível.', 400);
  }
  if (Number(cartaOfertada.id) === Number(cartaAlvoId)) {
    throw new AppError('A carta ofertada não pode ser igual à carta desejada.', 400);
  }
};

const garantirSemPropostaDuplicada = async (cartaAlvoId, ofertanteId) => {
  const existente = await Proposta.findOne({
    where: {
      carta_alvo_id: cartaAlvoId,
      ofertante_id: ofertanteId,
      status: STATUS_PROPOSTA.PENDENTE
    }
  });

  if (existente) {
    throw new AppError('Você já possui uma proposta pendente para este anúncio.', 400);
  }
};

const determinarTipoOferta = (temCartaOfertada, valorNumerico) => {
  if (temCartaOfertada && valorNumerico !== null) return 'mista';
  if (valorNumerico !== null) return 'venda';
  return 'troca';
};

const buscarPropostaDetalhada = async (id) => {
  const proposta = await Proposta.findByPk(id, { include: INCLUDE_PROPOSTA });
  return sanitizarPrivacidadeProposta(proposta);
};

const criarProposta = async ({ ofertanteId, carta_alvo_id, carta_ofertada_id, valor_ofertado, mensagem }) => {
  const cartaAlvo = await validarCartaAlvo(carta_alvo_id, ofertanteId);
  const temCartaOfertada = Boolean(carta_ofertada_id);
  const valorNumerico = normalizarValorOfertado(valor_ofertado);
  const mensagemLimpa = mensagem ? String(mensagem).trim() : '';

  validarRegrasNegociacao(cartaAlvo, { temCartaOfertada, valorNumerico, mensagemLimpa });

  if (temCartaOfertada) {
    await validarCartaOfertada(carta_ofertada_id, ofertanteId, cartaAlvo.id);
  }

  await garantirSemPropostaDuplicada(cartaAlvo.id, ofertanteId);

  const nova = await Proposta.create({
    carta_alvo_id: cartaAlvo.id,
    ofertante_id: ofertanteId,
    carta_ofertada_id: temCartaOfertada ? Number(carta_ofertada_id) : null,
    tipo_oferta: determinarTipoOferta(temCartaOfertada, valorNumerico),
    valor_ofertado: valorNumerico,
    mensagem: mensagemLimpa || null,
    status: STATUS_PROPOSTA.PENDENTE
  });

  return await buscarPropostaDetalhada(nova.id);
};

const listarPropostasRecebidas = async (usuarioId) => {
  const propostas = await Proposta.findAll({
    include: [
      {
        model: Carta,
        as: 'carta_alvo',
        where: { usuario_id: usuarioId },
        attributes: ATRIBUTOS_CARTA,
        include: [{ model: Usuario, as: 'usuario', attributes: ATRIBUTOS_USUARIO }]
      },
      { model: Carta, as: 'carta_ofertada', attributes: ATRIBUTOS_CARTA },
      { model: Usuario, as: 'ofertante', attributes: ATRIBUTOS_USUARIO }
    ],
    order: [['createdAt', 'DESC']]
  });

  return propostas.map(sanitizarPrivacidadeProposta);
};

const listarPropostasEnviadas = async (usuarioId) => {
  const propostas = await Proposta.findAll({
    where: { ofertante_id: usuarioId },
    include: INCLUDE_PROPOSTA,
    order: [['createdAt', 'DESC']]
  });

  return propostas.map(sanitizarPrivacidadeProposta);
};

const concluirTrocaEmTransacao = async (proposta) => {
  await sequelize.transaction(async (t) => {
    proposta.status = STATUS_PROPOSTA.ACEITA;
    await proposta.save({ transaction: t });

    const idsCartasTrocadas = [proposta.carta_alvo_id, proposta.carta_ofertada_id].filter(Boolean);

    await Carta.update(
      { status: STATUS_CARTA.TROCADA },
      { where: { id: { [Op.in]: idsCartasTrocadas } }, transaction: t }
    );

    await Proposta.update(
      { status: STATUS_PROPOSTA.RECUSADA },
      {
        where: {
          carta_alvo_id: { [Op.in]: idsCartasTrocadas },
          id: { [Op.ne]: proposta.id },
          status: STATUS_PROPOSTA.PENDENTE
        },
        transaction: t
      }
    );
  });
};

const responderProposta = async ({ propostaId, usuarioId, acao }) => {
  if (![STATUS_PROPOSTA.ACEITA, STATUS_PROPOSTA.RECUSADA].includes(acao)) {
    throw new AppError('Ação inválida. Use "aceita" ou "recusada".', 400);
  }

  const proposta = await Proposta.findByPk(propostaId, {
    include: [{ model: Carta, as: 'carta_alvo' }]
  });

  if (!proposta) {
    throw new AppError('Proposta não encontrada.', 404);
  }
  if (Number(proposta.carta_alvo.usuario_id) !== Number(usuarioId)) {
    throw new AppError('Apenas o anunciante da carta pode responder esta proposta.', 403);
  }
  if (proposta.status !== STATUS_PROPOSTA.PENDENTE) {
    throw new AppError('Esta proposta já foi finalizada.', 400);
  }

  if (acao === STATUS_PROPOSTA.RECUSADA) {
    proposta.status = STATUS_PROPOSTA.RECUSADA;
    await proposta.save();
    return await buscarPropostaDetalhada(proposta.id);
  }

  if (proposta.carta_alvo.status !== STATUS_CARTA.DISPONIVEL) {
    throw new AppError('A carta anunciada já foi negociada.', 400);
  }

  await concluirTrocaEmTransacao(proposta);
  return await buscarPropostaDetalhada(proposta.id);
};

const cancelarProposta = async ({ propostaId, usuarioId }) => {
  const proposta = await Proposta.findByPk(propostaId);
  if (!proposta) {
    throw new AppError('Proposta não encontrada.', 404);
  }
  if (Number(proposta.ofertante_id) !== Number(usuarioId)) {
    throw new AppError('Você só pode cancelar propostas enviadas por você.', 403);
  }
  if (proposta.status !== STATUS_PROPOSTA.PENDENTE) {
    throw new AppError('Apenas propostas pendentes podem ser canceladas.', 400);
  }

  proposta.status = STATUS_PROPOSTA.CANCELADA;
  await proposta.save();

  return await buscarPropostaDetalhada(proposta.id);
};

module.exports = {
  criarProposta,
  listarPropostasRecebidas,
  listarPropostasEnviadas,
  responderProposta,
  cancelarProposta
};