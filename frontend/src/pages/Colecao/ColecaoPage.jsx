import { useState, useEffect, useCallback } from 'react';
import { cartaService } from '../../services/cartaService';
import { OPCOES_PADRAO, getClasseCondicao, extrairSiglaCondicao } from '../../utils/constants';
import CardImage from '../../components/common/CardImage';
import LoadingScreen from '../../components/common/LoadingScreen';
import AnunciarCartaModal from '../../components/modals/AnunciarCartaModal';
import EditarCartaModal from '../../components/modals/EditarCartaModal';
import './ColecaoPage.css';

export default function ColecaoPage() {
  const [cartas, setCartas] = useState([]);
  const [opcoes, setOpcoes] = useState(OPCOES_PADRAO);
  const [carregando, setCarregando] = useState(true);
  const [filtroStatus, setFiltroStatus] = useState('todos');
  const [modalAberto, setModalAberto] = useState(false);
  const [cartaEmEdicao, setCartaEmEdicao] = useState(null);

  const carregarDados = useCallback(async () => {
    setCarregando(true);
    try {
      const [lista, ops] = await Promise.all([
        cartaService.listarMinhasCartas(),
        cartaService.obterOpcoes()
      ]);
      setCartas(lista);
      setOpcoes(ops);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  const handleConcluirTroca = async (id) => {
    try {
      await cartaService.marcarComoTrocada(id);
      carregarDados();
    } catch (err) {
      alert(err.response?.data?.erro || 'Erro ao atualizar status da carta.');
    }
  };

  const handleRemover = async (id) => {
    try {
      await cartaService.removerAnuncio(id);
      carregarDados();
    } catch (err) {
      alert(err.response?.data?.erro || 'Erro ao remover anúncio.');
    }
  };

  const filtradas = cartas.filter((c) => filtroStatus === 'todos' || c.status === filtroStatus);

  return (
    <div>
      <div className="pt-colecao-header">
        <div>
          <h1>Minha Coleção Anunciada</h1>
          <p style={{ fontSize: '0.84rem', color: 'var(--pt-text-muted)', marginTop: 4 }}>
            Gerencie seus anúncios ativos e acompanhe cartas já negociadas.
          </p>
        </div>

        <button type="button" className="pt-btn pt-btn-primary" onClick={() => setModalAberto(true)}>
          + Anunciar Nova Carta
        </button>
      </div>

      <div className="pt-colecao-tabs">
        {[
          { id: 'todos', label: `Todas (${cartas.length})` },
          { id: 'disponivel', label: `Disponíveis (${cartas.filter((c) => c.status === 'disponivel').length})` },
          { id: 'trocada', label: `Concluídas (${cartas.filter((c) => c.status === 'trocada').length})` }
        ].map((aba) => (
          <button
            key={aba.id}
            type="button"
            className={`pt-mode-chip ${filtroStatus === aba.id ? 'active' : ''}`}
            onClick={() => setFiltroStatus(aba.id)}
          >
            {aba.label}
          </button>
        ))}
      </div>

      {carregando ? (
        <LoadingScreen mensagem="Carregando sua coleção..." />
      ) : filtradas.length === 0 ? (
        <div className="pt-empty-box">
          <h3>Nenhuma carta nesta categoria</h3>
          <p>Publique suas cartas repetidas para começar a receber propostas.</p>
        </div>
      ) : (
        <div className="pt-colecao-grid">
          {filtradas.map((carta) => (
            <div key={carta.id} className="pt-colecao-card">
              <div className="pt-card-art-wrap">
                <div className="pt-card-top-badges">
                  <span className={getClasseCondicao(carta.estado)}>
                    {extrairSiglaCondicao(carta.estado)}
                  </span>
                  <span className="pt-deal-pill">{carta.status}</span>
                </div>
                <CardImage
                  src={carta.imagem_oficial_url || carta.imagem_url}
                  alt={carta.nome_carta}
                />
              </div>

              <div className="pt-card-meta">
                <span className="pt-card-name">{carta.nome_carta}</span>
                <span className="pt-card-set">{carta.colecao || 'Pokémon TCG'}</span>

                <div className="pt-colecao-actions">
                  {carta.status === 'disponivel' && (
                    <>
                      <button
                        type="button"
                        className="pt-btn pt-btn-ghost"
                        style={{ flex: 1, fontSize: '0.74rem', padding: '7px 8px' }}
                        onClick={() => setCartaEmEdicao(carta)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="pt-btn pt-btn-ghost"
                        style={{ flex: 1, fontSize: '0.74rem', padding: '7px 8px' }}
                        onClick={() => handleConcluirTroca(carta.id)}
                      >
                        Concluir
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className="pt-btn pt-btn-danger"
                    style={{ fontSize: '0.74rem', padding: '7px 10px' }}
                    onClick={() => handleRemover(carta.id)}
                  >
                    Excluir
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AnunciarCartaModal
        aberto={modalAberto}
        opcoes={opcoes}
        onFechar={() => setModalAberto(false)}
        onPublicado={carregarDados}
      />

      <EditarCartaModal
        carta={cartaEmEdicao}
        opcoes={opcoes}
        onFechar={() => setCartaEmEdicao(null)}
        onAtualizado={carregarDados}
      />
    </div>
  );
}