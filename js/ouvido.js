// Escuta: usa o reconhecimento de voz do navegador, em português.
import { ANDROID } from './ui.js';
import { limpo } from './motor.js';

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const temVoz = () => !!SR;

const MOTIVO = {
  'no-speech': 'Não ouvi nada. Toque e fale de novo, mais perto do celular.',
  network: 'Sem internet pra transformar a voz em texto. Escreva ou use o microfone do teclado.',
  'audio-capture': 'Não achei o microfone deste aparelho. Dá pra escrever.',
};

// aoOuvir(texto) a cada palavra; aoFim(texto) quando termina; aoErro(mensagem, tentarDeNovo)
export function escuta({ aoOuvir, aoFim, aoErro }) {
  const rec = new SR(); let texto = '', relogio = 0, acabou = false;
  rec.lang = 'pt-BR'; rec.interimResults = true; rec.maxAlternatives = 1;
  rec.continuous = !ANDROID; // no Android, contínuo repete frases; lá, uma fala por toque
  const espera = ms => { clearTimeout(relogio); relogio = setTimeout(() => { try { rec.stop(); } catch {} }, ms); };
  const fim = fn => { if (acabou) return; acabou = true; clearTimeout(relogio); fn(); };
  rec.onresult = e => {
    let t = '';
    for (const r of e.results) { const x = r[0].transcript.trim(); if (!x) continue; if (t && limpo(x).startsWith(limpo(t))) t = x; else t += (t ? ' ' : '') + x; }
    if (t && t !== texto) { texto = t; aoOuvir(t); espera(2600); }
  };
  rec.onerror = e => { if (e.error === 'aborted') return; if (texto && e.error === 'no-speech') return; fim(() => aoErro(MOTIVO[e.error] || 'O navegador não liberou o microfone. Use o microfone do teclado ou escreva.', e.error === 'no-speech')); };
  rec.onend = () => fim(() => aoFim(texto));
  rec.start(); espera(9000);
  return { para: () => { try { rec.stop(); } catch {} }, cancela: () => fim(() => { try { rec.abort(); } catch {} }) };
}
