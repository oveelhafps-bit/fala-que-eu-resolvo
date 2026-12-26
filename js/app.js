// Fala que eu resolvo: do microfone ao caderno.
import { $, $$, el, ic, poeIcones, anima, depois, calmo, espera, stagger, MOLA, PULO, SAI, toque, aviso, instalar } from './ui.js';
import { entende, limpo, reais } from './motor.js';
import { escuta, temVoz, micTravado } from './ouvido.js';
import * as cad from './caderno.js';

poeIcones(); instalar('Fala que eu resolvo'); cad.carrega();
const app = $('#app'), html = document.documentElement, inicio = $('#inicio'), telaOuve = $('#ouvindo'), vivo = $('.vivo'), escrita = $('#escrita'), campo = $('#campo'), lista = $('#lista'), chapa = $('.chapa'), cabeca = $('.cabeca'), lt = $('#lt'), dito = $('.dito'), falar = $('#falar'), rotulo = $('#rotulo'), ondas = $$('.onda'), bCad = $('#b-caderno');
const largo = () => innerWidth >= 900;
const EXEMPLOS = ['Avisa a Ana que chego às 8, comprar café e pão de forma, conta de luz vence dia 10', 'Dentista terça às 3 da tarde, cobrar o Marcos dos 150 reais e trocar o óleo do carro', 'Pedir desculpa pro João que não vou no churrasco sábado e ligar pra minha mãe amanhã'];
let vista = 'inicio', ouvido = null, fichas = [], rVivo = null, ultima = '', trocar = null, mic = null;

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
  if (v === 'inicio') { anima(inicio, { y: 0 }, { duration: 0 }); anima(inicio, { opacity: [0, 1] }, { duration: .25 }); anima([...inicio.children], { y: [34, 0] }, { ...MOLA, delay: stagger(.05) }); contaInicio(); }
  vai(v);
}
function volta() { ouvido?.cancela(); terminaOuvir(); trocar = null; muda('inicio'); falar.focus({ preventScroll: true }); }
const sair = () => history.state?.usando ? history.back() : volta();
addEventListener('popstate', () => { if (vista !== 'inicio') volta(); });
$('#fechar').onclick = sair;
addEventListener('keydown', e => { if (e.key === 'Escape' && vista !== 'inicio') sair(); });

