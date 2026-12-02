import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { cartaService } from '../../services/cartaService';
import { propostaService } from '../../services/propostaService';
import { LABEL_NEGOCIACAO, getClasseCondicao, extrairSiglaCondicao } from '../../utils/constants';
import { montarLinkWhatsappSeguro } from '../../utils/security';
import MediaGallery from '../common/MediaGallery';

export default function DetalhesCartaModal({ carta, onFechar, onPropostaEnviada }) {
  const { usuario, autenticado } = useAuth();
  const [minhasCartas, setMinhasCartas] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [feedbackProposta, setFeedbackProposta] = useState('');
  const [erroProposta, setErroProposta] = useState('');
  const [propostaForm, setPropostaForm] = useState({
    carta_ofertada_id: '',
    valor_ofertado: '',
    mensagem: ''
  });

  const ehMinhaCarta = Boolean(usuario && carta && Number(usuario.id) === Number(carta.usuario_id));

  const { listaMidias, apenasCatalogo } = useMemo(() => {
    if (!carta) return { listaMidias: [], apenasCatalogo: false };
    const reais = [];
    const urlsAdicionadas = new Set();

    if (Array.isArray(carta.midias)) {
      carta.midias.forEach((m, idx) => {
        if (m?.url && !urlsAdicionadas.has(m.url)) {
          urlsAdicionadas.add(m.url);
          reais.push({
            url: m.url,
            tipo: m.tipo === 'video' ? 'video' : 'imagem',
            rotulo: `${carta.nome_carta} (${m.tipo === 'video' ? 'Vídeo' : `Foto Real ${idx + 1}`})`
          });
        }
      });
    }

    if (carta.foto_real_url && !urlsAdicionadas.has(carta.foto_real_url)) {
      urlsAdicionadas.add(carta.foto_real_url);
      reais.unshift({
        url: carta.foto_real_url,
        tipo: 'imagem',
        rotulo: `${carta.nome_carta} (Foto Real)`
      });
    }

    if (reais.length > 0) {
      return { listaMidias: reais, apenasCatalogo: false };
    }

    const urlOficial = carta.imagem_oficial_url || carta.imagem_url;
    return {
      listaMidias: urlOficial
        ? [{ url: urlOficial, tipo: 'imagem', rotulo: `${carta.nome_carta} (Catálogo)` }]
        : [],
      apenasCatalogo: true
    };
  }, [carta]);

  useEffect(() => {
    setFeedbackProposta('');
    setErroProposta('');
    setPropostaForm({ carta_ofertada_id: '', valor_ofertado: '', mensagem: '' });

    if (autenticado && carta && !ehMinhaCarta) {
      cartaService
        .listarMinhasCartas()
        .then((lista) => setMinhasCartas(lista.filter((c) => c.status === 'disponivel')))
        .catch(() => setMinhasCartas([]));
    }
  }, [carta, autenticado, ehMinhaCarta]);

  if (!carta) return null;

  const linkWhatsapp = montarLinkWhatsappSeguro(carta);

  const handleEnviarProposta = async (e) => {
    e.preventDefault();
    setErroProposta('');
    setFeedbackProposta('');
    setEnviando(true);

    try {
      await propostaService.enviarProposta({
        carta_alvo_id: carta.id,
        carta_ofertada_id: propostaForm.carta_ofertada_id ? Number(propostaForm.carta_ofertada_id) : undefined,
        valor_ofertado: propostaForm.valor_ofertado !== '' ? Number(propostaForm.valor_ofertado) : undefined,
        mensagem: propostaForm.mensagem.trim() || undefined
      });

      setFeedbackProposta('Proposta enviada com sucesso! Acompanhe a resposta na aba Propostas.');
      setPropostaForm({ carta_ofertada_id: '', valor_ofertado: '', mensagem: '' });
      onPropostaEnviada?.();
    } catch (err) {
      setErroProposta(err.response?.data?.erro || 'Não foi possível enviar a proposta.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="pt-modal-backdrop" onClick={onFechar}>
      <div className="pt-modal pt-modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="pt-modal-header">
          <h2>Detalhes do Anúncio</h2>
          <button type="button" className="pt-close-btn" onClick={onFechar}>✕</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 26 }}>
          <div>
            <MediaGallery midias={listaMidias} altPadrao={carta.nome_carta} />
            {apenasCatalogo && (
              <p style={{ fontSize: '0.73rem', color: 'var(--pt-text-soft)', marginTop: 8, textAlign: 'center' }}>
                Imagem ilustrativa de catálogo (vendedor não anexou fotos reais).
              </p>
            )}
          </div>

          <div>
            <span style={{ fontSize: '0.78rem', color: 'var(--pt-text-soft)' }}>
              {carta.colecao || 'Pokémon TCG'}
            </span>
            <h3 style={{ fontSize: '1.45rem', margin: '4px 0 12px' }}>{carta.nome_carta}</h3>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              <span className={getClasseCondicao(carta.estado)}>{carta.estado}</span>
              <span className="pt-deal-pill">
                {LABEL_NEGOCIACAO[carta.tipo_negociacao] || carta.tipo_negociacao}
              </span>
              {carta.preco_referencia != null && (
                <span className="pt-price-tag">
                  Ref: US$ {Number(carta.preco_referencia).toFixed(2)}
                </span>
              )}
            </div>

            <p style={{ fontSize: '0.86rem', color: 'var(--pt-text-muted)', marginBottom: 6 }}>
              <strong style={{ color: 'var(--pt-text)' }}>Treinador:</strong>{' '}
              {carta.usuario?.nome || `Treinador #${carta.usuario_id}`}
              {carta.usuario?.cidade && ` • ${carta.usuario.cidade}/${carta.usuario.estado_uf}`}
            </p>

            {carta.carta_desejada && (
              <p style={{ fontSize: '0.86rem', color: 'var(--pt-text-muted)', marginBottom: 16 }}>
                <strong style={{ color: '#5eead4' }}>Procura em troca:</strong> {carta.carta_desejada}
              </p>
            )}

            {ehMinhaCarta ? (
              <div className="pt-alert-success">
                Este anúncio pertence à sua coleção. Gerencie o status dele na aba <strong>Coleção</strong>.
              </div>
            ) : !autenticado ? (
              <div style={{ padding: 16, borderRadius: 12, background: 'var(--pt-bg)', border: '1px solid var(--pt-border)' }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--pt-text-muted)', marginBottom: 12 }}>
                  Faça login para enviar uma proposta formal de troca ou compra.
                </p>
                <Link to="/login" className="pt-btn pt-btn-primary pt-btn-full">
                  Entrar para Negociar
                </Link>
              </div>
            ) : (
              <form
                onSubmit={handleEnviarProposta}
                style={{
                  padding: 16,
                  borderRadius: 14,
                  background: 'var(--pt-bg)',
                  border: '1px solid rgba(20, 184, 166, 0.28)'
                }}
              >
                <h4 style={{ fontSize: '0.88rem', color: '#5eead4', marginBottom: 12 }}>
                  Montar Proposta Formal
                </h4>

                {carta.tipo_negociacao !== 'venda' && (
                  <div className="pt-field">
                    <label>Oferecer carta da minha coleção</label>
                    <select
                      className="pt-select"
                      value={propostaForm.carta_ofertada_id}
                      onChange={(e) => setPropostaForm((p) => ({ ...p, carta_ofertada_id: e.target.value }))}
                    >
                      <option value="">-- Selecione uma carta (opcional) --</option>
                      {minhasCartas.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nome_carta} ({extrairSiglaCondicao(c.estado)})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {carta.tipo_negociacao !== 'troca' && (
                  <div className="pt-field">
                    <label>Valor ofertado (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      className="pt-input"
                      placeholder="Ex: 120.00"
                      value={propostaForm.valor_ofertado}
                      onChange={(e) => setPropostaForm((p) => ({ ...p, valor_ofertado: e.target.value }))}
                    />
                  </div>
                )}

                <div className="pt-field">
                  <label>Mensagem ao treinador</label>
                  <input
                    type="text"
                    className="pt-input"
                    placeholder="Ex: Tenho interesse! Podemos combinar?"
                    value={propostaForm.mensagem}
                    onChange={(e) => setPropostaForm((p) => ({ ...p, mensagem: e.target.value }))}
                  />
                </div>

                {erroProposta && <div className="pt-alert-error">{erroProposta}</div>}
                {feedbackProposta && <div className="pt-alert-success">{feedbackProposta}</div>}

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button type="submit" className="pt-btn pt-btn-primary" style={{ flex: 1 }} disabled={enviando}>
                    {enviando ? 'Enviando...' : 'Enviar Proposta'}
                  </button>

                  {linkWhatsapp && (
                    <a
                      href={linkWhatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pt-btn pt-btn-whatsapp"
                    >
                      WhatsApp
                    </a>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}