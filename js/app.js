// Fala que eu resolvo: do microfone ao caderno.
import { $, $$, el, ic, poeIcones, anima, depois, calmo, espera, stagger, MOLA, PULO, SAI, toque, aviso, instalar } from './ui.js';
import { entende } from './motor.js';
import { escuta, temVoz } from './ouvido.js';
import * as cad from './caderno.js';

poeIcones(); instalar('Fala que eu resolvo'); cad.carrega();
const app = $('#app'), html = document.documentElement, inicio = $('#inicio'), telaOuve = $('#ouvindo'), vivo = $('.vivo'), escrita = $('#escrita'), campo = $('#campo'), lista = $('#lista'), chapa = $('.chapa'), cabeca = $('.cabeca'), lt = $('#lt'), dito = $('.dito'), falar = $('#falar'), rotulo = $('#rotulo'), ondas = $$('.onda'), bCad = $('#b-caderno');
const largo = () => innerWidth >= 900;
const EXEMPLOS = ['Avisa a Ana que chego às 8, comprar café e pão de forma, conta de luz vence dia 10', 'Dentista terça às 3 da tarde, cobrar o Marcos dos 150 reais e trocar o óleo do carro', 'Pedir desculpa pro João que não vou no churrasco sábado e ligar pra minha mãe amanhã'];
let vista = 'inicio', ouvido = null, ultima = '', trocar = null, mic = null;

/* ===================== microfone 3D ===================== */
// raio e centro da cabeça do microfone em cada vista, em pixels
function pose(v) {
  const W = app.clientWidth, H = app.clientHeight, seg = parseFloat(getComputedStyle(html).getPropertyValue('--sb')) || 0;
  if (v === 'lista') return { x: W / 2, y: H - 80 - seg, raio: 29, rz: 0, rx: .16, ry: -.25, luz: 0, liga: 0, sombra: 0 };
  if (v === 'escrita') return { x: W * .8, y: H + 260, raio: 90, rz: .4, rx: .1, ry: -.3, luz: 0, liga: 0, sombra: .42 };
  if (v === 'ouvindo') { const raio = Math.min(W * .27, H * .15, 170); return { x: W / 2, y: H - raio * 1.75 - (largo() ? 40 : 20), raio, rz: 0, rx: .24, ry: -.12, luz: .8, liga: 1, sombra: .42 }; }
  if (largo()) { const raio = Math.min(H * .23, W * .135); return { x: W * .765, y: H * .39, raio, rz: .3, rx: .12, ry: -.42, luz: 0, liga: 0, sombra: .42 }; }
  const topo = inicio.offsetTop + inicio.offsetHeight + 16, livre = H - topo - 100, raio = Math.max(54, Math.min(104, livre / 2.1)); return { x: W * .565, y: topo + raio * 1.06 + Math.max(0, livre - raio * 2.1) * .55, raio, rz: -.14, rx: .14, ry: .3, luz: 0, liga: 0, sombra: .42 };
}
let ligado = 0, ult = 0; const alvo = { ...pose('inicio') };
const poeBotao = (x, y, r) => { const L = Math.max(84, r * 2.25); Object.assign(falar.style, { width: L + 'px', height: L + 'px', transform: `translate(${x - L / 2}px, ${y - L / 2}px)` }); for (const o of ondas) { o.style.width = o.style.height = r * 2 + 'px'; o.style.left = x - r + 'px'; o.style.top = y - r + 'px'; } rotulo.style.top = y - 22 + 'px'; rotulo.style.left = largo() ? x - r * 1.12 - 128 + 'px' : ''; };
function vai(v, op = { type: 'spring', stiffness: 130, damping: 17 }) { const p = pose(v); Object.assign(alvo, p); poeBotao(p.x, p.y, p.raio); acorda(v === 'lista' ? 2600 : 0); if (mic) anima(mic.e, p, op); else poeFoto(); }
const poeFoto = () => { const f = $('#mic-foto'), k = alvo.raio / 190; if (!f.hidden) f.style.transform = `translate(${alvo.x - 300 * k}px, ${alvo.y - 300 * k}px) scale(${k})`; };
const acorda = ms => { ligado = ms ? performance.now() + ms : Infinity; };
async function ligaMic() {
  try { if (/[?&]sem3d/.test(location.search)) throw 0; const m = await import('./microfone.js'); mic = m.criaMic($('#mic')); } catch { app.classList.add('sem3d'); falar.append(ic('mic')); $('#mic-foto').hidden = false; poeFoto(); return; }
  const p = pose(vista); Object.assign(mic.e, p, calmo || vista !== 'inicio' ? {} : { y: app.clientHeight + p.raio * 2.4, rz: p.rz - .7, ry: p.ry - 1.6 }); mic.desenha(0); if (!calmo) anima(mic.e, p, { type: 'spring', stiffness: 62, damping: 12, delay: .1 });
  let n = 0, lento = 0; const laco = t => {
    requestAnimationFrame(laco); const some = document.hidden || (vista === 'inicio' && scrollY > app.offsetHeight) || t > ligado; if (some || (calmo && t - ult < 250)) { if (some) ult = 0; return; }
    if (ult && n < 260) { n++; if (t - ult > 32) lento++; if (n === 90 && lento > 50) mic.qualidade(1.25); if (n === 220 && lento > 130) mic.qualidade(.9); } ult = t; mic.e.flutua = vista === 'lista' ? .2 : 1; mic.desenha(calmo ? 0 : t);
  }; requestAnimationFrame(laco);
  if (matchMedia('(hover: hover)').matches) app.addEventListener('pointermove', e => { if (vista !== 'inicio') return; const p = pose('inicio'); anima(mic.e, { ry: p.ry + (e.clientX / innerWidth - .7) * .7, rx: p.rx + (e.clientY / innerHeight - .4) * .35 }, { type: 'spring', stiffness: 60, damping: 16 }); }, { passive: true });
}
new ResizeObserver(() => { mic?.mede(); const p = pose(vista); Object.assign(alvo, p); poeBotao(p.x, p.y, p.raio); if (mic) { Object.assign(mic.e, p); acorda(vista === 'lista' ? 800 : 0); mic.desenha(0); } else poeFoto(); }).observe(app);
let nO = 0; const pulsa = () => { const o = ondas[nO++ % 3]; anima(o, { scale: [1, 1.85], opacity: [.5, 0] }, { duration: .9, ease: 'easeOut' }); if (mic) anima(mic.e, { bate: [1, 0] }, { duration: .45, ease: 'easeOut' }); };