/* ===================== ouvir ===================== */
const caixaF = $('#ouvindo .fichas'), caixaE = $('#fichas-e'), naoOuviu = $('#nao-ouviu'), bPronto = $('#pronto'), enche = $('#pronto i');
const ICONE = { mensagem: 'zap', ligar: 'tel', compra: 'sacola', conta: 'boleto', agenda: 'agenda', tarefa: 'tarefa' };
const curto = it => { const q = cad.quandoTxt(it); if (it.tipo === 'compra') { const l = it.lista.map(x => x.nome); return l.slice(0, 3).join(', ') + (l.length > 3 ? ` e mais ${l.length - 3}` : ''); } return it.titulo + (it.valor ? ', ' + reais(it.valor) : '') + (q ? ', ' + q : ''); };
// vai entendendo enquanto a pessoa fala: cada pedido vira uma etiqueta na hora
function poeFichas(I, caixa) {
  fichas = caixa.F ||= []; while (fichas.length > I.length) { const f = fichas.pop(); depois(anima(f, { opacity: 0, scale: .8 }, SAI), () => f.remove()); }
  I.forEach((it, k) => {
    const txt = curto(it); let f = fichas[k];
    if (!f) { f = el('span.ficha', { 'data-tipo': it.tipo }, el('b', {}, ic(ICONE[it.tipo])), el('span', {}, txt)); fichas.push(f); caixa.append(f); anima(f, { opacity: [0, 1], y: [46, 0], scale: [.7, 1], rotate: [k % 2 ? 5 : -5, 0] }, { ...PULO, opacity: { duration: .12 } }); toque(8); if (mic) anima(mic.e, { bate: [1, 0] }, { duration: .4 }); }
    else if (f.lastChild.textContent !== txt) { if (f.dataset.tipo !== it.tipo) { f.dataset.tipo = it.tipo; f.firstChild.replaceChildren(ic(ICONE[it.tipo])); } f.lastChild.textContent = txt; anima(f, { scale: [1.05, 1] }, PULO); }
  });
  caixa.scrollTop = 9e9; caixa.classList.toggle('cheia', caixa.scrollHeight > caixa.clientHeight + 4);
}
function entendeJa(t) {
  rVivo = entende(t); const I = rVivo.itens; poeFichas(I, caixaF); let p = 0, ant = -1, antes = null; for (const s of vivo.children) { // cada pedido ganha um tom, com começo e fim redondos
    const k = I.findIndex(x => p >= x.i && p < x.f), c = k < 0 ? '' : 'ok t' + k % 2 + (k !== ant ? ' ini' : ''); if (antes && k !== ant) antes.classList.add('fim'); if (s.className !== c) s.className = c; ant = k; antes = k < 0 ? null : s; p += (s.dataset.p || '').length + 1;
  } antes?.classList.add('fim');
}
const limpaVivo = () => { vivo.classList.remove('cheia'); caixaF.classList.remove('cheia'); vivo.replaceChildren(); caixaF.replaceChildren(); caixaE.replaceChildren(); caixaF.F = caixaE.F = null; fichas = []; rVivo = null; vivo.style.fontSize = ''; };
// quanto silêncio fecha a escuta: pouco quando a frase já está inteira, mais quando ela parou no meio
const NO_MEIO = /(?:^|\s)(?:e|de|da|do|das|dos|que|pra|pro|para|com|o|a|os|as|um|uma|no|na|em|por|ate|as|ao|meu|minha|mais|tambem|ai|depois|dia|sobre|se|ou|mas|porque|eu|hum|eh|ah|tipo|entao|preciso|tenho|vou|quero|comprar|avisar|ligar|pagar|mandar|falar|marcar)$/;
const pausa = t => { const u = rVivo?.itens.at(-1); return NO_MEIO.test(limpo(t)) ? 2600 : !u ? 2300 : u.tipo === 'mensagem' && /Tudo bem\?$/.test(u.textos.normal) ? 2400 : /^(agenda|conta)$/.test(u.tipo) && !u.data ? 2100 : u.tipo === 'compra' ? 1800 : 1400; }; // lista de compras tem pausa entre um item e outro; médico e conta costumam vir com o dia depois
let enchendo = null; const contagem = ms => { enchendo?.stop?.(); enchendo = null; if (ms) enchendo = anima(enche, { scaleX: [0, 1] }, { duration: ms / 1000, ease: 'linear' }); else anima(enche, { scaleX: 0 }, { duration: .12 }); };
bPronto.onclick = () => { toque(15); contagem(0); ouvido?.para(); };
function palavras(t) {
  const n = t.split(/\s+/).filter(Boolean), c = vivo.children; let i = 0; while (i < n.length && c[i] && c[i].dataset.p === n[i]) i++; while (c.length > i) c[c.length - 1].remove();
  const novas = []; for (; i < n.length; i++) { const s = el('span', { 'data-p': n[i] }, n[i] + ' '); vivo.append(s); novas.push(s); }
  naoOuviu.hidden = true; tamanho(t); entendeJa(t); vivo.scrollTop = 9e9; vivo.classList.toggle('cheia', vivo.scrollHeight > vivo.clientHeight + 4); if (novas.length) { anima(novas, { opacity: [0, 1], y: [22, 0], scaleX: [.55, 1] }, { ...PULO, delay: stagger(.04) }); pulsa(); }
}
const tamanho = t => { const k = t.length > 260 ? .54 : t.length > 150 ? .64 : t.length > 70 ? .78 : 1; vivo.style.fontSize = k === 1 ? '' : (largo() ? 52 : 34) * k + 'px'; };
function comeca() {
  toque(20); if (!temVoz()) return escreve(); if (micTravado()) return escreve('', true);
  limpaVivo(); vivo.dataset.dica = 'Abrindo o microfone…'; muda('ouvindo'); app.classList.remove('aberto');
  const abriu = suspeito => { if (suspeito) setTimeout(() => { if (ouvido && !vivo.children.length) { naoOuviu.hidden = false; anima(naoOuviu, { opacity: [0, 1], y: [14, 0] }, MOLA); } }, 2400); vivo.dataset.dica = 'Pode falar. Embolado mesmo.'; app.classList.add('aberto'); toque([12, 40, 12]); if (mic) anima(mic.e, { luz: .9, liga: 1 }, { duration: .2 }); if (!vivo.children.length) anima(vivo, { scale: [.94, 1], opacity: [.4, 1] }, PULO); bPronto.hidden = false; contagem(0); anima(bPronto, { opacity: [0, 1], y: [40, 0] }, MOLA); respira(); };
  let ouviVoz = 0; const nivel = (f, fala) => { if (!fala || !ouvido) return; const t = performance.now(); if (t - ouviVoz < 260) return; if (!ouviVoz && !vivo.children.length) vivo.dataset.dica = 'Tô te ouvindo…'; ouviVoz = t; if (!calmo) pulsa(); if (mic) anima(mic.e, { bate: [Math.min(1, .35 + f * 9), 0] }, { duration: .3 }); };
  try { ouvido = escuta({ pausa, aoAbrir: abriu, aoNivel: nivel, aoPreparar: chegando, aoEsperar: contagem, aoOuvir: palavras, aoFim: t => { terminaOuvir(); t ? resolve(t, true) : sair(); }, aoErro: (m, denovo) => { terminaOuvir(); if (denovo) sair(); else escreve(); aviso(m); }, aoSurdo: () => { terminaOuvir(); toque([30, 60, 30]); escreve('', true); } }); } catch { terminaOuvir(); return escreve(); }
  falar.setAttribute('aria-label', 'Terminar de falar'); if (mic) setTimeout(() => { if (!app.classList.contains('aberto') && ouvido) anima(mic.e, { luz: .12, liga: 0 }, { duration: .2 }); }, 60);
}
// a primeira vez no iPhone baixa a rede que entende a voz. Enquanto isso já dá pra falar: a gravação espera
const chega = $('#chega'), chegaB = $('b', chega), chegaI = $('i', chega);
function chegando(f, gravou) {
  if (f === 2) { if (!chega.hidden) { anima(chegaI, { scaleX: 1 }, { duration: .2 }); depois(anima(chega, { opacity: 0, y: 20 }, SAI), () => { chega.hidden = true; }); } if (gravou && ouvido && !vivo.children.length) vivo.dataset.dica = 'Entendendo…'; return; }
  if (chega.hidden) { chega.hidden = false; anima(chega, { opacity: [0, 1], y: [30, 0] }, MOLA); } chegaB.textContent = f >= 1 ? 'Ligando o ouvido…' : `Baixando o ouvido do app: ${Math.round(f * 100)}%`; anima(chegaI, { scaleX: f }, { duration: .3, ease: 'linear' });
  if (gravou && !vivo.children.length) { vivo.dataset.dica = 'Já gravei o que você falou.'; bPronto.hidden = true; }
}
function respira() { if (!ouvido) return; if (!calmo) pulsa(); setTimeout(respira, 1500); }
naoOuviu.onclick = () => { ouvido?.cancela(); terminaOuvir(); escreve(); };
function terminaOuvir() { ouvido = null; chega.hidden = true; naoOuviu.hidden = true; contagem(0); bPronto.hidden = true; app.classList.remove('aberto'); falar.setAttribute('aria-label', 'Falar'); if (mic) anima(mic.e, { luz: 0, liga: 0 }, { duration: .3 }); }
falar.onclick = () => ouvido ? ouvido.para() : comeca();

