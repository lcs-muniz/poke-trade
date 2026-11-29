const AppError = require('./AppError');

const SEQUELIZE_CLIENT_ERRORS = new Set([
    'SequelizeValidationError',
    'SequelizeUniqueConstraintError'
]);

const responderComErro = (res, error, mensagemPadrao = 'Erro interno no servidor.') => {
    if (error instanceof AppError) {
        return res.status(error.statusCode).json({ erro: error.message });
    }

    if (SEQUELIZE_CLIENT_ERRORS.has(error.name)) {
        const detalhe = error.errors?.[0]?.message || 'Dados inválidos.';
        return res.status(400).json({ erro: detalhe });
    }

    console.error(mensagemPadrao, error);
    return res.status(500).json({ erro: mensagemPadrao });
};

module.exports = {
    responderComErro
};