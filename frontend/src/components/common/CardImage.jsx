import { useState, useEffect, useMemo } from 'react';
import api from '../../services/api';
import { sanitizarUrlImagem } from '../../utils/security';

export default function CardImage({ src, alt, className = '' }) {
  const urlFinal = useMemo(() => {
    const urlSegura = sanitizarUrlImagem(src);
    if (!urlSegura) return '';

    if (urlSegura.startsWith('https://api.pokewallet.io/images/')) {
      const base = api.defaults.baseURL || 'http://localhost:3000';
      return `${base}/cartas/imagem-externa?url=${encodeURIComponent(urlSegura)}`;
    }

    return urlSegura;
  }, [src]);

  const [falhou, setFalhou] = useState(false);
  const [carregando, setCarregando] = useState(Boolean(urlFinal));

  useEffect(() => {
    setFalhou(false);
    setCarregando(Boolean(urlFinal));
  }, [urlFinal]);

  if (!urlFinal || falhou) {
    return (
      <div
        className={className}
        style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(145deg, #131a2b, #090d16)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          padding: 12,
          textAlign: 'center',
          color: '#64748b'
        }}
      >
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#14b8a6" strokeWidth="1.6">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12H21" />
          <circle cx="12" cy="12" r="2.8" />
        </svg>
        <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#94a3b8' }}>
          {alt || 'Carta Pokémon'}
        </span>
      </div>
    );
  }

  return (
    <>
      {carregando && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(90deg, #131a2b 25%, #1f2a44 50%, #131a2b 75%)',
            backgroundSize: '200% 100%',
            animation: 'pt-shimmer 1.4s infinite'
          }}
        />
      )}
      <img
        src={urlFinal}
        alt={alt}
        className={className}
        loading="lazy"
        onLoad={() => setCarregando(false)}
        onError={() => {
          setCarregando(false);
          setFalhou(true);
        }}
      />
    </>
  );
}