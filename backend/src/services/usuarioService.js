const Usuario = require('../models/Usuario');
const AppError = require('../utils/AppError');

const ATRIBUTOS_PUBLICOS = ['id', 'nome', 'cidade', 'estado_uf'];
const ATRIBUTOS_PRIVADOS = ['id', 'nome', 'email', 'contato', 'cidade', 'estado_uf'];

const obterTodosUsuarios = async () => {
    return await Usuario.findAll({
        attributes: ATRIBUTOS_PUBLICOS,
        order: [['createdAt', 'DESC']]
    });
};

const buscarUsuarioPorId = async (id, { incluirPrivado = false } = {}) => {
    return await Usuario.findByPk(id, {
        attributes: incluirPrivado ? ATRIBUTOS_PRIVADOS : ATRIBUTOS_PUBLICOS
    });
};

const criarUsuario = async (dados = {}) => {
    const novoUsuario = await Usuario.create(dados);
    return await buscarUsuarioPorId(novoUsuario.id, { incluirPrivado: true });
};

const atualizarUsuario = async (id, usuarioLogadoId, { nome, contato, cidade, estado_uf } = {}) => {
    if (usuarioLogadoId && Number(usuarioLogadoId) !== Number(id)) {
        throw new AppError('Você só pode editar o seu próprio perfil.', 403);
    }

    const usuario = await Usuario.findByPk(id, {
        attributes: ATRIBUTOS_PRIVADOS
    });

    if (!usuario) {
        throw new AppError('Usuário não encontrado.', 404);
    }

    await usuario.update({
        nome: nome !== undefined ? nome : usuario.nome,
        contato: contato !== undefined ? contato : usuario.contato,
        cidade: cidade !== undefined ? cidade : usuario.cidade,
        estado_uf: estado_uf !== undefined ? estado_uf : usuario.estado_uf
    });

    return usuario;
};

const removerUsuario = async (id, usuarioLogadoId) => {
    if (usuarioLogadoId && Number(usuarioLogadoId) !== Number(id)) {
        throw new AppError('Você só pode remover o seu próprio perfil.', 403);
    }

    const usuario = await Usuario.findByPk(id, {
        attributes: ATRIBUTOS_PUBLICOS
    });

    if (!usuario) {
        throw new AppError('Usuário não encontrado.', 404);
    }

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