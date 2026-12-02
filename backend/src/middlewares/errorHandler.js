const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const errorHandler = (err, req, res, _next) => {
  if (err.statusCode) {
    return res.status(err.statusCode).json({ erro: err.message });
  }

  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    const mensagem = err.errors?.[0]?.message || 'Dados inválidos.';
    return res.status(400).json({ erro: mensagem });
  }

  console.error(`[${req.method} ${req.originalUrl}]`, err);
  return res.status(500).json({ erro: 'Erro interno do servidor.' });
};

module.exports = { asyncHandler, errorHandler };