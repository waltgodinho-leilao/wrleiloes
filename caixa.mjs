import MUN from './mun.mjs';

export const URL_CSV = 'https://venda-imoveis.caixa.gov.br/listaweb/Lista_imoveis_MG.csv';

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  'Accept': 'text/csv,application/octet-stream,*/*',
  'Accept-Language': 'pt-BR,pt;q=0.9',
  'Referer': 'https://venda-imoveis.caixa.gov.br/sistema/download-lista.asp'
};

const norm = s => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toUpperCase().trim();
const num = s => { s = (s || '').trim().replace(/\./g, '').replace(',', '.'); return s ? parseFloat(s) || 0 : 0; };
const cap = s => s.toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase());
const area = (d, re) => { const m = d.match(re); return m ? parseFloat(m[1]) : 0; };

export async function baixar() {
  const r = await fetch(URL_CSV, { headers: HEADERS, redirect: 'follow' });
  const buf = await r.arrayBuffer();
  const texto = new TextDecoder('windows-1252').decode(buf);
  return { status: r.status, tipo: r.headers.get('content-type'), bytes: buf.byteLength, texto };
}

export function converter(texto) {
  const linhas = texto.split(/\r?\n/);
  const cab = linhas.find(l => l.includes('gera')) || '';
  const gerado = (cab.split(';')[3] || '').trim();
  const imoveis = [];
  for (const l of linhas) {
    const r = l.split(';');
    if (r.length < 12 || !/^\d/.test(r[0].trim())) continue;
    const mun = MUN[norm(r[2])];
    if (!mun) continue;
    const d = r[9].trim();
    const q = d.match(/(\d+) qto/), v = d.match(/(\d+) vaga/);
    imoveis.push({
      id: r[0].trim(), c: mun[0], g: mun[1], b: cap(r[3].trim()), e: r[4].replace(/\s+/g, ' ').trim().replace(/^[ ,]+|[ ,]+$/g, ''),
      p: num(r[5]), a: num(r[6]), d: parseFloat(r[7]) || 0, f: r[8].trim() === 'Sim', t: d.split(',')[0].trim(),
      ap: area(d, /([\d.]+) de área privativa/), at: area(d, /([\d.]+) de área do terreno/),
      q: q ? +q[1] : 0, v: v ? +v[1] : 0, ds: d, m: r[10].trim()
    });
  }
  return { gerado, imoveis };
}
