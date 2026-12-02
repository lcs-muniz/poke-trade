const authService = require('../services/authService');
const { asyncHandler } = require('../middlewares/errorHandler');

const login = asyncHandler(async (req, res) => {
  const { email, senha } = req.body;
  const dados = await authService.login(email, senha);
  return res.status(200).json(dados);
});

const loginGoogle = asyncHandler(async (req, res) => {
  const { credential } = req.body;
  const dados = await authService.loginComGoogle(credential);
  return res.status(200).json(dados);
});

module.exports = { login, loginGoogle };