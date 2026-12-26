// Lê e confere o código de um boleto (47 ou 48 números) sem enviar nada.
import { BANCOS } from './bancos.js';

export const reais = v => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const mod10 = s => { let t = 0, p = 2; for (let i = s.length - 1; i >= 0; i--) { const n = s[i] * p; t += n > 9 ? n - 9 : n; p = p === 2 ? 1 : 2; } return (10 - t % 10) % 10; };
const soma11 = s => { let t = 0, p = 2; for (let i = s.length - 1; i >= 0; i--) { t += s[i] * p; p = p === 9 ? 2 : p + 1; } return t % 11; };
const dvBoleto = s => { const d = 11 - soma11(s); return d === 0 || d === 10 || d === 11 ? 1 : d; };
const dvConta = s => { const r = soma11(s); return r === 0 || r === 1 ? 0 : r === 10 ? 1 : 11 - r; };
const SEGMENTO = { 1: 'Prefeitura', 2: 'Água e saneamento', 3: 'Energia elétrica ou gás', 4: 'Telefonia ou internet', 5: 'Órgão do governo', 6: 'Empresa conveniada', 7: 'Multa de trânsito', 9: 'Uso do próprio banco' };

// O fator de vencimento voltou para 1000 em 22/02/2025. Usa a data mais próxima de hoje.
export function vencimento(fator, hoje = new Date()) {
  if (!+fator) return null;
  const a = new Date(1997, 9, 7 + +fator), b = new Date(1997, 9, 7 + +fator + 9000);
  return Math.abs(a - hoje) < Math.abs(b - hoje) ? a : b;
}
export const barraParaLinha = b => {
  if (b[0] === '8') { const f = +b[2] < 8 ? mod10 : dvConta; return [0, 11, 22, 33].map(i => b.slice(i, i + 11)).map(x => x + f(x)).join(''); }
  const c1 = b.slice(0, 4) + b.slice(19, 24), c2 = b.slice(24, 34), c3 = b.slice(34, 44);
  return c1 + mod10(c1) + c2 + mod10(c2) + c3 + mod10(c3) + b[4] + b.slice(5, 19);
};
export function lerBoleto(entrada, hoje = new Date()) {
  let n = entrada.replace(/\D/g, '');
  if (n.length === 44) n = barraParaLinha(n);
  const erros = [];
  if (n.length === 47 && n[0] !== '8') {
    const c = [n.slice(0, 9), n.slice(10, 20), n.slice(21, 31)], dv = [n[9], n[20], n[31]];
    c.forEach((x, i) => { if (mod10(x) !== +dv[i]) erros.push(`bloco ${i + 1}`); });
    const barra = n.slice(0, 4) + n[32] + n.slice(33, 47) + n.slice(4, 9) + c[1] + c[2];
    if (dvBoleto(barra.slice(0, 4) + barra.slice(5)) !== +n[32]) erros.push('dígito geral');
    const v = +n.slice(37) / 100, cod = n.slice(0, 3);
    return { tipo: 'banco', linha: n, barra, erros, codigo: cod, banco: BANCOS[cod] || null, valor: v || null, vence: vencimento(n.slice(33, 37), hoje) };
  }
  if (n.length === 48 && n[0] === '8') {
    const f = +n[2] < 8 ? mod10 : dvConta, b = [0, 12, 24, 36].map(i => n.slice(i, i + 12));
    b.forEach((x, i) => { if (f(x.slice(0, 11)) !== +x[11]) erros.push(`bloco ${i + 1}`); });
    const barra = b.map(x => x.slice(0, 11)).join('');
    if (f(barra.slice(0, 3) + barra.slice(4)) !== +barra[3]) erros.push('dígito geral');
    const real = barra[2] === '6' || barra[2] === '8';
    return { tipo: 'conta', linha: n, barra, erros, segmento: SEGMENTO[barra[1]] || 'Conta de consumo', valor: real ? +barra.slice(4, 15) / 100 || null : null, vence: null };
  }
  return null;
}
