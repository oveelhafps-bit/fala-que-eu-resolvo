// O caderno: cada coisa separada vira um objeto pronto pra usar.
import { el, $, $$, ic, anima, depois, calmo, espera, stagger, MOLA, PULO, SAI, toque, copia, aviso, folha, IOS } from './ui.js';
import { le, poe, compras, poeCompras, aoMudar } from './guarda.js';
import { quando, linkAgenda, arquivoIcs, linkZap, reais, horaTxt, limpo, lerCompras, maiuscula } from './motor.js';
import { lerBoleto } from './boleto.js';

const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const E_GOLPE = 'https://oveelhafps-bit.github.io/e-golpe/#t=';
const paraTexto = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const paraData = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const falta = d => { const h = new Date(); return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(h.getFullYear(), h.getMonth(), h.getDate())) / 864e5); };
const nomeDia = d => { const n = falta(d); return n === 0 ? 'hoje' : n === 1 ? 'amanhã' : n === -1 ? 'ontem' : n > 1 && n < 7 ? DIAS[d.getDay()] : `${d.getDate()} de ${MES[d.getMonth()]}`; };
const horas = it => it.hora ? horaTxt(it.hora) : { manha: 'de manhã', tarde: 'à tarde', noite: 'à noite', madrugada: 'de madrugada' }[it.periodo] || '';
export const quandoTxt = it => { if (!it.data) return ''; const p = falta(it.data) < 0; if (it.tipo === 'conta') return (p ? 'venceu ' : 'vence ') + nomeDia(it.data); return (p ? 'era ' : '') + nomeDia(it.data) + (horas(it) ? (it.hora ? ', ' : ' ') + horas(it) : ''); };
const noLugar = l => (/(ria|feira|loja|cia|gem)$/.test(limpo(l)) ? 'na ' : 'no ') + l;
const subTit = it => [quandoTxt(it), it.onde || (it.local && 'em ' + it.local), it.valor ? reais(it.valor) : '', it.tipo === 'ligar' && it.nota ? limpo(it.nota[0]) + it.nota.slice(1) : '', it.tipo === 'compra' ? [it.nota, it.lugar && noLugar(it.lugar), 'já na lista'].filter(Boolean).join(', ') : ''].filter(Boolean).join(', ');
const contatos = () => le('contatos', {}), numeroDe = n => contatos()[limpo(n || '')] || '';
const cresce = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };

export let itens = [], lote = null;
export const carrega = () => { itens = le('itens', []).map(x => ({ ...x, data: x.data ? paraData(x.data) : null })); };
const salva = () => poe('itens', itens.map(x => ({ ...x, data: x.data ? paraTexto(x.data) : null })));
export const pendentes = () => itens.filter(x => x.tipo !== 'compra').length;
export const limpaLote = () => { lote = null; itens = itens.filter(x => x.tipo !== 'compra'); salva(); };
export function guardaNovos(novos, trocar) {
  if (trocar) itens = itens.filter(x => x.lote !== trocar); itens = itens.filter(x => x.tipo !== 'compra');
  lote = Date.now().toString(36); novos.forEach((x, k) => { const it = { ...x, id: lote + k, lote, criado: Date.now(), data: x.data || null }; delete it.i; delete it.f; if (it.tipo === 'compra') poeCompras(it.lista); itens.push(it); }); salva(); return lote;
}

const PR = $('#p-resolver'), PC = $('#p-compras'), AR = $('#aba-r'), AC = $('#aba-c'), PIL = $('#lista .abas > i');
let qual = 'resolver', aoContar = () => {};
export const aoContarMudar = f => { aoContar = f; };
export function contas() { const n = pendentes() + itens.filter(x => x.tipo === 'compra' && x.lote === lote).length, c = compras().filter(x => !x.ok).length; $('b', AR).textContent = n; $('b', AC).textContent = c; aoContar(pendentes(), c); }
export function aba(q) {
  const antes = qual, R = q === 'resolver'; qual = q; AR.setAttribute('aria-selected', R); AC.setAttribute('aria-selected', !R); AR.tabIndex = R ? 0 : -1; AC.tabIndex = R ? -1 : 0; PR.hidden = !R; PC.hidden = R;
  anima(PIL, { x: R ? '0%' : '100%' }, MOLA); if (antes !== q) anima(R ? PR : PC, { opacity: [0, 1], x: [R ? -30 : 30, 0] }, MOLA); if (!R) desenhaCompras();
}
AR.onclick = () => aba('resolver'); AC.onclick = () => aba('compras');
for (const b of [AR, AC]) b.onkeydown = e => { if (/Arrow(Left|Right)/.test(e.key)) { const o = b === AR ? AC : AR; o.click(); o.focus(); } };