/* ===================== trocar de vista ===================== */
const TELAS = { inicio, ouvindo: telaOuve, escrita, lista };
function muda(v) {
  if (v === vista) return; const de = vista; vista = v; app.dataset.v = v; const usa = v !== 'inicio';
  if (usa && !html.classList.contains('usando')) { scrollTo({ top: 0, behavior: 'instant' }); html.classList.add('usando'); $('#resto').inert = $('footer').inert = true; if (!history.state?.usando) history.pushState({ usando: 1 }, ''); }
  if (!usa) { html.classList.remove('usando'); $('#resto').inert = $('footer').inert = false; }
  const sai = TELAS[de], entra = TELAS[v]; for (const k in TELAS) if (TELAS[k] !== sai && TELAS[k] !== entra) TELAS[k].hidden = true;
  if (de === 'lista') depois(anima(lista, { opacity: [1, 0], y: [0, 70] }, SAI), () => { if (vista !== 'lista') lista.hidden = true; });
  else depois(anima(sai, { opacity: 0, y: -24 }, SAI), () => { if (TELAS[vista] !== sai) sai.hidden = true; });
  entra.hidden = false; if (v === 'ouvindo' || v === 'escrita') anima(entra, { opacity: 1, y: 0 }, { duration: 0 }); anima(rotulo, { opacity: v === 'inicio' ? 1 : 0 }, SAI); $('.n', bCad).textContent = v === 'lista' ? 'Início' : 'Caderno'; $('[data-ic]', bCad).replaceChildren(...ic(v === 'lista' ? 'casa' : 'caderno').childNodes);
  if (v === 'lista') { anima(lista, { opacity: 1, y: 0 }, { duration: 0 }); anima(chapa, { y: ['70vh', '0vh'] }, { type: 'spring', stiffness: 210, damping: 27 }); anima(cabeca, { opacity: [0, 1] }, { duration: .3, delay: .1 }); anima(lt, { fontStretch: ['62%', '122%'] }, { type: 'spring', stiffness: 140, damping: 15, delay: .12 }); }
  if (v === 'inicio') { anima(inicio, { opacity: [0, 1] }, { duration: .25 }); anima([...inicio.children], { y: [34, 0] }, { ...MOLA, delay: stagger(.05) }); contaInicio(); }
  vai(v);
}
function volta() { ouvido?.cancela(); terminaOuvir(); trocar = null; muda('inicio'); falar.focus({ preventScroll: true }); }
const sair = () => history.state?.usando ? history.back() : volta();
addEventListener('popstate', () => { if (vista !== 'inicio') volta(); });
$('#fechar').onclick = sair;
addEventListener('keydown', e => { if (e.key === 'Escape' && vista !== 'inicio') sair(); });