/* ===================== escrever e exemplos ===================== */
const botE = $('.bt', escrita), encheE = $('i', botE), tecla = $('#tecla'), travou = $('.travou'); let ditou = 0, contaE = null;
function escreve(t = '', travado) {
  limpaVivo(); clearTimeout(ditou); paraE(); muda('escrita'); campo.value = t; travou.hidden = !travado; if (t) poeFichas(entende(t).itens, caixaE); anima(escrita, { opacity: [0, 1], y: [30, 0] }, MOLA); campo.focus({ preventScroll: true });
}
const paraE = () => { contaE?.stop?.(); contaE = null; anima(encheE, { scaleX: 0 }, { duration: .1 }); };
// vai mostrando o que entendeu. Falou pelo teclado (chega em pedaços, não letra por letra)? Depois do silêncio, resolve sozinho
campo.oninput = e => {
  clearTimeout(ditou); paraE(); const t = campo.value, r = entende(t); rVivo = r; poeFichas(t.trim().length > 3 ? r.itens : [], caixaE);
  if (!/paste|drop|delete|history/i.test(e.inputType || '') && (/dictation/i.test(e.inputType || '') || (e.data || '').trim().length > 3) && r.itens.length) ditou = setTimeout(() => { contaE = anima(encheE, { scaleX: [0, 1] }, { duration: 1.3, ease: 'linear' }); ditou = setTimeout(() => { if (vista === 'escrita' && campo.value === t) resolve(t, true); }, 1300); }, pausa(t) + 300);
};
// com o teclado aberto sobra meia tela: fica só o que importa
window.visualViewport?.addEventListener('resize', () => app.classList.toggle('com-teclado', visualViewport.height < innerHeight * .78));
tecla.onclick = () => { campo.focus(); anima($('.m', tecla), { scale: [1, 1.35, 1] }, PULO); };
$('#b-escrever').onclick = () => { trocar = null; escreve(); }; escrita.onsubmit = e => { e.preventDefault(); resolve(campo.value, true); };
campo.onkeydown = e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) resolve(campo.value); };
dito.onclick = () => dito.classList.toggle('toda');
$('#corrigir').onclick = () => { trocar = cad.lote; escreve(ultima); };
async function digita(t) { limpaVivo(); vivo.dataset.dica = ''; muda('ouvindo'); await espera(260); let s = ''; for (const w of t.split(' ')) { if (vista !== 'ouvindo') return; s += (s ? ' ' : '') + w; palavras(s); await espera(84); } await espera(420); if (vista === 'ouvindo') resolve(t, true); }
// o exemplo troca sozinho: um sobe enquanto o outro entra, sem ficar vazio
const bEx = $('#exemplo'), caixaEx = $('#exemplo > span'); let nEx = 0, tEx = el('span', {}, '“' + EXEMPLOS[0] + '”'); caixaEx.append(tEx); bEx.onclick = () => { toque(); digita(EXEMPLOS[nEx]); };
setInterval(() => {
  if (calmo || vista !== 'inicio' || document.hidden || scrollY > 200 || bEx.matches(':hover, :focus-visible')) return; nEx = (nEx + 1) % 3; const velho = tEx; tEx = el('span', {}, '“' + EXEMPLOS[nEx] + '”'); caixaEx.append(tEx);
  tEx.style.opacity = 0; depois(anima(velho, { opacity: 0, y: -14 }, { duration: .2, ease: [.4, 0, 1, 1] }), () => { velho.remove(); anima(tEx, { opacity: [0, 1], y: [16, 0] }, MOLA); });
}, 5600);