export function desenha() {
  contas(); const novos = itens.filter(x => x.lote === lote), velhos = itens.filter(x => x.lote !== lote && x.tipo !== 'compra');
  PR.replaceChildren(...novos.map(x => cartao(x, true)));
  if (velhos.length) {
    if (novos.length) PR.append(el('p.divide', {}, 'Já estava no caderno'));
    for (const [nome, f] of [['Atrasado', d => d < 0], ['Hoje', d => d === 0], ['Amanhã', d => d === 1], ['Próximos dias', d => d > 1 && d < 8], ['Mais pra frente', d => d > 7]]) {
      const l = velhos.filter(x => x.data && f(falta(x.data))).sort((a, b) => a.data - b.data || (a.hora?.h || 0) - (b.hora?.h || 0)); if (l.length) PR.append(el('h3', { class: nome === 'Atrasado' ? 'atr' : '' }, nome), ...l.map(x => cartao(x, false)));
    }
    const s = velhos.filter(x => !x.data).sort((a, b) => b.criado - a.criado); if (s.length) PR.append(el('h3', {}, 'Sem data'), ...s.map(x => cartao(x, false)));
  }
  if (!novos.length && !velhos.length) PR.append(el('div.vazio', {}, el('b', {}, 'Nada pendente.'), el('p', {}, 'Toque no microfone e fale o que está na sua cabeça.')));
}

function some(no, fn) { const h = no.offsetHeight; no.style.overflow = 'hidden'; depois(anima(no, { opacity: 0, x: 60, height: [h, 0], marginTop: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }, { duration: .3, ease: [.4, 0, .2, 1] }), () => { const v = no.nextElementSibling || no.previousElementSibling; const foco = no.contains(document.activeElement); no.remove(); if (foco) $('button', v || PR)?.focus({ preventScroll: true }); fn?.(); }); }
function tira(it, no, msg) { const k = itens.indexOf(it); if (k < 0) return; itens.splice(k, 1); salva(); contas(); some(no, () => { if (!itens.length) desenha(); }); aviso(msg, 'Desfazer', () => { itens.splice(k, 0, it); salva(); desenha(); }); }
function feito(it, no, b) { b.classList.add('ok'); anima(b, { scale: [1, 1.35, 1] }, { duration: .35 }); toque(18); setTimeout(() => tira(it, no, 'Feito.'), calmo ? 0 : 320); }

function cartao(it, novo) {
  const no = el('article.item.' + it.tipo, { class: novo ? 'novo' : 'velho' }), corpo = el('div.corpo-item');
  const bOk = el('button.feito', { 'aria-label': 'Marcar como feito: ' + it.titulo, onclick: () => feito(it, no, bOk) }, ic('check')), bX = el('button.tira', { 'aria-label': 'Apagar: ' + it.titulo, onclick: () => tira(it, no, it.tipo === 'compra' ? 'Saiu daqui. Os itens continuam na lista de compras.' : 'Apagado.') }, ic('x'));
  const tit = el('b', {}, it.titulo), peq = el('small', {}, subTit(it)), nome = novo ? el('div.nome', {}, tit, peq) : el('button.nome', { 'aria-expanded': 'false', onclick: () => abreFecha() }, tit, peq);
  no.append(el('div.topo', {}, it.tipo === 'compra' ? el('span.selo', {}, ic('sacola')) : bOk, nome, bX), corpo);
  const enche = () => corpo.replaceChildren(...PARTES[it.tipo](it, no, peq).filter(Boolean)); if (novo) enche(); else corpo.hidden = true;
  const abreFecha = () => {
    const ab = corpo.hidden; nome.setAttribute('aria-expanded', ab); corpo.style.overflow = 'hidden'; const fim = () => { corpo.style.height = corpo.style.overflow = corpo.style.opacity = ''; };
    if (ab) { enche(); corpo.hidden = false; depois(anima(corpo, { height: [0, corpo.scrollHeight], opacity: [0, 1] }, MOLA), fim); } else depois(anima(corpo, { height: [corpo.offsetHeight, 0], opacity: 0 }, SAI), () => { corpo.hidden = true; fim(); });
  };
  return no;
}
const folhinha = d => el('div.folhinha.entra', { 'aria-hidden': 'true' }, el('i', {}, MES[d.getMonth()].slice(0, 3)), el('b', {}, d.getDate()), el('span', {}, DIAS[d.getDay()]));
const botAgenda = (it, no) => it.data ? el('button.bt.menor.claro.entra', { onclick: e => porNaAgenda(it, e.currentTarget) }, ic('agenda'), it.agenda ? 'Já na agenda' : 'Pôr na agenda') : el('button.bt.menor.claro.entra', { onclick: () => escolheDia(it, no) }, ic('agenda'), 'Escolher um dia');

