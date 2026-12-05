import { baixar, converter, URL_CSV } from '../lib/caixa.mjs';

// Página de diagnóstico: abra /api/teste para ver se o servidor consegue baixar a lista da Caixa.
export default async () => {
  let out;
  try {
    const r = await baixar();
    const d = converter(r.texto);
    const ok = r.status === 200 && d.imoveis.length >= 10;
    out = {
      resultado: ok ? 'FUNCIONOU — o site vai se atualizar sozinho' : 'NÃO FUNCIONOU — a Caixa não entregou a lista',
      endereco: URL_CSV, status_http: r.status, tipo: r.tipo, tamanho_bytes: r.bytes,
      lista_gerada_em: d.gerado || null, imoveis_lidos: d.imoveis.length,
      inicio_da_resposta: r.texto.slice(0, 300)
    };
  } catch (e) {
    out = { resultado: 'NÃO FUNCIONOU — erro ao acessar a Caixa', endereco: URL_CSV, erro: String(e.message || e) };
  }
  return new Response(JSON.stringify(out, null, 2), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
};

export const config = { path: '/api/teste' };