/* ===================== ouvir ===================== */
function palavras(t) {
  const n = t.split(/\s+/).filter(Boolean), c = vivo.children; let i = 0; while (i < n.length && c[i] && c[i].dataset.p === n[i]) i++; while (c.length > i) c[c.length - 1].remove();
  const novas = []; for (; i < n.length; i++) { const s = el('span', { 'data-p': n[i] }, n[i] + ' '); vivo.append(s); novas.push(s); }
  tamanho(t); vivo.scrollTop = 9e9; if (novas.length) { anima(novas, { opacity: [0, 1], y: [22, 0], scaleX: [.55, 1] }, { ...PULO, delay: stagger(.04) }); pulsa(); }
}
const tamanho = t => { const k = t.length > 260 ? .56 : t.length > 150 ? .68 : t.length > 70 ? .84 : 1; vivo.style.fontSize = k === 1 ? '' : (largo() ? 58 : 38) * k + 'px'; };
function comeca() {
  toque(20); if (!temVoz()) { escreve(); aviso('Toque no microfone do teclado e fale. Depois, toque em Resolver.'); return; }
  vivo.replaceChildren(); vivo.style.fontSize = ''; vivo.dataset.dica = 'Pode falar. Embolado mesmo.'; muda('ouvindo');
  try { ouvido = escuta({ aoOuvir: palavras, aoFim: t => { terminaOuvir(); t ? resolve(t) : sair(); }, aoErro: (m, denovo) => { terminaOuvir(); if (denovo) sair(); else escreve(); aviso(m); } }); } catch { terminaOuvir(); return escreve(); }
  falar.setAttribute('aria-label', 'Terminar de falar'); respira();
}
function respira() { if (!ouvido) return; if (!calmo) pulsa(); setTimeout(respira, 1500); }
function terminaOuvir() { ouvido = null; falar.setAttribute('aria-label', 'Falar'); if (mic) anima(mic.e, { luz: 0, liga: 0 }, { duration: .3 }); }
falar.onclick = () => ouvido ? ouvido.para() : comeca();

/* ===================== escrever e exemplos ===================== */
function escreve(t = '') { muda('escrita'); campo.value = t; anima(escrita, { opacity: [0, 1], y: [30, 0] }, MOLA); campo.focus({ preventScroll: true }); }
$('#b-escrever').onclick = () => { trocar = null; escreve(); }; escrita.onsubmit = e => { e.preventDefault(); resolve(campo.value); };
campo.onkeydown = e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) resolve(campo.value); };
$('#corrigir').onclick = () => { trocar = cad.lote; escreve(ultima); };
async function digita(t) { vivo.replaceChildren(); vivo.dataset.dica = ''; muda('ouvindo'); await espera(260); let s = ''; for (const w of t.split(' ')) { if (vista !== 'ouvindo') return; s += (s ? ' ' : '') + w; palavras(s); await espera(84); } await espera(300); if (vista === 'ouvindo') resolve(t); }
// o exemplo troca sozinho: um sobe enquanto o outro entra, sem ficar vazio
const bEx = $('#exemplo'), caixaEx = $('#exemplo > span'); let nEx = 0, tEx = el('span', {}, '“' + EXEMPLOS[0] + '”'); caixaEx.append(tEx); bEx.onclick = () => { toque(); digita(EXEMPLOS[nEx]); };
setInterval(() => {
  if (calmo || vista !== 'inicio' || document.hidden || scrollY > 200 || bEx.matches(':hover, :focus-visible')) return; nEx = (nEx + 1) % 3; const velho = tEx; tEx = el('span', {}, '“' + EXEMPLOS[nEx] + '”'); caixaEx.append(tEx);
  depois(anima(velho, { opacity: 0, y: -26 }, { duration: .3, ease: [.4, 0, 1, 1] }), () => velho.remove()); anima(tEx, { opacity: [0, 1], y: [30, 0] }, { ...MOLA, delay: .12 });
}, 5600);

