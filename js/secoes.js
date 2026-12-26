// As seções: a frase que se separa com a rolagem e o recado que muda de jeito.
import { $, $$, anima, calmo, espera, MOLA, PULO, el, stagger } from './ui.js';
import { scroll, inView } from '../vendor/motion.js';

/* entra embolado, sai separado */
const sec = $('#como'), frase = $('.frase-demo'), T = ['Avisa a Ana que chego às 8', ', ', 'comprar café e pão', ', ', 'a luz vence dia 10', ' e ', 'dentista terça às 3'];
frase.replaceChildren('“', ...T.map((t, i) => i % 2 ? t : el('mark', {}, t)), '”');
const M = $$('mark', frase), O = ['.o-msg', '.o-cupom', '.o-boleto', '.o-folha'].map(s => $(s)), GIRO = [-3, 5, 2, -6], [h1, h2] = $$('#como h2 span');
const suave = x => 1 - Math.pow(1 - x, 3), entre = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
function pinta(p) {
  O.forEach((o, i) => {
    const a = .06 + i * .17, q = entre(p, a, a + .08), v = entre(p, a + .05, a + .2), s = suave(v), m = M[i]; m.style.setProperty('--m', q * 100 + '%');
    if (!v) { o.style.opacity = 0; return; }
    const mr = m.getBoundingClientRect(), r = o.parentElement.getBoundingClientRect(), cx = mr.x + mr.width / 2 - (r.x + o.offsetLeft + o.offsetWidth / 2), cy = mr.y + mr.height / 2 - (r.y + o.offsetTop + o.offsetHeight / 2);
    o.style.opacity = Math.min(1, v * 4); o.style.transform = `translate(${cx * (1 - s)}px, ${cy * (1 - s) - Math.sin(v * Math.PI) * 36}px) rotate(${GIRO[i] * s + (1 - s) * (i % 2 ? 22 : -22)}deg) scale(${.25 + .75 * s})`;
  });
  const t = entre(p, .42, .52); h1.style.opacity = 1 - t; h2.style.opacity = t; h1.style.transform = `translateY(${-26 * t}px)`; h2.style.transform = `translateY(${26 * (1 - t)}px)`; h1.style.fontStretch = 122 - 50 * t + '%'; h2.style.fontStretch = 72 + 50 * t + '%';
}
if (calmo) { sec.style.height = 'auto'; pinta(1); h1.style.display = 'none'; } else { pinta(0); scroll(pinta, { target: sec, offset: ['start 0.62', 'end end'] }); addEventListener('resize', () => pinta(entre(innerHeight * .62 - sec.getBoundingClientRect().top, 0, sec.offsetHeight - innerHeight * .38))); }
// a folhinha mostra a próxima terça de verdade
{ const d = new Date(); d.setDate(d.getDate() + ((9 - d.getDay()) % 7 || 7)); $('.o-folha b').textContent = d.getDate(); }

/* três jeitos */
const JEITOS = ['Oi, Carlos! Passando pra avisar que vou atrasar uns 20 minutos.', 'Carlos, atraso 20 minutos.', 'Boa tarde, Carlos. Gostaria de avisar que vou atrasar cerca de 20 minutos. Qualquer coisa, estou à disposição.'];
const caixa = $('.demo-tom'), bs = $$('button', caixa), pil = $('.tons i', caixa), bal = $('.balaozao'); let atual = -1, sozinho = true;
function jeito(k) {
  if (k === atual) return; atual = k; bs.forEach((b, i) => { b.setAttribute('aria-checked', i === k); b.tabIndex = i === k ? 0 : -1; }); anima(pil, { x: k * 100 + '%' }, MOLA);
  bal.replaceChildren(...JEITOS[k].split(' ').map(w => el('span', {}, w + ' '))); anima([...bal.children], { opacity: [0, 1], y: [18, 0] }, { ...PULO, delay: stagger(.022) }); anima(bal, { scale: [.96, 1] }, PULO);
}
bs.forEach((b, i) => { b.onclick = () => { sozinho = false; jeito(i); }; b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + 3) % 3; bs[n].click(); bs[n].focus(); } }; });
jeito(0); inView(caixa, () => { let vivo = true; (async () => { while (vivo && sozinho && !calmo) { await espera(3200); if (vivo && sozinho) jeito((atual + 1) % 3); } })(); return () => { vivo = false; }; }, { amount: .6 });

/* o nome gigante do rodapé abre quando chega */
inView('.rodape .nome', e => { anima(e, { fontStretch: ['62%', '125%'] }, { type: 'spring', stiffness: 90, damping: 14 }); }, { amount: .4 });