const PARTES = {
  mensagem(it) {
    const tx = el('textarea.balao-msg.entra', { value: it.txt || it.textos[it.tom], rows: 2, 'aria-label': 'Texto da mensagem', oninput: () => { it.txt = tx.value; cresce(tx); atual(); salva(); } });
    const zap = el('a.bt.menor.entra', { target: '_blank', rel: 'noopener' }, ic('zap'), 'Abrir no WhatsApp'), atual = () => { zap.href = linkZap(tx.value, numeroDe(it.pessoa)); };
    const tons = [['normal', 'Normal'], ['direto', 'Direto'], ['formal', 'Formal']], pl = el('i'), poePil = () => anima(pl, { x: tons.findIndex(t => t[0] === it.tom) * 100 + '%' }, MOLA);
    const bs = tons.map(([k, n]) => el('button', { role: 'radio', 'aria-checked': it.tom === k, onclick: () => { it.tom = k; delete it.txt; bs.forEach((b, i) => b.setAttribute('aria-checked', tons[i][0] === k)); poePil(); troca(it.textos[k]); salva(); } }, n));
    const troca = async t => { anima(tx, { opacity: .2, scaleX: .97 }, { duration: .1 }); await espera(100); tx.value = t; cresce(tx); atual(); anima(tx, { opacity: 1, scaleX: 1 }, PULO); };
    atual(); requestAnimationFrame(() => { cresce(tx); poePil(); });
    const num = it.pessoa && el('button.link.entra', { onclick: () => pedeNumero(it, () => { atual(); num.textContent = rot(); }) }), rot = () => numeroDe(it.pessoa) ? 'Abre direto na conversa. Trocar o número' : 'Guardar o número ' + (it.dele || 'de ' + it.pessoa); if (num) num.textContent = rot();
    return [tx, el('div.tons.entra', { role: 'radiogroup', 'aria-label': 'Jeito de falar' }, pl, bs), el('div.linha-bt', {}, zap, el('button.bt.menor.claro.entra.so-icone', { 'aria-label': 'Copiar a mensagem', title: 'Copiar', onclick: async e => { const ok = await copia(tx.value), i = e.currentTarget.firstChild; aviso(ok ? 'Mensagem copiada.' : 'Não consegui copiar. Segure o texto pra copiar.'); if (ok) { i.replaceChildren(...ic('check').childNodes); anima(i, { scale: [.4, 1] }, PULO); setTimeout(() => i.replaceChildren(...ic('copiar').childNodes), 1600); } } }, ic('copiar'))), num];
  },
  compra: it => [el('ul.cupom', {}, it.lista.map(x => el('li.entra', {}, el('span', {}, x.nome), x.qtd && el('b', {}, x.qtd)))), el('div.linha-bt', {}, el('button.bt.menor.claro.entra', { onclick: () => { aba('compras'); $('#lista').scrollTo({ top: 0, behavior: 'smooth' }); } }, ic('sacola'), 'Ver a lista de compras'))],
  conta(it, no, peq) {
    const cod = el('input', { type: 'text', inputMode: 'numeric', autocomplete: 'off', placeholder: 'Cole o código do boleto', 'aria-label': 'Código do boleto', value: it.codigo || '' }), info = el('p.info', { role: 'status' }), acoes = el('div.linha-bt');
    const golpe = v => el('a.bt.menor.claro', { href: E_GOLPE + encodeURIComponent(v), target: '_blank', rel: 'noopener' }, ic('lupa'), 'Conferir se é golpe');
    const ve = () => {
      const v = cod.value.trim(); info.className = 'info'; if (!v) { info.textContent = ''; delete it.codigo; acoes.replaceChildren(botAgenda(it, no)); return; }
      const b = lerBoleto(v); if (!b || b.erros.length) { const n = v.replace(/\D/g, '').length; info.classList.add('ruim'); info.textContent = n < 44 ? `Faltam números: aqui tem ${n}, e um boleto tem 47 ou 48.` : 'Esses números não fecham a conta. Confira se copiou certo.'; acoes.replaceChildren(botAgenda(it, no), golpe(v)); return; }
      it.codigo = b.linha; const dif = it.valor && b.valor && Math.abs(it.valor - b.valor) > .005; info.textContent = `${b.banco || b.segmento || 'Boleto'}${b.valor ? ', ' + reais(b.valor) : ''}${b.vence ? ', vence em ' + b.vence.toLocaleDateString('pt-BR') : ''}.${dif ? ` Você falou ${reais(it.valor)}. Confira antes de pagar.` : ''}`; if (dif) info.classList.add('ruim');
      if (!it.data && b.vence) it.data = b.vence; if (!it.valor && b.valor) it.valor = b.valor; peq.textContent = subTit(it); salva();
      acoes.replaceChildren(el('button.bt.menor', { onclick: async () => aviso(await copia(b.linha) ? 'Código copiado. Cole no app do seu banco.' : 'Não consegui copiar.') }, ic('copiar'), 'Copiar o código'), botAgenda(it, no), golpe(b.linha));
    };
    cod.oninput = ve; ve(); return [el('div.boleto.entra', {}, it.data && folhinha(it.data), el('div', {}, cod, info)), acoes];
  },
  agenda: (it, no) => [el('div.junta', {}, it.data && folhinha(it.data), el('div.linha-bt', {}, botAgenda(it, no), it.pessoa && el('a.bt.menor.claro.entra', { target: '_blank', rel: 'noopener', href: linkZap(`Oi, ${it.pessoa}! Confirmando: ${it.titulo.toLowerCase()} ${quandoTxt(it)}${it.local ? ', ' + it.local : ''}.`, numeroDe(it.pessoa)) }, ic('zap'), 'Confirmar com ' + it.pessoa)))],
  ligar(it, no) {
    const tel = numeroDe(it.pessoa);
    return [el('div.junta', {}, it.data && folhinha(it.data), el('div.linha-bt', {}, tel ? el('a.bt.menor.entra', { href: 'tel:' + tel }, ic('tel'), 'Ligar agora') : el('button.bt.menor.entra', { onclick: () => pedeNumero(it, () => $('.corpo-item', no).replaceChildren(...PARTES.ligar(it, no).filter(Boolean))) }, ic('tel'), 'Pôr o número'), botAgenda(it, no)))];
  },
  tarefa: (it, no) => [el('div.junta', {}, it.data && folhinha(it.data), el('div.linha-bt', {}, botAgenda(it, no)))],
};

