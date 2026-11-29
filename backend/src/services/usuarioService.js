const Usuario = require('../models/Usuario');
const AppError = require('../utils/AppError');

const obterTodosUsuarios = async () => {
    return await Usuario.findAll({
        order: [['createdAt', 'DESC']]
    });
};

const buscarUsuarioPorId = async (id) => {
    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
        throw new AppError('Usuário não encontrado.', 404);
    }
    return usuario;
};

const criarUsuario = async (dados = {}) => {
    const novoUsuario = await Usuario.create(dados);
    return await buscarUsuarioPorId(novoUsuario.id);
};

const atualizarUsuario = async (usuarioId, { contato, cidade, estado_uf } = {}) => {
    const usuario = await buscarUsuarioPorId(usuarioId);

    await usuario.update({
        contato: contato !== undefined ? contato : usuario.contato,
        cidade: cidade !== undefined ? cidade : usuario.cidade,
        estado_uf: estado_uf !== undefined ? estado_uf : usuario.estado_uf
    });

    return usuario;
};

const removerUsuario = async (id) => {
    const usuario = await buscarUsuarioPorId(id);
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