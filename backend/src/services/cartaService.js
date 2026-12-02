const { Op } = require('sequelize');
const Carta = require('../models/Carta');
const Usuario = require('../models/Usuario');
const pokemonApiService = require('./pokemonApiService');
const AppError = require('../utils/AppError');

const STATUS_CARTA = Carta.STATUS || {
    DISPONIVEL: 'disponivel',
    TROCADA: 'trocada'
};

const ATRIBUTOS_PUBLICOS_USUARIO = ['id', 'nome', 'cidade', 'estado_uf'];

const CAMPOS_EDITAVEIS_CARTA = [
    'estado',
    'preco_referencia',
    'tipo_negociacao',
    'carta_desejada',
    'foto_real_url',
    'status'
];

const normalizarValorOpcional = (valor) => {
    if (typeof valor === 'string' && valor.trim() === '') {
        return null;
    }
    return valor;
};

const filtrarCamposEditaveis = (dadosAtualizados = {}) => {
    return CAMPOS_EDITAVEIS_CARTA.reduce((acc, campo) => {
        const valor = dadosAtualizados[campo];
        const stringVazia = typeof valor === 'string' && valor.trim() === '';
        if (valor !== undefined && !stringVazia) {
            acc[campo] = valor;
        }
        return acc;
    }, {});
};

const construirFiltrosBusca = ({ nome, estado, cidade, uf, tipo_negociacao }) => {
    const where = { status: STATUS_CARTA.DISPONIVEL };
    const whereUsuario = {};

    if (nome) where.nome_carta = { [Op.like]: `%${nome.trim()}%` };
    if (estado) where.estado = estado;
    if (tipo_negociacao) where.tipo_negociacao = tipo_negociacao;
    if (cidade) whereUsuario.cidade = { [Op.like]: `%${cidade.trim()}%` };
    if (uf) whereUsuario.estado_uf = uf.trim().toUpperCase();

    return {
        where,
        whereUsuario: Object.keys(whereUsuario).length ? whereUsuario : undefined
    };
};

const validarRegrasNegocioCarta = ({ estado, tipo_negociacao, carta_desejada }, isCriacao = false) => {
    if (estado && !Carta.ESTADOS_CARTA.includes(estado)) {
        throw new AppError(`Estado inválido. Valores aceitos: ${Carta.ESTADOS_CARTA.join(', ')}`, 400);
    }

    if (tipo_negociacao && !Carta.TIPOS_NEGOCIACAO.includes(tipo_negociacao)) {
        throw new AppError(`Tipo de negociação inválido. Valores aceitos: ${Carta.TIPOS_NEGOCIACAO.join(', ')}`, 400);
    }

    if (isCriacao) {
        const tipoFinal = tipo_negociacao || 'ambos';
        if (tipoFinal !== 'venda' && !carta_desejada?.trim()) {
            throw new AppError('Informe qual carta desejada em troca (obrigatório quando o anúncio aceita troca).', 400);
        }
    }
};

const buscarRegistroOuFalhar = async (id, usuarioIdAutorizado = null) => {
    const carta = await Carta.findByPk(id);
    if (!carta) {
        throw new AppError('Carta não encontrada.', 404);
    }

    if (usuarioIdAutorizado && carta.usuario_id !== usuarioIdAutorizado) {
        throw new AppError('Você não tem permissão para alterar esta carta.', 403);
    }

    return carta;
};

const preencherDadosExternosSeNecessario = async (dados) => {
    if (!dados.nome_carta?.trim()) {
        throw new AppError('O nome da carta é obrigatório.', 400);
    }

    const apiCartaId = normalizarValorOpcional(dados.api_carta_id);
    const imagemOficialUrl = normalizarValorOpcional(dados.imagem_oficial_url);
    const colecao = normalizarValorOpcional(dados.colecao);
    const precoReferencia = normalizarValorOpcional(dados.preco_referencia);
    const fotoRealUrl = normalizarValorOpcional(dados.foto_real_url);

    if (apiCartaId && imagemOficialUrl) {
        return {
            ...dados,
            api_carta_id: apiCartaId,
            colecao,
            imagem_oficial_url: imagemOficialUrl,
            preco_referencia: precoReferencia,
            foto_real_url: fotoRealUrl
        };
    }

    const resultados = await pokemonApiService.buscarCartasNaApiExterna(dados.nome_carta);
    if (!resultados.length) {
        throw new AppError(`Nenhuma carta encontrada no catálogo externo para "${dados.nome_carta}".`, 404);
    }

    const cartaExterna = resultados[0];

    return {
        ...dados,
        api_carta_id: apiCartaId || cartaExterna.api_carta_id,
        nome_carta: cartaExterna.nome_carta || dados.nome_carta.trim(),
        colecao: colecao ?? cartaExterna.colecao,
        imagem_oficial_url: imagemOficialUrl || cartaExterna.imagem_oficial_url,
        preco_referencia: precoReferencia ?? cartaExterna.preco_referencia,
        foto_real_url: fotoRealUrl
    };
};

const obterTodasCartas = async (filtros = {}) => {
    const { where, whereUsuario } = construirFiltrosBusca(filtros);

    return await Carta.findAll({
        where,
        include: [
            {
                model: Usuario,
                as: 'usuario',
                attributes: ATRIBUTOS_PUBLICOS_USUARIO,
                where: whereUsuario
            }
        ],
        order: [['createdAt', 'DESC']]
    });
};

const obterCartasPorUsuario = async (usuarioId) => {
    return await Carta.findAll({
        where: { usuario_id: usuarioId },
        order: [['createdAt', 'DESC']]
    });
};

const buscarCartaPorId = async (id) => {
    const carta = await Carta.findByPk(id, {
        include: [
            {
                model: Usuario,
                as: 'usuario',
                attributes: ATRIBUTOS_PUBLICOS_USUARIO
            }
        ]
    });

    if (!carta) {
        throw new AppError('Carta não encontrada.', 404);
    }

    return carta;
};

const criarCarta = async (dados) => {
    validarRegrasNegocioCarta(dados, true);
    const dadosCompletos = await preencherDadosExternosSeNecessario(dados);
    const novaCarta = await Carta.create(dadosCompletos);
    return await buscarCartaPorId(novaCarta.id);
};

const atualizarCarta = async (id, dadosAtualizados, usuarioIdAutorizado = null) => {
    const dadosLimpos = filtrarCamposEditaveis(dadosAtualizados);

    validarRegrasNegocioCarta(dadosLimpos, false);
    const carta = await buscarRegistroOuFalhar(id, usuarioIdAutorizado);

    await carta.update(dadosLimpos);
    return await buscarCartaPorId(carta.id);
};

const marcarComoTrocada = async (id, usuarioIdAutorizado = null) => {
    return await atualizarCarta(id, { status: STATUS_CARTA.TROCADA }, usuarioIdAutorizado);
};

const removerCarta = async (id, usuarioIdAutorizado = null) => {
    const carta = await buscarRegistroOuFalhar(id, usuarioIdAutorizado);
    await carta.destroy();
    return carta;
};

module.exports = {
    obterTodasCartas,
    obterCartasPorUsuario,
    buscarCartaPorId,
    criarCarta,
    atualizarCarta,
    marcarComoTrocada,
    removerCarta
};