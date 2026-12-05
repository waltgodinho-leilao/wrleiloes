import { baixar, converter } from '../lib/caixa.mjs';

// Entrega a lista de imóveis Caixa de MG já convertida.
// O Netlify guarda a resposta por 6 horas, então a Caixa é consultada no máximo 4 vezes por dia.
export default async () => {
  try {
    const r = await baixar();
    if (r.status !== 200) throw new Error('Caixa respondeu HTTP ' + r.status);
    const dados = converter(r.texto);
    if (dados.imoveis.length < 10) throw new Error('A resposta da Caixa não trouxe a lista de imóveis');
    return new Response(JSON.stringify(dados), {
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=600',
        'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=21600, stale-while-revalidate=86400'
      }
    });
  } catch (e) {
    return new Response(JSON.stringify({ erro: String(e.message || e) }), {
      status: 502, headers: { 'content-type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }
};

export const config = { path: '/api/dados' };