/* ===================== separar e deixar pronto ===================== */
function marca(onde, r, cheio) { onde.replaceChildren(); let p = 0; for (const x of [...r.itens].sort((a, b) => a.i - b.i)) { if (x.i < p) continue; if (x.i > p) onde.append(r.texto.slice(p, x.i)); onde.append(el('mark', cheio ? { style: { '--m': '100%' } } : {}, r.texto.slice(x.i, x.f))); p = x.f; } onde.append(r.texto.slice(p)); }
async function resolve(t) {
  t = (t || '').trim(); if (!t) { campo.focus(); return aviso('Fale ou escreva o que você precisa resolver.'); }
  campo.blur(); const r = entende(t); if (!r.itens.length) { escreve(t); return aviso('Não achei nada pra fazer aí. Tente assim: comprar pão, avisar o João que vou atrasar.'); }
  muda('ouvindo'); vivo.dataset.dica = ''; tamanho(r.texto); marca(vivo, r); const M = $$('mark', vivo); anima(M, { '--m': ['0%', '100%'] }, { duration: .3, delay: stagger(.1) }); toque([10, 60, 10]); await espera(460 + M.length * 100); if (vista !== 'ouvindo') return;
  const de = M.map(m => m.getClientRects()[0]); ultima = r.texto; cad.guardaNovos(r.itens, trocar); trocar = null;
  const n = r.itens.length; lt.textContent = n === 1 ? '1 coisa pronta.' : n + ' coisas prontas.'; marca(dito, r, true); dito.hidden = $('#corrigir').hidden = false; lista.hidden = false; lista.scrollTop = 0; cad.desenha(); cad.aba('resolver');
  const cs = cad.novosCartoes(), para = cs.map(c => c.getBoundingClientRect()), H = innerHeight; muda('lista'); if (calmo) return lt.focus?.(); anima(cs, { opacity: 0 }, { duration: 0 });
  de.forEach((a, k) => { // cada pedaço da frase voa e vira a coisa pronta
    const b = para[k], at = .12 + k * .1; if (!a || !b) { if (cs[k]) anima(cs[k], { opacity: 1 }, { duration: .2, delay: .5 }); return; }
    const g = el('div.voa', { style: { left: a.x + 'px', top: a.y + 'px', width: a.width + 'px', height: a.height + 'px' } }); app.append(g);
    anima(g, { x: b.x - a.x, y: Math.min(b.y, H + 40) - a.y, scaleX: b.width / a.width, scaleY: b.height / a.height, backgroundColor: ['#1c1612', '#ffffff'], borderRadius: ['8px', '3px'] }, { type: 'spring', stiffness: 120, damping: 18, delay: at });
    setTimeout(() => { g.remove(); anima(cs[k], { opacity: [0, 1], scale: [1.03, 1] }, { ...PULO, opacity: { duration: .12 } }); if (b.y < H) toque(8); anima($$('.entra', cs[k]), { opacity: [0, 1], y: [14, 0] }, { ...MOLA, delay: stagger(.05) }); }, (at + .42) * 1000);
  });
}

/* ===================== caderno ===================== */
function abreCaderno(q) { cad.limpaLote(); lt.textContent = 'Caderno'; dito.hidden = $('#corrigir').hidden = true; cad.desenha(); cad.aba(q || 'resolver'); lista.scrollTop = 0; muda('lista'); }
bCad.onclick = () => vista === 'lista' ? sair() : abreCaderno();
cad.aoContarMudar((n, c) => { const e = $('em', bCad); e.hidden = !(n + c); e.textContent = n + c; });
const contaInicio = () => cad.contas(); contaInicio();

/* ===================== começo ===================== */
if (!calmo) { anima($('#inicio h1'), { fontStretch: ['62%', '122%'] }, { type: 'spring', stiffness: 80, damping: 12, delay: .05 }); anima([$('.sub'), bEx], { opacity: [0, 1], y: [26, 0] }, { ...MOLA, delay: stagger(.09, { startDelay: .25 }) }); anima(rotulo, { opacity: [0, 1], x: [-20, 0] }, { ...MOLA, delay: 1 }); }
document.fonts?.ready.then(() => { if (vista === 'inicio') vai('inicio'); }); ligaMic(); import('./secoes.js');
const u = new URLSearchParams(location.search); if (u.has('caderno')) abreCaderno(); else if (u.has('compras')) abreCaderno('compras'); else if (u.get('texto')) resolve(u.get('texto'));
