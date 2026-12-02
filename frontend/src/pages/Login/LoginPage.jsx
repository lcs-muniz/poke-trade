import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import { UFS_BRASIL } from '../../utils/constants';
import './LoginPage.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const { iniciarSessao } = useAuth();

  const [modoCadastro, setModoCadastro] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const [avisoGoogle, setAvisoGoogle] = useState('');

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setAvisoGoogle('');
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

        <button
          type="button"
          className="pt-google-btn"
          onClick={() =>
            setAvisoGoogle('Integração com Google OAuth será habilitada no back-end nas próximas etapas.')
          }
        >
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
          </svg>
          <span>Continuar com Google</span>
        </button>

        {avisoGoogle && (
          <div className="pt-alert-success" style={{ marginTop: 12, marginBottom: 0 }}>
            {avisoGoogle}
          </div>
        )}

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