import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { propostaService } from '../../services/propostaService';
import { extrairMensagemErro } from '../../utils/apiError';
import PropostaCard from '../../components/propostas/PropostaCard';
import LoadingScreen from '../../components/common/LoadingScreen';
import './PropostasPage.css';

export default function PropostasPage() {
  const [aba, setAba] = useState('recebidas');
  const [recebidas, setRecebidas] = useState([]);
  const [enviadas, setEnviadas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [processandoId, setProcessandoId] = useState(null);
  const [erro, setErro] = useState('');

  const carregarPropostas = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const [listaRec, listaEnv] = await Promise.all([
        propostaService.listarRecebidas(),
        propostaService.listarEnviadas()
      ]);
      setRecebidas(listaRec);
      setEnviadas(listaEnv);
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível carregar suas propostas.'));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarPropostas();
  }, [carregarPropostas]);

  const executarAcao = async (id, acaoAsync, mensagemFallback) => {
    setProcessandoId(id);
    setErro('');
    try {
      await acaoAsync();
      await carregarPropostas();
    } catch (err) {
      setErro(extrairMensagemErro(err, mensagemFallback));
    } finally {
      setProcessandoId(null);
    }
  };

  const modoRecebida = aba === 'recebidas';
  const listaAtual = modoRecebida ? recebidas : enviadas;
  const pendentesCount = recebidas.filter((p) => p.status === 'pendente').length;

  return (
    <div>
      <div className="pt-propostas-header">
        <div>
          <h1 className="pt-page-title">Central de Propostas</h1>
          <p className="pt-page-subtitle">
            Gerencie ofertas recebidas nos seus anúncios e propostas enviadas a outros treinadores.
          </p>
        </div>

        <button
          type="button"
          className="pt-btn pt-btn-ghost"
          onClick={carregarPropostas}
          disabled={carregando}
        >
          {carregando ? 'Sincronizando...' : 'Atualizar'}
        </button>
      </div>

      <div className="pt-propostas-tabs">
        <button
          type="button"
          className={`pt-mode-chip ${modoRecebida ? 'active' : ''}`}
          onClick={() => setAba('recebidas')}
        >
          Recebidas ({recebidas.length}){pendentesCount > 0 ? ` • ${pendentesCount} pendente(s)` : ''}
        </button>
        <button
          type="button"
          className={`pt-mode-chip ${!modoRecebida ? 'active' : ''}`}
          onClick={() => setAba('enviadas')}
        >
          Enviadas ({enviadas.length})
        </button>
      </div>

      {erro && <div className="pt-alert-error">{erro}</div>}

      {carregando ? (
        <LoadingScreen mensagem="Sincronizando propostas..." />
      ) : listaAtual.length === 0 ? (
        <div className="pt-empty-box">
          <h3>
            {modoRecebida
              ? 'Nenhuma proposta recebida no momento'
              : 'Você ainda não enviou nenhuma proposta'}
          </h3>
          <p className="pt-empty-desc">
            Explore os anúncios disponíveis na vitrine para enviar propostas de troca ou compra.
          </p>
          <Link to="/" className="pt-btn pt-btn-primary">
            Explorar Vitrine
          </Link>
        </div>
      ) : (
        <div className="pt-propostas-list">
          {listaAtual.map((prop) => (
            <PropostaCard
              key={prop.id}
              proposta={prop}
              modoRecebida={modoRecebida}
              processando={processandoId === prop.id}
              onResponder={(id, status) =>
                executarAcao(
                  id,
                  () => propostaService.responderProposta(id, status),
                  'Erro ao atualizar proposta.'
                )
              }
              onCancelar={(id) =>
                executarAcao(
                  id,
                  () => propostaService.cancelarProposta(id),
                  'Erro ao cancelar proposta.'
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}