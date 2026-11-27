const { Op } = require('sequelize');
const Carta = require('../models/Carta');
const Usuario = require('../models/Usuario');

const obterTodasCartas = async ({ nome, estado } = {}) => {
    const where = { status: 'disponivel' };

    if (nome) {
        where.nome_carta = { [Op.like]: `%${nome}%` };
    }
    if (estado) {
        where.estado = estado;
    }

    return await Carta.findAll({
        where,
        include: [{ model: Usuario, as: 'usuario', attributes: ['id', 'nome', 'contato'] }],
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
    return await Carta.findByPk(id, {
        include: [{ model: Usuario, as: 'usuario', attributes: ['id', 'nome', 'contato'] }]
    });
};

const criarCarta = async (dados) => {
    const novaCarta = await Carta.create(dados);
    return await buscarCartaPorId(novaCarta.id);
};

const atualizarCarta = async (id, dadosAtualizados) => {
    const carta = await Carta.findByPk(id);
    if (!carta) return null;

    await carta.update(dadosAtualizados);
    return carta;
};

const removerCarta = async (id) => {
    const carta = await Carta.findByPk(id);
    if (!carta) return null;

    await carta.destroy();
    return carta;
};

module.exports = {
    obterTodasCartas,
    obterCartasPorUsuario,
    buscarCartaPorId,
    criarCarta,
    atualizarCarta,
    removerCarta
};