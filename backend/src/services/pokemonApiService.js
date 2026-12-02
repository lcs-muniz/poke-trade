const dns = require('node:dns');
const AppError = require('../utils/AppError');

dns.setDefaultResultOrder('ipv4first');

const POKEWALLET_BASE_URL = 'https://api.pokewallet.io';
const CACHE_TTL_MS = 5 * 60 * 1000;
const cacheBuscas = new Map();

const sanitizarTermoBusca = (termo) => {
    return termo.trim().replace(/[^a-zA-Z0-9\s-]/g, '');
};

const obterDoCache = (chave) => {
    const registro = cacheBuscas.get(chave);
    if (!registro) return null;

    if (Date.now() - registro.timestamp >= CACHE_TTL_MS) {
        cacheBuscas.delete(chave);
        return null;
    }

    return registro.dados;
};

const salvarNoCache = (chave, dados) => {
    cacheBuscas.set(chave, {
        timestamp: Date.now(),
        dados
    });
};

const extrairPrecoReferencia = (carta) => {
    const precosTcg = carta.tcgplayer?.prices;
    if (Array.isArray(precosTcg) && precosTcg.length > 0) {
        const principal =
            precosTcg.find((p) => p.market_price != null) ||
            precosTcg.find((p) => p.mid_price != null) ||
            precosTcg[0];

        return principal?.market_price ?? principal?.mid_price ?? null;
    }

    const precosCardmarket = carta.cardmarket?.prices;
    if (Array.isArray(precosCardmarket) && precosCardmarket.length > 0) {
        return precosCardmarket[0]?.trend ?? precosCardmarket[0]?.avg ?? null;
    }

    return null;
};

const adaptarCartaPokeWallet = (carta) => {
    const idCarta = String(carta.id || '');
    const info = carta.card_info || {};
    const idioma = carta.images?.languages?.[0] || 'en';
    const imagemUrl = idCarta
        ? `${POKEWALLET_BASE_URL}/images/${idCarta}?lang=${idioma}`
        : null;

    return {
        api_carta_id: idCarta,
        nome_carta: info.name || info.clean_name || null,
        colecao: info.set_name || null,
        imagem_miniatura_url: imagemUrl,
        imagem_oficial_url: imagemUrl,
        preco_referencia: extrairPrecoReferencia(carta)
    };
};

const buscarCartasNaApiExterna = async (termoBusca) => {
    const apiKey = process.env.POKEWALLET_API_KEY?.trim();
    if (!apiKey) {
        throw new AppError('Integração com catálogo externo não configurada no servidor.', 502);
    }

    const termoLimpo = sanitizarTermoBusca(termoBusca);
    if (termoLimpo.length < 2) {
        throw new AppError('Informe pelo menos 2 caracteres válidos para buscar.', 400);
    }

    const chaveCache = termoLimpo.toLowerCase();
    const emCache = obterDoCache(chaveCache);
    if (emCache) return emCache;

    const timeoutMs = Number(process.env.POKEMON_API_TIMEOUT) || 5000;
    const url = `${POKEWALLET_BASE_URL}/search?q=${encodeURIComponent(termoLimpo)}&limit=50`;

    let resposta;
    try {
        resposta = await fetch(url, {
            headers: {
                'Accept': 'application/json',
                'X-API-Key': apiKey
            },
            signal: AbortSignal.timeout(timeoutMs)
        });
    } catch {
        throw new AppError('Tempo limite excedido ao consultar o catálogo externo. Tente novamente.', 502);
    }

    if (!resposta.ok) {
        throw new AppError('Não foi possível consultar o catálogo externo no momento. Tente novamente mais tarde.', 502);
    }

    const json = await resposta.json();
    const listaCartas = json.results || json.data || [];
    const resultados = listaCartas.map(adaptarCartaPokeWallet);

    salvarNoCache(chaveCache, resultados);
    return resultados;
};

module.exports = {
    buscarCartasNaApiExterna
};