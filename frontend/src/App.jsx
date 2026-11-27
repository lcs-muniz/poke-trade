// front vibe code pra teste de tela

import { useState, useEffect } from 'react';
import api from './services/api';
import { buscarCartasPorNome } from './services/pokemonTcgService';
import './App.css';

const ESTADOS = ['Todas', 'Nova', 'Quase Nova', 'Jogada', 'Danificada'];

export default function App() {
  // Sessão provisória (até o Google Login ser conectado)
  const [usuario, setUsuario] = useState(null);

  // Dados da vitrine
  const [cartas, setCartas] = useState([]);
  const [filtroNome, setFiltroNome] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todas');
  const [erroApi, setErroApi] = useState('');

  // Controle dos Modais
  const [modalAnunciarAberto, setModalAnunciarAberto] = useState(false);
  const [cartaDetalhes, setCartaDetalhes] = useState(null);

  // Estados do formulário de anúncio
  const [buscaTcg, setBuscaTcg] = useState('');
  const [resultadosTcg, setResultadosTcg] = useState([]);
  const [cartaEscolhida, setCartaEscolhida] = useState(null);
  const [estadoCarta, setEstadoCarta] = useState('Quase Nova');
  const [cartaDesejada, setCartaDesejada] = useState('');
  const [buscandoTcg, setBuscandoTcg] = useState(false);

  const carregarCartas = async () => {
    try {
      const response = await api.get('/cartas');
      setCartas(response.data.data || []);
      setErroApi('');
    } catch (err) {
      console.error(err);
      setErroApi('Backend offline. Inicie o servidor na porta 3000 para carregar os anúncios.');
    }
  };

  useEffect(() => {
    carregarCartas();
  }, []);

  // Filtragem local instantânea na vitrine
  const cartasFiltradas = cartas.filter((carta) => {
    const bateNome = carta.nome_carta.toLowerCase().includes(filtroNome.toLowerCase());
    const bateEstado = filtroEstado === 'Todas' || carta.estado === filtroEstado;
    return bateNome && bateEstado;
  });

  const getBadgeClass = (estado) => {
    if (estado === 'Nova') return 'badge badge-nova';
    if (estado === 'Quase Nova') return 'badge badge-quase';
    if (estado === 'Jogada') return 'badge badge-jogada';
    return 'badge badge-danificada';
  };

  const abrirModalAnunciar = () => {
    if (!usuario) {
      alert('Clique em "Entrar (Teste)" no topo direito para simular um treinador logado.');
      return;
    }
    setModalAnunciarAberto(true);
  };

  const handleBuscarTcg = async (e) => {
    e.preventDefault();
    if (!buscaTcg.trim()) return;
    setBuscandoTcg(true);
    try {
      const lista = await buscarCartasPorNome(buscaTcg, 8);
      setResultadosTcg(lista);
    } catch (err) {
      alert('Erro ao buscar cartas na Pokémon TCG API.');
    } finally {
      setBuscandoTcg(false);
    }
  };

  const handlePublicar = async (e) => {
    e.preventDefault();
    if (!cartaEscolhida || !cartaDesejada.trim()) return;

    try {
      await api.post('/cartas', {
        usuario_id: usuario.id,
        ...cartaEscolhida,
        estado: estadoCarta,
        carta_desejada: cartaDesejada,
      });

      // Limpa e fecha o modal
      setModalAnunciarAberto(false);
      setCartaEscolhida(null);
      setCartaDesejada('');
      setResultadosTcg([]);
      setBuscaTcg('');
      carregarCartas();
    } catch (err) {
      alert('Erro ao publicar anúncio. Confirme se existe um usuário com ID 1 no banco.');
    }
  };

  const montarLinkWhatsapp = (carta) => {
    const telefone = (carta.usuario?.contato || '5541999999999').replace(/\D/g, '');
    const numeroComDdi = telefone.startsWith('55') ? telefone : `55${telefone}`;
    const texto = encodeURIComponent(
      `Olá! Vi sua carta *${carta.nome_carta}* (${carta.colecao}) no PokéTrade e tenho interesse em negociar a troca!`
    );
    return `https://wa.me/${numeroComDdi}?text=${texto}`;
  };

  return (
    <div>
      {/* 1. NAVBAR */}
      <nav className="navbar">
        <div className="brand">
          <span className="pokeball-dot" />
          PokéTrade
        </div>

        <div className="nav-actions">
          <button className="btn btn-primary" onClick={abrirModalAnunciar}>
            + Anunciar Carta
          </button>

          {usuario ? (
            <div className="user-pill">
              <span>{usuario.nome}</span>
              <button
                onClick={() => setUsuario(null)}
                style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontWeight: 700 }}
              >
                Sair
              </button>
            </div>
          ) : (
            <button
              className="btn btn-outline"
              onClick={() => setUsuario({ id: 1, nome: 'Ash (ID 1)', contato: '41999999999' })}
            >
              Entrar (Teste)
            </button>
          )}
        </div>
      </nav>

      {/* 2. HERO BANNER */}
      <header className="hero">
        <h1>Troque suas cartas Pokémon com segurança</h1>
        <p>
          Encontre treinadores, compare o estado de conservação e combine a troca diretamente pelo WhatsApp.
        </p>
      </header>

      {/* 3. BARRA DE BUSCA E FILTROS */}
      <div className="container">
        <div className="filter-bar">
          <input
            type="text"
            className="search-input"
            placeholder="Buscar carta na vitrine (ex: Charizard, Pikachu...)"
            value={filtroNome}
            onChange={(e) => setFiltroNome(e.target.value)}
          />

          <div className="filter-pills">
            {ESTADOS.map((item) => (
              <button
                key={item}
                className={`pill ${filtroEstado === item ? 'active' : ''}`}
                onClick={() => setFiltroEstado(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {erroApi && (
          <div style={{ background: '#fee2e2', color: '#991b1b', padding: 12, borderRadius: 8, marginBottom: 16 }}>
            {erroApi}
          </div>
        )}

        {/* 4. VITRINE DE CARTAS */}
        <div className="section-header">
          <h2>Disponíveis para Troca</h2>
          <span style={{ color: '#64748b', fontSize: '0.9rem' }}>
            {cartasFiltradas.length} {cartasFiltradas.length === 1 ? 'carta encontrada' : 'cartas encontradas'}
          </span>
        </div>

        {cartasFiltradas.length === 0 ? (
          <div className="empty-state">
            <h3>Nenhuma carta encontrada</h3>
            <p style={{ marginTop: 6 }}>Tente limpar os filtros ou clique em "+ Anunciar Carta" para publicar a primeira.</p>
          </div>
        ) : (
          <div className="cards-grid">
            {cartasFiltradas.map((carta) => (
              <div key={carta.id} className="trade-card" onClick={() => setCartaDetalhes(carta)}>
                <div className="card-image-box">
                  <span className={getBadgeClass(carta.estado)}>{carta.estado}</span>
                  <img src={carta.imagem_oficial_url} alt={carta.nome_carta} />
                </div>

                <div className="card-body">
                  <span className="card-set">{carta.colecao || 'Coleção Oficial'}</span>
                  <h3 className="card-title">{carta.nome_carta}</h3>

                  <div className="want-box">
                    <span>Procura em troca:</span>
                    <strong>{carta.carta_desejada}</strong>
                  </div>
                </div>

                <div className="card-footer">
                  <span>Treinador: <strong>{carta.usuario?.nome || `#${carta.usuario_id}`}</strong></span>
                  <span style={{ color: '#ef4444', fontWeight: 700 }}>Ver troca →</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. MODAL DE DETALHES / PROPOR TROCA */}
      {cartaDetalhes && (
        <div className="modal-backdrop" onClick={() => setCartaDetalhes(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detalhes da Troca</h2>
              <button className="close-btn" onClick={() => setCartaDetalhes(null)}>✕</button>
            </div>

            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center' }}>
              <img
                src={cartaDetalhes.imagem_oficial_url}
                alt={cartaDetalhes.nome_carta}
                style={{ width: 180, borderRadius: 10, margin: '0 auto' }}
              />

              <div style={{ flex: 1, minWidth: 220, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span className="card-set">{cartaDetalhes.colecao}</span>
                <h2 style={{ fontSize: '1.5rem' }}>{cartaDetalhes.nome_carta}</h2>
                <p><strong>Estado:</strong> {cartaDetalhes.estado}</p>
                <p><strong>Anunciante:</strong> {cartaDetalhes.usuario?.nome || `Treinador #${cartaDetalhes.usuario_id}`}</p>

                <div className="want-box">
                  <span>Carta desejada em troca:</span>
                  <strong>{cartaDetalhes.carta_desejada}</strong>
                </div>

                <a
                  href={montarLinkWhatsapp(cartaDetalhes)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-whatsapp"
                  style={{ marginTop: 8 }}
                >
                  Chamar no WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. MODAL DE ANUNCIAR CARTA */}
      {modalAnunciarAberto && (
        <div className="modal-backdrop" onClick={() => setModalAnunciarAberto(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Anunciar Nova Carta</h2>
              <button className="close-btn" onClick={() => setModalAnunciarAberto(false)}>✕</button>
            </div>

            <form onSubmit={handleBuscarTcg} style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                className="search-input"
                placeholder="Pesquisar Pokémon na API (ex: Mewtwo)"
                value={buscaTcg}
                onChange={(e) => setBuscaTcg(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" disabled={buscandoTcg}>
                {buscandoTcg ? '...' : 'Buscar'}
              </button>
            </form>

            {resultadosTcg.length > 0 && (
              <div className="tcg-results">
                {resultadosTcg.map((item) => (
                  <div
                    key={item.api_carta_id}
                    className={`tcg-item ${cartaEscolhida?.api_carta_id === item.api_carta_id ? 'selected' : ''}`}
                    onClick={() => setCartaEscolhida(item)}
                  >
                    <img src={item.imagem_oficial_url} alt={item.nome_carta} />
                    <p style={{ fontSize: '0.72rem', fontWeight: 700, marginTop: 4 }}>{item.nome_carta}</p>
                  </div>
                ))}
              </div>
            )}

            {cartaEscolhida && (
              <form onSubmit={handlePublicar} style={{ marginTop: 16 }}>
                <div className="form-group">
                  <label>Carta selecionada</label>
                  <input type="text" value={`${cartaEscolhida.nome_carta} (${cartaEscolhida.colecao})`} disabled />
                </div>

                <div className="form-group">
                  <label>Estado de conservação</label>
                  <select value={estadoCarta} onChange={(e) => setEstadoCarta(e.target.value)}>
                    <option value="Nova">Nova</option>
                    <option value="Quase Nova">Quase Nova</option>
                    <option value="Jogada">Jogada</option>
                    <option value="Danificada">Danificada</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>O que você quer em troca?</label>
                  <input
                    type="text"
                    placeholder="Ex: Charizard VMAX ou cartas de água"
                    value={cartaDesejada}
                    onChange={(e) => setCartaDesejada(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Publicar na Vitrine
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}