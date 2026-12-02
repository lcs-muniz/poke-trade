import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import { cartaService } from '../../services/cartaService';
import { UFS_BRASIL } from '../../utils/constants';
import LoadingScreen from '../../components/common/LoadingScreen';
import './PerfilPage.css';

export default function PerfilPage() {
  const { usuario, sincronizarUsuario, encerrarSessao } = useAuth();
  const navigate = useNavigate();

  const [carregandoStats, setCarregandoStats] = useState(true);
  const [stats, setStats] = useState({ disponiveis: 0, trocadas: 0 });
  const [salvando, setSalvando] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [erro, setErro] = useState('');

  const [form, setForm] = useState({
    cidade: usuario?.cidade || '',
    estado_uf: usuario?.estado_uf || 'PR',
    contato: usuario?.contato || ''
  });

  useEffect(() => {
    if (!usuario?.id) return;

    let ativo = true;

    Promise.all([
      cartaService.listarMinhasCartas(),
      authService.buscarPorId(usuario.id)
    ])
      .then(([lista, respostaPerfil]) => {
        if (!ativo) return;

        setStats({
          disponiveis: lista.filter((c) => c.status === 'disponivel').length,
          trocadas: lista.filter((c) => c.status === 'trocada').length
        });

        const dadosPerfil = respostaPerfil?.data || respostaPerfil;
        if (dadosPerfil && dadosPerfil.id) {
          sincronizarUsuario(dadosPerfil);
          setForm({
            cidade: dadosPerfil.cidade || '',
            estado_uf: dadosPerfil.estado_uf || 'PR',
            contato: dadosPerfil.contato || ''
          });
        }
      })
      .catch(() => {
        if (ativo) {
          setErro('Não foi possível sincronizar os dados mais recentes do perfil.');
        }
      })
      .finally(() => {
        if (ativo) setCarregandoStats(false);
      });

    return () => {
      ativo = false;
    };
  }, [usuario?.id, sincronizarUsuario]);

  const houveAlteracao = useMemo(() => {
    return (
      (form.cidade || '') !== (usuario?.cidade || '') ||
      (form.estado_uf || '') !== (usuario?.estado_uf || '') ||
      (form.contato || '') !== (usuario?.contato || '')
    );
  }, [form, usuario]);

  const completudePerfil = useMemo(() => {
    let pontos = 40;
    if (form.cidade.trim()) pontos += 20;
    if (form.estado_uf) pontos += 20;
    if (form.contato.replace(/\D/g, '').length >= 10) pontos += 20;
    return pontos;
  }, [form]);

  const handleSalvar = async (e) => {
    e.preventDefault();
    if (!usuario) return;
    setSalvando(true);
    setFeedback('');
    setErro('');

    try {
      const payload = {
        cidade: form.cidade.trim(),
        estado_uf: form.estado_uf,
        contato: form.contato.replace(/\D/g, '')
      };
      const resposta = await authService.atualizarPerfil(usuario.id, payload);
      const atualizado = resposta?.data || resposta;
      sincronizarUsuario(atualizado);
      setFeedback('Dados regionais e WhatsApp atualizados com sucesso!');
    } catch (err) {
      setErro(err.response?.data?.erro || 'Não foi possível salvar as alterações.');
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluirConta = async () => {
    const confirmou = window.confirm(
      'Tem certeza que deseja excluir permanentemente sua conta e seus anúncios?'
    );
    if (!confirmou || !usuario) return;

    try {
      await authService.excluirConta(usuario.id);
      encerrarSessao();
      navigate('/login', { replace: true });
    } catch (err) {
      setErro(err.response?.data?.erro || 'Erro ao remover conta.');
    }
  };

  if (carregandoStats) {
    return <LoadingScreen mensagem="Carregando painel do treinador..." />;
  }

  return (
    <div className="pt-perfil-grid">
      <aside className="pt-trainer-card">
        <div className="pt-trainer-banner" />
        <div className="pt-trainer-body">
          <div className="pt-trainer-avatar-lg">
            {usuario?.nome?.charAt(0).toUpperCase() || 'T'}
          </div>

          <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{usuario?.nome}</h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--pt-text-muted)', marginTop: 2 }}>
            {usuario?.email}
          </p>

          <div style={{ marginTop: 10 }}>
            <span className="pt-version-pill">
              {form.cidade ? `${form.cidade} • ${form.estado_uf}` : `Estado: ${form.estado_uf || 'Não definido'}`}
            </span>
          </div>

          <div className="pt-trainer-stats">
            <div className="pt-stat-box">
              <div className="pt-stat-value">{stats.disponiveis}</div>
              <div className="pt-stat-label">Anúncios ativos</div>
            </div>
            <div className="pt-stat-box">
              <div className="pt-stat-value">{stats.trocadas}</div>
              <div className="pt-stat-label">Trocas concluídas</div>
            </div>
          </div>

          <div className="pt-progress-wrap">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem' }}>
              <span style={{ color: 'var(--pt-text-muted)' }}>Perfil de negociação</span>
              <strong style={{ color: '#5eead4' }}>{completudePerfil}%</strong>
            </div>
            <div className="pt-progress-bar">
              <div className="pt-progress-fill" style={{ width: `${completudePerfil}%` }} />
            </div>
          </div>
        </div>
      </aside>

      <section className="pt-perfil-panel">
        <div style={{ marginBottom: 18 }}>
          <h1 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Configurações do Treinador</h1>
          <p style={{ fontSize: '0.84rem', color: 'var(--pt-text-muted)', marginTop: 4 }}>
            Sua cidade e UF aparecem nos cards da vitrine para facilitar encontros locais.
          </p>
        </div>

        {feedback && <div className="pt-alert-success">{feedback}</div>}
        {erro && <div className="pt-alert-error">{erro}</div>}

        <form onSubmit={handleSalvar}>
          <div className="pt-field-row">
            <div className="pt-field">
              <label>Nome público</label>
              <input type="text" className="pt-input" value={usuario?.nome || ''} disabled />
            </div>
            <div className="pt-field">
              <label>E-mail da conta</label>
              <input type="email" className="pt-input" value={usuario?.email || ''} disabled />
            </div>
          </div>

          <div className="pt-field-row">
            <div className="pt-field">
              <label>Cidade</label>
              <input
                type="text"
                className="pt-input"
                placeholder="Ex: Paranaguá"
                value={form.cidade}
                onChange={(e) => setForm((f) => ({ ...f, cidade: e.target.value }))}
              />
            </div>

            <div className="pt-field" style={{ maxWidth: 120 }}>
              <label>UF</label>
              <select
                className="pt-select"
                value={form.estado_uf}
                onChange={(e) => setForm((f) => ({ ...f, estado_uf: e.target.value }))}
              >
                {UFS_BRASIL.map((uf) => (
                  <option key={uf} value={uf}>{uf}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-field">
            <label>WhatsApp para negociações (somente números com DDD)</label>
            <input
              type="text"
              className="pt-input"
              placeholder="41999999999"
              value={form.contato}
              onChange={(e) => setForm((f) => ({ ...f, contato: e.target.value }))}
            />
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            {houveAlteracao && (
              <button
                type="button"
                className="pt-btn pt-btn-ghost"
                onClick={() =>
                  setForm({
                    cidade: usuario?.cidade || '',
                    estado_uf: usuario?.estado_uf || 'PR',
                    contato: usuario?.contato || ''
                  })
                }
              >
                Descartar
              </button>
            )}
            <button
              type="submit"
              className="pt-btn pt-btn-primary"
              disabled={salvando || !houveAlteracao}
            >
              {salvando ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
        </form>

        <div className="pt-danger-zone">
          <div>
            <strong style={{ fontSize: '0.88rem', color: '#fda4af' }}>Encerrar ou excluir conta</strong>
            <p style={{ fontSize: '0.78rem', color: 'var(--pt-text-muted)', marginTop: 2 }}>
              Ao sair, seu token local é removido imediatamente deste navegador.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="pt-btn pt-btn-ghost"
              onClick={() => {
                encerrarSessao();
                navigate('/login', { replace: true });
              }}
            >
              Sair da Conta
            </button>
            <button type="button" className="pt-btn pt-btn-danger" onClick={handleExcluirConta}>
              Excluir Conta
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}