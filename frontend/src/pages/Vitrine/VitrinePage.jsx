import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { cartaService } from '../../services/cartaService';
import CardImage from '../../components/common/CardImage';
import LoadingScreen from '../../components/common/LoadingScreen';
import AnunciarCartaModal from '../../components/modals/AnunciarCartaModal';
import DetalhesCartaModal from '../../components/modals/DetalhesCartaModal';
import './VitrinePage.css';
import {
  UFS_BRASIL,
  OPCOES_PADRAO,
  LABEL_NEGOCIACAO,
  getClasseCondicao,
  extrairSiglaCondicao
} from '../../utils/constants';

export default function VitrinePage() {
  const { usuario, autenticado } = useAuth();
  const navigate = useNavigate();

  const [opcoes, setOpcoes] = useState(OPCOES_PADRAO);
  const [cartas, setCartas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroApi, setErroApi] = useState('');

  const [filtrosAbertos, setFiltrosAbertos] = useState(true);
  const [gradeEspacosa, setGradeEspacosa] = useState(false);
  const [somenteMinhaRegiao, setSomenteMinhaRegiao] = useState(false);
  const [ordenacao, setOrdenacao] = useState('recentes');

  const [filtros, setFiltros] = useState({
    nome: '',
    estado: '',
    tipo_negociacao: '',
    cidade: '',
    uf: ''
  });

  const [modalAnunciarAberto, setModalAnunciarAberto] = useState(false);
  const [cartaSelecionada, setCartaSelecionada] = useState(null);

  useEffect(() => {
    cartaService.obterOpcoes().then(setOpcoes);
  }, []);

  const carregarVitrine = useCallback(async () => {
    setCarregando(true);
    try {
      const ufEfetiva = somenteMinhaRegiao && usuario?.estado_uf ? usuario.estado_uf : filtros.uf;
      const lista = await cartaService.listarVitrine({
        ...filtros,
        uf: ufEfetiva
      });
      setCartas(lista);
      setErroApi('');
    } catch {
      setErroApi('Não foi possível carregar a vitrine. Verifique se o servidor está rodando na porta 3000.');
    } finally {
      setCarregando(false);
    }
  }, [filtros, somenteMinhaRegiao, usuario?.estado_uf]);

  useEffect(() => {
    carregarVitrine();
  }, [carregarVitrine]);

  const cartasOrdenadas = useMemo(() => {
    const copia = [...cartas];
    if (ordenacao === 'menor_preco') {
      return copia.sort((a, b) => (Number(a.preco_referencia) || 999999) - (Number(b.preco_referencia) || 999999));
    }
    if (ordenacao === 'maior_preco') {
      return copia.sort((a, b) => (Number(b.preco_referencia) || 0) - (Number(a.preco_referencia) || 0));
    }
    return copia;
  }, [cartas, ordenacao]);

  const abrirAnuncio = () => {
    if (!autenticado) {
      navigate('/login');
      return;
    }
    setModalAnunciarAberto(true);
  };

  return (
    <div className="pt-vitrine-wrap">
      <div className="pt-promo-strip">
        <div className="pt-promo-left">
          <span className="pt-promo-tag">PokéWallet Live</span>
          <span>Cotações de referência TCGplayer integradas automaticamente em cada anúncio.</span>
        </div>
        <span style={{ fontSize: '0.76rem', opacity: 0.9 }}>
          {usuario?.cidade ? `${usuario.cidade} - ${usuario.estado_uf}` : 'Brasil • Trocas & Vendas'}
        </span>
      </div>

      {erroApi && <div className="pt-alert-error" style={{ marginTop: 14 }}>{erroApi}</div>}

      <div className="pt-toolbar">
        <div className="pt-toolbar-left">
          <button
            type="button"
            className={`pt-online-pill ${somenteMinhaRegiao ? 'active' : ''}`}
            onClick={() => {
              if (!usuario?.estado_uf) {
                navigate('/perfil');
                return;
              }
              setSomenteMinhaRegiao(!somenteMinhaRegiao);
            }}
          >
            <span className="pt-live-dot" />
            <span>{usuario?.estado_uf ? `Minha Região (${usuario.estado_uf})` : 'Definir Região'}</span>
          </button>

          <button
            type="button"
            className={`pt-mode-chip ${filtros.tipo_negociacao === '' ? 'active' : ''}`}
            onClick={() => setFiltros((f) => ({ ...f, tipo_negociacao: '' }))}
          >
            Todas
          </button>
          {opcoes.tipos_negociacao.map((tipo) => (
            <button
              key={tipo}
              type="button"
              className={`pt-mode-chip ${filtros.tipo_negociacao === tipo ? 'active' : ''}`}
              onClick={() => setFiltros((f) => ({ ...f, tipo_negociacao: tipo }))}
            >
              {LABEL_NEGOCIACAO[tipo] || tipo}
            </button>
          ))}
        </div>

        <div className="pt-toolbar-right">
          <select
            className="pt-select-compact"
            value={ordenacao}
            onChange={(e) => setOrdenacao(e.target.value)}
          >
            <option value="recentes">Mais recentes</option>
            <option value="menor_preco">Menor preço ref.</option>
            <option value="maior_preco">Maior preço ref.</option>
          </select>

          <button
            type="button"
            className="pt-icon-btn"
            title="Alternar densidade da grade"
            onClick={() => setGradeEspacosa(!gradeEspacosa)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
            </svg>
          </button>

          <button
            type="button"
            className="pt-icon-btn"
            title="Mostrar/ocultar filtros"
            onClick={() => setFiltrosAbertos(!filtrosAbertos)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 6h16M7 12h10M10 18h4" />
            </svg>
          </button>
        </div>
      </div>

      {filtrosAbertos && (
        <form
          className="pt-filter-drawer"
          onSubmit={(e) => {
            e.preventDefault();
            carregarVitrine();
          }}
        >
          <input
            type="text"
            className="pt-input"
            placeholder="Buscar Pokémon na vitrine (ex: Charizard, Pikachu...)"
            value={filtros.nome}
            onChange={(e) => setFiltros((f) => ({ ...f, nome: e.target.value }))}
          />

          <select
            className="pt-select"
            value={filtros.estado}
            onChange={(e) => setFiltros((f) => ({ ...f, estado: e.target.value }))}
          >
            <option value="">Qualquer conservação</option>
            {opcoes.estados.map((est) => (
              <option key={est} value={est}>{est}</option>
            ))}
          </select>

          <input
            type="text"
            className="pt-input"
            placeholder="Cidade do treinador"
            value={filtros.cidade}
            onChange={(e) => setFiltros((f) => ({ ...f, cidade: e.target.value }))}
          />

          <select
            className="pt-select"
            value={filtros.uf}
            disabled={somenteMinhaRegiao}
            onChange={(e) => setFiltros((f) => ({ ...f, uf: e.target.value }))}
          >
            <option value="">UF</option>
            {UFS_BRASIL.map((uf) => (
              <option key={uf} value={uf}>{uf}</option>
            ))}
          </select>

          <button type="submit" className="pt-btn pt-btn-primary">
            Filtrar
          </button>
        </form>
      )}

      <div className="pt-section-meta">
        <span>Vitrine pública de negociações</span>
        <strong>
          {cartasOrdenadas.length}{' '}
          {cartasOrdenadas.length === 1 ? 'carta disponível' : 'cartas disponíveis'}
        </strong>
      </div>

      {carregando ? (
        <LoadingScreen mensagem="Sincronizando cartas da vitrine..." />
      ) : cartasOrdenadas.length === 0 ? (
        <div className="pt-empty-box">
          <h3>Nenhuma carta encontrada com esses filtros</h3>
          <p>Ajuste a região ou clique em "+ Anunciar Carta" abaixo para publicar.</p>
        </div>
      ) : (
        <div className={`pt-cards-grid ${gradeEspacosa ? 'spacious' : ''}`}>
          {cartasOrdenadas.map((carta) => (
            <article
              key={carta.id}
              className="pt-card-tile"
              onClick={() => setCartaSelecionada(carta)}
            >
              <div className="pt-card-art-wrap">
                <div className="pt-card-top-badges">
                  <span className={getClasseCondicao(carta.estado)}>
                    {extrairSiglaCondicao(carta.estado)}
                  </span>
                  <span className="pt-deal-pill">
                    {LABEL_NEGOCIACAO[carta.tipo_negociacao] || carta.tipo_negociacao}
                  </span>
                </div>

                <CardImage
                  src={carta.imagem_oficial_url || carta.imagem_url}
                  alt={carta.nome_carta}
                />

                {carta.preco_referencia != null && (
                  <span className="pt-price-tag pt-card-price-pos">
                    US$ {Number(carta.preco_referencia).toFixed(2)}
                  </span>
                )}
              </div>

              <div className="pt-card-meta">
                <span className="pt-card-name">{carta.nome_carta}</span>
                <span className="pt-card-set">{carta.colecao || 'Coleção Pokémon TCG'}</span>

                <div className="pt-card-trainer-row">
                  <span className="pt-trainer-name">
                    <span className="pt-status-dot" />
                    {carta.usuario?.nome || `Treinador #${carta.usuario_id}`}
                  </span>
                  {carta.usuario?.estado_uf && (
                    <span className="pt-uf-badge">{carta.usuario.estado_uf}</span>
                  )}
                </div>

                {carta.carta_desejada && (
                  <div className="pt-card-want">
                    Busca: <strong>{carta.carta_desejada}</strong>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="pt-bottom-dock">
        <div className="pt-dock-inner">
          <button type="button" className="pt-dock-btn pt-dock-primary" onClick={abrirAnuncio}>
            + Anunciar Carta
          </button>
        </div>
      </div>

      <AnunciarCartaModal
        aberto={modalAnunciarAberto}
        opcoes={opcoes}
        onFechar={() => setModalAnunciarAberto(false)}
        onPublicado={carregarVitrine}
      />

      <DetalhesCartaModal
        carta={cartaSelecionada}
        onFechar={() => setCartaSelecionada(null)}
      />
    </div>
  );
}