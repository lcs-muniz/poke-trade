const Usuario = require('../models/Usuario');

const obterTodosUsuarios = async () => {
    return await Usuario.findAll({
        order: [['createdAt', 'DESC']]
    });
};

const buscarUsuarioPorId = async (id) => {
    return await Usuario.findByPk(id);
};

const criarUsuario = async (dados) => {
    const novoUsuario = await Usuario.create(dados);
    return await buscarUsuarioPorId(novoUsuario.id);
};

const atualizarUsuario = async (id, dadosAtualizados) => {
    const usuario = await Usuario.findByPk(id);
    if (!usuario) return null;

    await usuario.update(dadosAtualizados);
    return await buscarUsuarioPorId(id);
};

const removerUsuario = async (id) => {
    const usuario = await Usuario.findByPk(id);
    if (!usuario) return null;

    await usuario.destroy();
    return usuario;
};

module.exports = {
    obterTodosUsuarios,
    buscarUsuarioPorId,
    criarUsuario,
    atualizarUsuario,
    removerUsuario
};