import { useState, useEffect } from 'react';
import { cartaService } from '../../services/cartaService';
import { LABEL_NEGOCIACAO } from '../../utils/constants';
import { sanitizarUrlImagem } from '../../utils/security';

export default function EditarCartaModal({ carta, opcoes, onFechar, onAtualizado }) {
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  const [form, setForm] = useState({
    estado: 'Quase Nova (NM)',
    tipo_negociacao: 'ambos',
    carta_desejada: '',
    foto_real_url: ''
  });

  useEffect(() => {
    if (carta) {
      setErro('');
      setForm({
        estado: carta.estado || 'Quase Nova (NM)',
        tipo_negociacao: carta.tipo_negociacao || 'ambos',
        carta_desejada: carta.carta_desejada || '',
        foto_real_url: carta.foto_real_url || ''
      });
    }
  }, [carta]);

  if (!carta) return null;

  const handleSalvar = async (e) => {
    e.preventDefault();
    setErro('');

    if (form.foto_real_url && !sanitizarUrlImagem(form.foto_real_url)) {
      setErro('Informe uma URL válida começando com http:// ou https:// para a foto real.');
      return;
    }

    setSalvando(true);
    try {
      await cartaService.atualizarAnuncio(carta.id, {
        estado: form.estado,
        tipo_negociacao: form.tipo_negociacao,
        carta_desejada: form.tipo_negociacao !== 'venda' ? form.carta_desejada.trim() : undefined,
        foto_real_url: form.foto_real_url.trim() || undefined
      });

      onAtualizado();
      onFechar();
    } catch (err) {
      setErro(err.response?.data?.erro || 'Não foi possível atualizar o anúncio.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="pt-modal-backdrop" onClick={onFechar}>
      <div className="pt-modal" onClick={(e) => e.stopPropagation()}>
        <div className="pt-modal-header">
          <h2>Editar Anúncio — {carta.nome_carta}</h2>
          <button type="button" className="pt-close-btn" onClick={onFechar}>✕</button>
        </div>

        {erro && <div className="pt-alert-error">{erro}</div>}

        <form onSubmit={handleSalvar}>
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
              <label>O que você procura em troca?</label>
              <input
                type="text"
                className="pt-input"
                value={form.carta_desejada}
                onChange={(e) => setForm((f) => ({ ...f, carta_desejada: e.target.value }))}
              />
            </div>
          )}

          <div className="pt-field-row">
            <div className="pt-field">
              <label>Cotação de referência (automática)</label>
              <input
                type="text"
                className="pt-input"
                value={
                  carta.preco_referencia != null
                    ? `US$ ${Number(carta.preco_referencia).toFixed(2)}`
                    : 'Indisponível'
                }
                disabled
              />
            </div>

            <div className="pt-field">
              <label>URL da foto real (opcional)</label>
              <input
                type="url"
                className="pt-input"
                placeholder="https://..."
                value={form.foto_real_url}
                onChange={(e) => setForm((f) => ({ ...f, foto_real_url: e.target.value }))}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="pt-btn pt-btn-ghost" onClick={onFechar}>
              Cancelar
            </button>
            <button type="submit" className="pt-btn pt-btn-primary" disabled={salvando}>
              {salvando ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}