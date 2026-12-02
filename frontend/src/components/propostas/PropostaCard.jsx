import { extrairSiglaCondicao } from '../../utils/constants';
import { montarLinkWhatsappSeguro } from '../../utils/security';
import CardImage from '../common/CardImage';

const LABEL_STATUS = {
  pendente: 'Pendente',
  aceita: 'Aceita',
  recusada: 'Recusada',
  cancelada: 'Cancelada'
};

export default function PropostaCard({
  proposta,
  modoRecebida,
  processando,
  onResponder,
  onCancelar
}) {
  const { id, status, carta_alvo, carta_ofertada, valor_ofertado, mensagem, ofertante } = proposta;
  const outroTreinador = modoRecebida ? ofertante : carta_alvo?.usuario;
  const isPendente = status === 'pendente';

  const linkWhatsapp = status === 'aceita'
    ? montarLinkWhatsappSeguro({
        nome_carta: carta_alvo?.nome_carta || 'Carta Pokémon',
        usuario: outroTreinador
      })
    : null;

  return (
    <article className="pt-proposta-card">
      <div>
        <div className="pt-proposta-cards-pair">
          <div className="pt-proposta-item">
            <div className="pt-proposta-thumb">
              <CardImage src={carta_alvo?.imagem_oficial_url} alt={carta_alvo?.nome_carta} />
            </div>
            <div>
              <span className="pt-proposta-role">
                {modoRecebida ? 'Seu anúncio' : 'Carta desejada'}
              </span>
              <p className="pt-proposta-card-title">{carta_alvo?.nome_carta}</p>
              <span className="pt-proposta-card-cond">
                {extrairSiglaCondicao(carta_alvo?.estado)}
              </span>
            </div>
          </div>

          {(carta_ofertada || valor_ofertado != null) && (
            <span className="pt-proposta-exchange-icon">⇄</span>
          )}

          {carta_ofertada && (
            <div className="pt-proposta-item">
              <div className="pt-proposta-thumb">
                <CardImage src={carta_ofertada.imagem_oficial_url} alt={carta_ofertada.nome_carta} />
              </div>
              <div>
                <span className="pt-proposta-role accent">Carta ofertada</span>
                <p className="pt-proposta-card-title">{carta_ofertada.nome_carta}</p>
                <span className="pt-proposta-card-cond">
                  {extrairSiglaCondicao(carta_ofertada.estado)}
                </span>
              </div>
            </div>
          )}

          {valor_ofertado != null && (
            <div className="pt-proposta-item pt-proposta-valor-box">
              <div>
                <span className="pt-proposta-role gold">Valor ofertado</span>
                <p className="pt-proposta-valor">R$ {Number(valor_ofertado).toFixed(2)}</p>
              </div>
            </div>
          )}
        </div>

        <div className="pt-proposta-meta">
          <span className={`pt-status-badge pt-status-${status}`}>
            {LABEL_STATUS[status] || status}
          </span>
          <span>
            {modoRecebida ? 'Ofertante:' : 'Anunciante:'}{' '}
            <strong className="pt-text-strong">{outroTreinador?.nome || 'Treinador'}</strong>
            {outroTreinador?.cidade && ` (${outroTreinador.cidade}/${outroTreinador.estado_uf})`}
          </span>
        </div>

        {mensagem && <div className="pt-proposta-msg">"{mensagem}"</div>}
      </div>

      <div className="pt-proposta-actions">
        {modoRecebida && isPendente && (
          <>
            <button
              type="button"
              className="pt-btn pt-btn-primary"
              disabled={processando}
              onClick={() => onResponder(id, 'aceita')}
            >
              Aceitar
            </button>
            <button
              type="button"
              className="pt-btn pt-btn-danger"
              disabled={processando}
              onClick={() => onResponder(id, 'recusada')}
            >
              Recusar
            </button>
          </>
        )}

        {!modoRecebida && isPendente && (
          <button
            type="button"
            className="pt-btn pt-btn-ghost"
            disabled={processando}
            onClick={() => onCancelar(id)}
          >
            Cancelar Oferta
          </button>
        )}

        {linkWhatsapp && (
          <a
            href={linkWhatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="pt-btn pt-btn-whatsapp"
          >
            Combinar no WhatsApp
          </a>
        )}
      </div>
    </article>
  );
}