/* ===================== separar e deixar pronto ===================== */
function marca(onde, r, cheio) { onde.replaceChildren(); let p = 0; for (const x of [...r.itens].sort((a, b) => a.i - b.i)) { if (x.i < p) continue; if (x.i > p) onde.append(r.texto.slice(p, x.i)); onde.append(el('mark', cheio ? { style: { '--m': '100%' } } : {}, r.texto.slice(x.i, x.f))); p = x.f; } onde.append(r.texto.slice(p)); }
async function resolve(t, jaVivo) {
  t = (t || '').trim(); if (!t) { campo.focus(); return aviso('Fale ou escreva o que você precisa resolver.'); }
  clearTimeout(ditou); paraE(); campo.blur(); const r = entende(t); if (!r.itens.length) { escreve(t); return aviso('Não achei nada pra fazer aí. Tente assim: comprar pão, avisar o João que vou atrasar.'); }
  // falando, as etiquetas já estão prontas: é só levantar voo. Escrito, entende agora, de uma vez
  toque([10, 60, 10]); if (!jaVivo || fichas.length !== r.itens.length) { limpaVivo(); vivo.dataset.dica = ''; muda('ouvindo'); palavras(r.texto); await espera(520 + r.itens.length * 60); if (vista !== 'ouvindo') return; }
  const de = fichas.map(f => f.getBoundingClientRect()); ultima = r.texto; cad.guardaNovos(r.itens, trocar); trocar = null;
  const n = r.itens.length; lt.textContent = n === 1 ? '1 coisa pronta.' : n + ' coisas prontas.'; marca(dito, r, true); dito.classList.remove('toda'); dito.hidden = $('#corrigir').hidden = false; lista.hidden = false; lista.scrollTop = 0; cad.desenha(); cad.aba('resolver');
  const cs = cad.novosCartoes(), para = cs.map(c => c.getBoundingClientRect()), H = innerHeight; muda('lista'); if (calmo) return lt.focus?.(); anima(cs, { opacity: 0 }, { duration: 0 });
  de.forEach((a, k) => { // cada pedaço da frase voa e vira a coisa pronta
    const b = para[k], at = .03 + k * .07; if (!a || !b) { if (cs[k]) anima(cs[k], { opacity: 1 }, { duration: .2, delay: .5 }); return; }
    const g = el('div.voa', { style: { left: a.x + 'px', top: a.y + 'px', width: a.width + 'px', height: a.height + 'px' } }); app.append(g);
    anima(g, { x: b.x - a.x, y: Math.min(b.y, H + 40) - a.y, scaleX: b.width / a.width, scaleY: b.height / a.height, backgroundColor: ['#1c1612', '#ffffff'], borderRadius: ['14px', '6px'] }, { type: 'spring', stiffness: 170, damping: 21, delay: at });
    setTimeout(() => { g.remove(); anima(cs[k], { opacity: [0, 1], scale: [1.03, 1] }, { ...PULO, opacity: { duration: .12 } }); if (b.y < H) toque(8); anima($$('.entra', cs[k]), { opacity: [0, 1], y: [14, 0] }, { ...MOLA, delay: stagger(.05) }); }, (at + .34) * 1000);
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
