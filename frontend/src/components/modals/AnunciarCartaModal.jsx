import { useState, useRef, useEffect } from 'react';
import { cartaService } from '../../services/cartaService';
import { LABEL_NEGOCIACAO } from '../../utils/constants';
import CardImage from '../common/CardImage';

const MAX_IMAGENS = 4;
const MAX_VIDEOS = 1;
const MAX_TOTAL_MIDIAS = 5;

export default function AnunciarCartaModal({ aberto, opcoes, onFechar, onPublicado }) {
  const fileInputRef = useRef(null);

  const [termoBusca, setTermoBusca] = useState('');
  const [resultados, setResultados] = useState([]);
  const [buscando, setBuscando] = useState(false);
  const [cartaEscolhida, setCartaEscolhida] = useState(null);
  const [publicando, setPublicando] = useState(false);
  const [erro, setErro] = useState('');

  const [midiasAnexadas, setMidiasAnexadas] = useState([]);

  const [form, setForm] = useState({
    estado: 'Quase Nova (NM)',
    tipo_negociacao: 'ambos',
    carta_desejada: '',
    preco_referencia: ''
  });

  useEffect(() => {
    return () => {
      midiasAnexadas.forEach((m) => URL.revokeObjectURL(m.previewUrl));
    };
  }, [midiasAnexadas]);

  if (!aberto) return null;

  const totalImagens = midiasAnexadas.filter((m) => m.tipo === 'imagem').length;
  const totalVideos = midiasAnexadas.filter((m) => m.tipo === 'video').length;

  const handleSelecionarArquivos = (e) => {
    const arquivos = Array.from(e.target.files || []);
    e.target.value = '';
    if (!arquivos.length) return;

    setErro('');
    let imgsAtual = totalImagens;
    let vidsAtual = totalVideos;
    const novosItens = [];

    for (const file of arquivos) {
      if (midiasAnexadas.length + novosItens.length >= MAX_TOTAL_MIDIAS) {
        setErro('Limite máximo de 5 arquivos atingido (4 fotos + 1 vídeo opcional).');
        break;
      }

      const ehVideo = file.type.startsWith('video/');
      const ehImagem = file.type.startsWith('image/');

      if (!ehImagem && !ehVideo) {
        setErro('Formato inválido. Envie apenas imagens (JPG, PNG, WEBP) ou vídeo (MP4, WEBM).');
        continue;
      }

      if (ehVideo) {
        if (vidsAtual >= MAX_VIDEOS) {
          setErro('Você pode anexar no máximo 1 vídeo por anúncio.');
          continue;
        }
        vidsAtual += 1;
        novosItens.push({
          id: `${Date.now()}-${Math.random()}`,
          file,
          tipo: 'video',
          previewUrl: URL.createObjectURL(file)
        });
      } else {
        if (imgsAtual >= MAX_IMAGENS) {
          setErro('Limite máximo de 4 fotos da carta física atingido.');
          continue;
        }
        imgsAtual += 1;
        novosItens.push({
          id: `${Date.now()}-${Math.random()}`,
          file,
          tipo: 'imagem',
          previewUrl: URL.createObjectURL(file)
        });
      }
    }

    if (novosItens.length > 0) {
      setMidiasAnexadas((prev) => [...prev, ...novosItens]);
    }
  };

  const removerMidia = (id) => {
    setMidiasAnexadas((prev) => {
      const alvo = prev.find((m) => m.id === id);
      if (alvo) URL.revokeObjectURL(alvo.previewUrl);
      return prev.filter((m) => m.id !== id);
    });
  };

  const handleBuscarCatalogo = async (e) => {
    e.preventDefault();
    if (termoBusca.trim().length < 2) return;
    setBuscando(true);
    setErro('');
    try {
      const lista = await cartaService.buscarNoCatalogoExterno(termoBusca);
      setResultados(lista);
      if (lista.length === 0) {
        setErro('Nenhuma carta encontrada para esse nome na PokéWallet.');
      }
    } catch (err) {
      setErro(err.response?.data?.erro || 'Erro ao consultar catálogo PokéWallet.');
    } finally {
      setBuscando(false);
    }
  };

  const selecionarCarta = (item) => {
    setCartaEscolhida(item);
    setForm((prev) => ({
      ...prev,
      preco_referencia: item.preco_referencia ?? ''
    }));
  };

  const handlePublicar = async (e) => {
    e.preventDefault();
    if (!cartaEscolhida) return;
    setErro('');
    setPublicando(true);

    try {
      await cartaService.criarAnuncio(
        {
          api_carta_id: cartaEscolhida.api_carta_id,
          nome_carta: cartaEscolhida.nome_carta,
          colecao: cartaEscolhida.colecao,
          imagem_oficial_url: cartaEscolhida.imagem_oficial_url,
          estado: form.estado,
          preco_referencia: form.preco_referencia !== '' ? Number(form.preco_referencia) : undefined,
          tipo_negociacao: form.tipo_negociacao,
          carta_desejada: form.tipo_negociacao !== 'venda' ? form.carta_desejada.trim() : undefined
        },
        midiasAnexadas.map((m) => m.file)
      );

      midiasAnexadas.forEach((m) => URL.revokeObjectURL(m.previewUrl));
      setMidiasAnexadas([]);
      setCartaEscolhida(null);
      setResultados([]);
      setTermoBusca('');
      setForm({
        estado: 'Quase Nova (NM)',
        tipo_negociacao: 'ambos',
        carta_desejada: '',
        preco_referencia: ''
      });
      onPublicado();
      onFechar();
    } catch (err) {
      setErro(err.response?.data?.erro || 'Não foi possível publicar o anúncio.');
    } finally {
      setPublicando(false);
    }
  };

  return (
    <div className="pt-modal-backdrop" onClick={onFechar}>
      <div className="pt-modal" onClick={(e) => e.stopPropagation()}>
        <div className="pt-modal-header">
          <h2>Anunciar Carta na Vitrine</h2>
          <button type="button" className="pt-close-btn" onClick={onFechar}>✕</button>
        </div>

        {erro && <div className="pt-alert-error">{erro}</div>}

        <form onSubmit={handleBuscarCatalogo} style={{ display: 'flex', gap: 10 }}>
          <input
            type="text"
            className="pt-input"
            placeholder="Buscar no catálogo PokéWallet (ex: Charizard, Gengar...)"
            value={termoBusca}
            onChange={(e) => setTermoBusca(e.target.value)}
            required
          />
          <button type="submit" className="pt-btn pt-btn-primary" disabled={buscando}>
            {buscando ? 'Buscando...' : 'Buscar'}
          </button>
        </form>

        {resultados.length > 0 && (
          <div
            style={{
              marginTop: 14,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(132px, 1fr))',
              gap: 12,
              maxHeight: 300,
              overflowY: 'auto',
              padding: 4
            }}
          >
            {resultados.map((item) => {
              const selecionada = cartaEscolhida?.api_carta_id === item.api_carta_id;
              return (
                <div
                  key={item.api_carta_id}
                  onClick={() => selecionarCarta(item)}
                  style={{
                    background: selecionada ? 'rgba(20, 184, 166, 0.14)' : 'var(--pt-bg)',
                    border: `1px solid ${selecionada ? 'var(--pt-teal)' : 'var(--pt-border)'}`,
                    borderRadius: 12,
                    padding: 8,
                    cursor: 'pointer',
                    textAlign: 'center',
                    transition: '0.15s ease'
                  }}
                >
                  <div style={{ position: 'relative', aspectRatio: '2.5 / 3.45', borderRadius: 8, overflow: 'hidden' }}>
                    <CardImage src={item.imagem_oficial_url} alt={item.nome_carta} />
                  </div>
                  <p style={{ fontSize: '0.76rem', fontWeight: 700, marginTop: 6 }}>{item.nome_carta}</p>
                  <span style={{ fontSize: '0.68rem', color: '#94a3b8' }}>
                    {item.preco_referencia != null ? `US$ ${Number(item.preco_referencia).toFixed(2)}` : item.colecao}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {cartaEscolhida && (
          <form onSubmit={handlePublicar} style={{ marginTop: 18 }}>
            <div className="pt-field-row">
              <div className="pt-field" style={{ flex: 2 }}>
                <label>Carta selecionada</label>
                <input
                  type="text"
                  className="pt-input"
                  value={`${cartaEscolhida.nome_carta} — ${cartaEscolhida.colecao || 'PokéWallet'}`}
                  disabled
                />
              </div>

              <div className="pt-field" style={{ flex: 1 }}>
                <label>Cotação de referência (automática)</label>
                <input
                  type="text"
                  className="pt-input"
                  value={
                    form.preco_referencia !== ''
                      ? `US$ ${Number(form.preco_referencia).toFixed(2)}`
                      : 'Indisponível'
                  }
                  disabled
                />
              </div>
            </div>

            <div className="pt-field-row">
              <div className="pt-field">
                <label>Estado de conservação *</label>
                <select
                  className="pt-select"
                  value={form.estado}
                  onChange={(e) => setForm((f) => ({ ...f, estado: e.target.value }))}
                >
                  {opcoes.estados.map((est) => (
                    <option key={est} value={est}>{est}</option>
                  ))}
                </select>
              </div>

              <div className="pt-field">
                <label>Modalidade *</label>
                <select
                  className="pt-select"
                  value={form.tipo_negociacao}
                  onChange={(e) => setForm((f) => ({ ...f, tipo_negociacao: e.target.value }))}
                >
                  {opcoes.tipos_negociacao.map((tipo) => (
                    <option key={tipo} value={tipo}>{LABEL_NEGOCIACAO[tipo] || tipo}</option>
                  ))}
                </select>
              </div>
            </div>

            {form.tipo_negociacao !== 'venda' && (
              <div className="pt-field">
                <label>O que você procura em troca? *</label>
                <input
                  type="text"
                  className="pt-input"
                  placeholder="Ex: Blastoise, Mewtwo ou cartas tipo Fogo"
                  value={form.carta_desejada}
                  onChange={(e) => setForm((f) => ({ ...f, carta_desejada: e.target.value }))}
                  required
                />
              </div>
            )}

            {/* Seção de Anexo de Fotos e Vídeo da Carta Física (pronta para AWS S3) */}
            <div className="pt-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label>Mídia da carta física (opcional — até 4 fotos e 1 vídeo)</label>
                <span style={{ fontSize: '0.74rem', color: '#5eead4', fontWeight: 700 }}>
                  {totalImagens}/{MAX_IMAGENS} fotos • {totalVideos}/{MAX_VIDEOS} vídeo
                </span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                multiple
                style={{ display: 'none' }}
                onChange={handleSelecionarArquivos}
              />

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
                  gap: 10,
                  padding: 12,
                  borderRadius: 12,
                  background: 'var(--pt-bg)',
                  border: '1px dashed var(--pt-border-strong)'
                }}
              >
                {midiasAnexadas.map((item, index) => (
                  <div
                    key={item.id}
                    style={{
                      position: 'relative',
                      aspectRatio: '1 / 1',
                      borderRadius: 10,
                      overflow: 'hidden',
                      border: '1px solid var(--pt-border)',
                      background: '#090d16'
                    }}
                  >
                    {item.tipo === 'video' ? (
                      <video
                        src={item.previewUrl}
                        muted
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <img
                        src={item.previewUrl}
                        alt={`Anexo ${index + 1}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    )}

                    <span
                      style={{
                        position: 'absolute',
                        bottom: 4,
                        left: 4,
                        background: 'rgba(11, 15, 26, 0.86)',
                        color: item.tipo === 'video' ? '#fde68a' : '#5eead4',
                        fontSize: '0.64rem',
                        fontWeight: 800,
                        padding: '2px 6px',
                        borderRadius: 5
                      }}
                    >
                      {item.tipo === 'video' ? '▶ Vídeo' : `Foto ${index + 1}`}
                    </span>

                    <button
                      type="button"
                      onClick={() => removerMidia(item.id)}
                      style={{
                        position: 'absolute',
                        top: 4,
                        right: 4,
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        background: 'rgba(244, 63, 94, 0.9)',
                        border: 'none',
                        color: '#fff',
                        fontSize: '0.72rem',
                        cursor: 'pointer'
                      }}
                    >
                      ✕
                    </button>
                  </div>
                ))}

                {midiasAnexadas.length < MAX_TOTAL_MIDIAS && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      aspectRatio: '1 / 1',
                      borderRadius: 10,
                      background: 'var(--pt-surface)',
                      border: '1px dashed var(--pt-border)',
                      color: 'var(--pt-text-muted)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      cursor: 'pointer',
                      fontSize: '0.75rem',
                      fontWeight: 700
                    }}
                  >
                    <span style={{ fontSize: '1.3rem', color: '#5eead4' }}>+</span>
                    <span>Anexar mídia</span>
                  </button>
                )}
              </div>
            </div>

            <button type="submit" className="pt-btn pt-btn-primary pt-btn-full" disabled={publicando}>
              {publicando ? 'Publicando...' : 'Publicar Carta na Vitrine'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}