/* ---------- folhas ---------- */
function porNaAgenda(it, bt) {
  const ok = () => { it.agenda = true; salva(); bt.lastChild.textContent = 'Já na agenda'; f.fecha(); }, x = { ...it, titulo: it.tipo === 'conta' ? 'Pagar: ' + it.titulo : it.titulo };
  const g = el('a.opcao', { href: linkAgenda(x), target: '_blank', rel: 'noopener', onclick: () => setTimeout(ok, 200) }, ic('agenda'), el('span', {}, el('b', {}, 'Google Agenda'), el('small', {}, 'Abre já preenchido, é só salvar')));
  const url = URL.createObjectURL(new Blob([arquivoIcs(x)], { type: 'text/calendar;charset=utf-8' }));
  const c = el('a.opcao', { href: url, ...(IOS ? {} : { download: 'fala-que-eu-resolvo.ics' }), onclick: () => setTimeout(ok, 400) }, ic('agenda'), el('span', {}, el('b', {}, IOS ? 'Calendário do iPhone' : 'Outra agenda'), el('small', {}, IOS ? 'Já vai com aviso' : 'Baixa um arquivo que Outlook e Apple abrem')));
  const f = folha('Pôr na agenda', el('p.gr2', {}, `${x.titulo}, ${quandoTxt(it)}.`), el('div.opcoes', {}, IOS ? [c, g] : [g, c]));
}
function escolheDia(it, no) {
  const hoje = paraTexto(new Date()), d = el('input', { type: 'date', value: hoje, min: hoje, 'aria-label': 'Dia' }), h = el('input', { type: 'time', 'aria-label': 'Hora, se tiver' });
  const f = folha('Que dia?', el('p.gr2', {}, it.titulo), el('div.dois-campos', {}, el('label', {}, 'Dia', d), el('label', {}, 'Hora, se tiver', h)), el('button.bt', { onclick: () => { if (!d.value) return d.focus(); it.data = paraData(d.value); it.hora = h.value ? { h: +h.value.slice(0, 2), m: +h.value.slice(3) } : null; it.periodo = null; salva(); const n = cartao(it, no.classList.contains('novo')); no.replaceWith(n); anima(n, { scale: [.97, 1] }, PULO); f.fecha(); } }, 'Marcar'));
}
function pedeNumero({ pessoa, dele }, fim) {
  const c = contatos(), k = limpo(pessoa), i = el('input', { type: 'tel', autocomplete: 'off', placeholder: '(11) 91234-5678', value: c[k] || '' });
  const guarda = v => { const n = v.replace(/[^\d+]/g, ''); if (n && n.replace(/\D/g, '').length < 10) return aviso('Falta o DDD ou algum número.'); if (n) c[k] = n; else delete c[k]; poe('contatos', c); f.fecha(); fim(); };
  const f = folha('Número ' + (dele || 'de ' + pessoa), el('p.gr2', {}, 'Fica só neste aparelho. Da próxima vez, abre direto.'), el('div.dois-campos.um', {}, el('label', {}, 'WhatsApp ou telefone, com DDD', i)), navigator.contacts?.select && el('button.bt.vazado', { onclick: async () => { try { const [x] = await navigator.contacts.select(['tel'], { multiple: false }); if (x?.tel?.[0]) guarda(i.value = x.tel[0]); } catch {} } }, ic('gente'), 'Escolher dos contatos'), el('button.bt', { onclick: () => guarda(i.value) }, 'Guardar'));
  i.onkeydown = e => { if (e.key === 'Enter') guarda(i.value); }; setTimeout(() => i.focus(), 300);
}

