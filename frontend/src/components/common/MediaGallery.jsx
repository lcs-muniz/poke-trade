import { useState, useEffect, useCallback } from 'react';
import CardImage from './CardImage';
import './MediaGallery.css';

export default function MediaGallery({ midias = [], altPadrao = 'Carta Pokémon' }) {
  const [indiceAtivo, setIndiceAtivo] = useState(0);
  const [telaCheia, setTelaCheia] = useState(false);

  const itens = midias.length > 0 ? midias : [{ url: '', tipo: 'imagem', rotulo: altPadrao }];
  const total = itens.length;
  const itemAtual = itens[indiceAtivo] || itens[0];

  useEffect(() => {
    setIndiceAtivo(0);
    setTelaCheia(false);
  }, [midias]);

  const anterior = useCallback(
    (e) => {
      e?.stopPropagation();
      setIndiceAtivo((prev) => (prev === 0 ? total - 1 : prev - 1));
    },
    [total]
  );

  const proximo = useCallback(
    (e) => {
      e?.stopPropagation();
      setIndiceAtivo((prev) => (prev === total - 1 ? 0 : prev + 1));
    },
    [total]
  );

  useEffect(() => {
    if (!telaCheia) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setTelaCheia(false);
      } else if (e.key === 'ArrowLeft' && total > 1) {
        anterior();
      } else if (e.key === 'ArrowRight' && total > 1) {
        proximo();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [telaCheia, total, anterior, proximo]);

  return (
    <div className="pt-gallery-box">
      <div className="pt-gallery-stage">
        {itemAtual.tipo === 'video' ? (
          <video src={itemAtual.url} controls playsInline />
        ) : (
          <CardImage src={itemAtual.url} alt={itemAtual.rotulo || altPadrao} />
        )}

        {total > 1 && (
          <>
            <button type="button" className="pt-gallery-arrow prev" onClick={anterior} title="Anterior">
              ‹
            </button>
            <button type="button" className="pt-gallery-arrow next" onClick={proximo} title="Próxima">
              ›
            </button>
          </>
        )}

        <span className="pt-gallery-counter">
          {indiceAtivo + 1} de {total}
        </span>

        <button
          type="button"
          className="pt-gallery-fullscreen-btn"
          onClick={() => setTelaCheia(true)}
          title="Ampliar galeria em tela cheia"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
          </svg>
        </button>
      </div>

      {total > 1 && (
        <div className="pt-gallery-thumbs">
          {itens.map((item, idx) => (
            <button
              key={`${item.url}-${idx}`}
              type="button"
              className={`pt-gallery-thumb ${idx === indiceAtivo ? 'active' : ''}`}
              onClick={() => setIndiceAtivo(idx)}
            >
              {item.tipo === 'video' ? (
                <>
                  <video src={item.url} muted />
                  <span className="pt-thumb-video-badge">▶ Vídeo</span>
                </>
              ) : (
                <CardImage src={item.url} alt={item.rotulo || `Mídia ${idx + 1}`} />
              )}
            </button>
          ))}
        </div>
      )}

      {telaCheia && (
        <div className="pt-lightbox-overlay" onClick={() => setTelaCheia(false)}>
          <div className="pt-lightbox-header" onClick={(e) => e.stopPropagation()}>
            <span style={{ width: 32 }} />
            <span className="pt-lightbox-title">
              Galeria ({indiceAtivo + 1} de {total}) — {itemAtual.rotulo || altPadrao}
            </span>
            <button
              type="button"
              className="pt-close-btn"
              onClick={() => setTelaCheia(false)}
              title="Fechar tela cheia"
            >
              ✕
            </button>
          </div>

          <div className="pt-lightbox-body" onClick={(e) => e.stopPropagation()}>
            <div className="pt-lightbox-main">
              {itemAtual.tipo === 'video' ? (
                <video src={itemAtual.url} controls autoPlay playsInline />
              ) : (
                <CardImage src={itemAtual.url} alt={itemAtual.rotulo || altPadrao} />
              )}

              {total > 1 && (
                <>
                  <button
                    type="button"
                    className="pt-gallery-arrow prev"
                    style={{ width: 44, height: 44, fontSize: '1.35rem' }}
                    onClick={anterior}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="pt-gallery-arrow next"
                    style={{ width: 44, height: 44, fontSize: '1.35rem' }}
                    onClick={proximo}
                  >
                    ›
                  </button>
                </>
              )}
            </div>

            <aside className="pt-lightbox-sidebar">
              {itens.map((item, idx) => (
                <button
                  key={`lb-${item.url}-${idx}`}
                  type="button"
                  className={`pt-lightbox-thumb ${idx === indiceAtivo ? 'active' : ''}`}
                  onClick={() => setIndiceAtivo(idx)}
                >
                  {item.tipo === 'video' ? (
                    <>
                      <video src={item.url} muted />
                      <span className="pt-thumb-video-badge">▶ Vídeo</span>
                    </>
                  ) : (
                    <CardImage src={item.url} alt={item.rotulo || `Mídia ${idx + 1}`} />
                  )}
                </button>
              ))}
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}