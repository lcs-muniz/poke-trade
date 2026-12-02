import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import { UFS_BRASIL } from '../../utils/constants';
import './LoginPage.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const { iniciarSessao, entrarComGoogle } = useAuth();

  const [modoCadastro, setModoCadastro] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  const [form, setForm] = useState({
    nome: '',
    email: '',
    senha: '',
    cidade: '',
    estado_uf: 'PR',
    contato: ''
  });

  const atualizarCampo = (campo, valor) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleGoogle = async (resposta) => {
    setErro('');
    const deuCerto = await entrarComGoogle(resposta.credential);
    if (deuCerto) {
      navigate('/', { replace: true });
    } else {
      setErro('Não foi possível entrar com o Google.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      if (modoCadastro) {
        await authService.cadastrar({
          nome: form.nome.trim(),
          email: form.email.trim(),
          senha: form.senha,
          cidade: form.cidade.trim() || undefined,
          estado_uf: form.estado_uf || undefined,
          contato: form.contato.trim() || undefined
        });
      }

      const dadosLogin = await authService.login(form.email.trim(), form.senha);
      iniciarSessao(dadosLogin.token, dadosLogin.usuario);
      navigate('/', { replace: true });
    } catch (err) {
      setErro(
        err.response?.data?.erro ||
          err.response?.data?.message ||
          'Não foi possível autenticar. Verifique e-mail, senha e a conexão com o servidor.'
      );
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="pt-auth-shell">
      <div className="pt-auth-card">
        <div className="pt-auth-header">
          <div className="pt-brand-badge">
            <span className="pt-prism-dot" />
            <span>PokéTrade Vault</span>
          </div>
          <h1>{modoCadastro ? 'Criar conta de Treinador' : 'Entrar no PokéTrade'}</h1>
          <p>
            {modoCadastro
              ? 'Configure sua região e WhatsApp para anunciar cartas e negociar.'
              : 'Acesse sua coleção, gerencie anúncios e acompanhe suas propostas.'}
          </p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <GoogleLogin
            onSuccess={handleGoogle}
            onError={() => setErro('Login com Google falhou.')}
          />
        </div>

        <div className="pt-auth-divider">ou com e-mail e senha</div>

        {erro && <div className="pt-alert-error">{erro}</div>}

        <form onSubmit={handleSubmit}>
          {modoCadastro && (
            <div className="pt-field">
              <label>Nome do Treinador *</label>
              <input
                type="text"
                className="pt-input"
                placeholder="Ex: Ash Ketchum"
                value={form.nome}
                onChange={(e) => atualizarCampo('nome', e.target.value)}
                required
              />
            </div>
          )}

          <div className="pt-field">
            <label>E-mail *</label>
            <input
              type="email"
              className="pt-input"
              placeholder="treinador@poketrade.com"
              value={form.email}
              onChange={(e) => atualizarCampo('email', e.target.value)}
              required
            />
          </div>

          <div className="pt-field">
            <label>Senha *</label>
            <input
              type="password"
              className="pt-input"
              placeholder="••••••••"
              value={form.senha}
              onChange={(e) => atualizarCampo('senha', e.target.value)}
              required
            />
          </div>

          {modoCadastro && (
            <>
              <div className="pt-field-row">
                <div className="pt-field">
                  <label>Cidade</label>
                  <input
                    type="text"
                    className="pt-input"
                    placeholder="Ex: Paranaguá"
                    value={form.cidade}
                    onChange={(e) => atualizarCampo('cidade', e.target.value)}
                  />
                </div>

                <div className="pt-field" style={{ maxWidth: 110 }}>
                  <label>UF</label>
                  <select
                    className="pt-select"
                    value={form.estado_uf}
                    onChange={(e) => atualizarCampo('estado_uf', e.target.value)}
                  >
                    {UFS_BRASIL.map((uf) => (
                      <option key={uf} value={uf}>{uf}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-field">
                <label>WhatsApp (com DDD)</label>
                <input
                  type="text"
                  className="pt-input"
                  placeholder="41999999999"
                  value={form.contato}
                  onChange={(e) => atualizarCampo('contato', e.target.value)}
                />
              </div>
            </>
          )}

          <button type="submit" className="pt-btn pt-btn-primary pt-btn-full" disabled={carregando}>
            {carregando ? 'Autenticando...' : modoCadastro ? 'Cadastrar e Entrar' : 'Entrar'}
          </button>
        </form>

        <div className="pt-auth-footer">
          <button
            type="button"
            className="pt-link-btn"
            onClick={() => {
              setModoCadastro(!modoCadastro);
              setErro('');
            }}
          >
            {modoCadastro ? 'Já possui conta? Fazer login' : 'Não tem conta? Criar cadastro'}
          </button>
          <Link to="/" className="pt-back-link">← Explorar vitrine sem login</Link>
        </div>
      </div>
    </div>
  );
}