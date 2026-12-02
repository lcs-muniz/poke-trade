const authService = require('../services/authService');

const login = async (req, res) => {
  try {
    const { email, senha } = req.body;
    const dados = await authService.login(email, senha);
    return res.status(200).json(dados);
  } catch (error) {
    return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
  }
};

const loginGoogle = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({ erro: 'Credential não enviado.' });
    }

    const dados = await authService.loginComGoogle(credential);
    return res.status(200).json(dados);
  } catch (error) {
    return res.status(401).json({ erro: 'Falha na autenticação com o Google.' });
  }
};

module.exports = { login, loginGoogle };