/* ---------- compras ---------- */
function desenhaCompras() {
  const l = compras(), novo = el('input', { type: 'text', placeholder: '2 leites, café…', 'aria-label': 'Acrescentar à lista de compras', enterKeyHint: 'done', autocomplete: 'off' });
  const poeNovo = () => { if (!novo.value.trim()) return novo.focus(); poeCompras(lerCompras(novo.value).map(x => ({ nome: maiuscula(x.nome), qtd: x.qtd }))); desenhaCompras(); contas(); $('input', PC).focus(); }; novo.onkeydown = e => { if (e.key === 'Enter') poeNovo(); };
  const volta = antes => () => { poe('compras', antes); desenhaCompras(); contas(); };
  const linha = x => {
    const b = el('button.nome-compra', { role: 'checkbox', 'aria-checked': x.ok, onclick: () => { x.ok = !x.ok; b.setAttribute('aria-checked', x.ok); li.classList.toggle('ok', x.ok); toque(); if (x.ok) anima($('.quadradinho', li), { scale: [1, 1.3, 1] }, { duration: .3 }); poe('compras', l); contas(); limpar.hidden = !l.some(y => y.ok); } }, el('span.quadradinho', {}, ic('check')), el('span.n', {}, x.nome), x.qtd && el('em', {}, x.qtd));
    const li = el('li', { class: x.ok ? 'ok' : '' }, b, el('button.tira', { 'aria-label': 'Tirar ' + x.nome, onclick: () => { const antes = [...l]; l.splice(l.indexOf(x), 1); poe('compras', l); some(li, () => { contas(); if (!l.length) desenhaCompras(); }); aviso(x.nome + ' saiu da lista.', 'Desfazer', volta(antes)); } }, ic('x'))); return li;
  };
  const limpar = el('button.bt.menor.claro', { hidden: !l.some(x => x.ok), onclick: () => { const antes = [...l]; poe('compras', l.filter(x => !x.ok)); desenhaCompras(); contas(); aviso('Tirei o que já foi comprado.', 'Desfazer', volta(antes)); } }, ic('lixo'), 'Tirar os comprados');
  const manda = el('button.bt.menor', { onclick: () => { const t = compras().filter(x => !x.ok).map(x => '• ' + x.nome + (x.qtd ? ' (' + x.qtd + ')' : '')).join('\n'); if (!t) return aviso('Já comprou tudo.'); window.open(linkZap('Lista de compras:\n' + t), '_blank', 'noopener'); } }, ic('zap'), 'Mandar no WhatsApp');
  PC.replaceChildren(el('div.novo-item', {}, novo, el('button', { 'aria-label': 'Acrescentar', onclick: poeNovo }, ic('mais'))), l.length ? el('ul.nota', {}, [...l].sort((a, b) => a.ok - b.ok).map(linha)) : el('div.vazio', {}, el('b', {}, 'Lista vazia.'), el('p', {}, 'Fale “comprar café e pão” ou escreva aqui em cima.')), ...(l.length ? [el('div.linha-bt', {}, manda, limpar)] : []));
  anima($$('.nota li', PC), { opacity: [0, 1], y: [10, 0] }, { ...MOLA, delay: stagger(.025) });
}
aoMudar(k => { if (k === 'compras') contas(); });
export const novosCartoes = () => $$('.novo', PR);
export { $ as acha };
