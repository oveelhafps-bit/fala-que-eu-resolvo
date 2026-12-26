// Entende um pedido falado ("avisar o Carlos que vou atrasar comprar ração e pagar o boleto sexta")
// e devolve itens prontos: mensagem, ligação, compra, conta, compromisso e tarefa.
// Roda inteiro no aparelho. Nada é enviado para lugar nenhum.

export const limpo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const maiuscula = s => s ? s[0].toLocaleUpperCase('pt-BR') + s.slice(1) : s;
const minuscula = s => s ? s[0].toLocaleLowerCase('pt-BR') + s.slice(1) : s;
const conj = s => new Set(s.trim().split(/\s+/));

/* ================= números e dinheiro ================= */
const UN = { zero: 0, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, meia: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, duzentas: 200, trezentos: 300, quatrocentos: 400, quinhentos: 500, seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900 };
const NUMP = Object.keys(UN).filter(k => k !== 'meia').concat('mil').join('|');

export function numeroPorExtenso(txt) {
  let total = 0, parte = 0, viu = false;
  for (const p of limpo(txt).split(/\s+/)) {
    if (p === 'e' || !p) continue;
    if (p === 'mil') { total += (parte || 1) * 1000; parte = 0; viu = true; } else if (p in UN) { parte += UN[p]; viu = true; } else return null;
  }
  return viu ? total + parte : null;
}
const lerNumero = s => { const n = parseFloat(s.replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')); return isNaN(n) ? null : n; };
export const reais = v => 'R$ ' + v.toLocaleString('pt-BR', Number.isInteger(v) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function achaValor(txt) {
  const n = limpo(txt);
  let m = /r\$\s*(\d[\d.]*(?:,\d{1,2})?)(\s*mil\b)?/.exec(n);
  if (m) return { valor: lerNumero(m[1]) * (m[2] ? 1000 : 1), i: m.index, f: m.index + m[0].length };
  m = /\b(\d[\d.]*(?:,\d{1,2})?)\s*(mil\s+)?(?:reais|real|contos?|pilas?|paus)\b(?:\s+e\s+(\d{1,2})(?:\s+centavos)?\b)?/.exec(n);
  if (m) return { valor: lerNumero(m[1]) * (m[2] ? 1000 : 1) + (m[3] ? +m[3] / 100 : 0), i: m.index, f: m.index + m[0].length };
  m = new RegExp(`\\b((?:${NUMP})(?:\\s+(?:e\\s+)?(?:${NUMP}))*)\\s+(?:reais|real|contos?|pilas?|paus)\\b`).exec(n);
  if (m) { const v = numeroPorExtenso(m[1]); if (v != null) return { valor: v, i: m.index, f: m.index + m[0].length }; }
  return null;
}

/* ================= datas e horas ================= */
const DIAS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
const MESES = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const maisDias = (d, n) => { const r = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return r; };

export function achaData(txt, agora = new Date()) {
  const n = limpo(txt), hoje = maisDias(agora, 0), trechos = [];
  let data = null, hora = null, periodo = null, exata = true, absoluta = null;
  const usa = (m, ini = m.index) => trechos.push([ini, m.index + m[0].length]);
  const PRE = '(?:(?:ate|pra|pro|pros|para|ao|de|na|no|nesta|neste|nessa|nesse|esta|este|essa|esse|desta|deste|dessa|desse|da|do|a|o)\\s+){0,2}';
  const tenta = (re, fn) => { if (data) return; const m = new RegExp('\\b' + re, 'g').exec(n); if (m) { const d = fn(m); if (d) { data = d; usa(m); } } };

  // relativos em horas e minutos ("daqui a 40 minutos")
  const rel = /\b(?:daqui\s+(?:a\s+)?|em\s+)(\d+|[a-z]+)\s+(minutos?|min|horas?|h)\b/.exec(n);
  if (rel) { const q = +rel[1] || numeroPorExtenso(rel[1]) || (rel[1] === 'meia' ? .5 : null); if (q) { absoluta = new Date(+agora + q * (/^h/.test(rel[2]) ? 36e5 : 6e4)); data = maisDias(absoluta, 0); hora = { h: absoluta.getHours(), m: absoluta.getMinutes() }; usa(rel); } }

  tenta(PRE + 'depois de amanha\\b', () => maisDias(hoje, 2));
  tenta(PRE + 'amanha\\b', () => maisDias(hoje, 1));
  tenta('(?:hoje|agora|ainda hoje)\\b', () => hoje);
  tenta('(?:daqui\\s+(?:a\\s+)?|em\\s+)(\\d+|[a-z]+)\\s+(dias?|semanas?|mes(?:es)?)\\b', m => { const q = +m[1] || numeroPorExtenso(m[1]); return q ? (/^m/.test(m[2]) ? new Date(hoje.getFullYear(), hoje.getMonth() + q, hoje.getDate()) : maisDias(hoje, q * (/^s/.test(m[2]) ? 7 : 1))) : null; });
  // dia do mês
  const futura = (d, mes, ano) => {
    if (d < 1 || d > 31) return null;
    if (ano != null) return new Date(ano < 100 ? 2000 + ano : ano, mes, d);
    if (mes != null) { let r = new Date(hoje.getFullYear(), mes, d); if (r < hoje) r = new Date(hoje.getFullYear() + 1, mes, d); return r.getDate() === d ? r : null; }
    for (let k = 0; k < 14; k++) { const r = new Date(hoje.getFullYear(), hoje.getMonth() + k, d); if (r.getDate() === d && r >= hoje) return r; }
    return null;
  };
  tenta(PRE + `(?:dia\\s+)?(\\d{1,2}|primeiro)(?:o|º)?\\s+de\\s+(${MESES.join('|')})(?:\\s+(?:de\\s+)?(\\d{4}))?\\b`, m => futura(m[1] === 'primeiro' ? 1 : +m[1], MESES.indexOf(m[2]), m[3] ? +m[3] : null));
  tenta(PRE + '(?:dia\\s+)?(\\d{1,2})/(\\d{1,2})(?:/(\\d{2,4}))?\\b', m => +m[2] >= 1 && +m[2] <= 12 ? futura(+m[1], m[2] - 1, m[3] ? +m[3] : null) : null);
  tenta(PRE + 'dia\\s+(\\d{1,2}|primeiro|[a-z]+)\\b', m => { const d = m[1] === 'primeiro' ? 1 : +m[1] || numeroPorExtenso(m[1]); return d ? futura(d, null, null) : null; });
  // dia da semana
  tenta(PRE + `(?:proxim[ao]\\s+)?(${DIAS.join('|')})(?:\\s*-?\\s*feira)?(\\s+(?:da|na)\\s+(?:proxima\\s+semana|semana\\s+que\\s+vem|outra\\s+semana)|\\s+que\\s+vem|\\s+agora)?\\b`, m => {
    const alvo = DIAS.indexOf(m[1]); let k = (alvo - hoje.getDay() + 7) % 7;
    if (k === 0) k = 7;
    if (m[2] && /semana/.test(m[2])) { const seg = (8 - hoje.getDay()) % 7 || 7; k = seg + (alvo + 6) % 7; }
    return maisDias(hoje, k);
  });
  tenta(PRE + '(?:semana\\s+que\\s+vem|proxima\\s+semana)\\b', () => { exata = false; return maisDias(hoje, (8 - hoje.getDay()) % 7 || 7); });
  tenta(PRE + '(?:mes\\s+que\\s+vem|proximo\\s+mes)\\b', () => { exata = false; return new Date(hoje.getFullYear(), hoje.getMonth() + 1, 1); });
  tenta(PRE + '(?:fim|final)\\s+do\\s+mes\\b', () => { exata = false; return new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0); });
  tenta(PRE + '(?:fim|final)\\s+de\\s+semana\\b', () => { exata = false; const k = (6 - hoje.getDay() + 7) % 7; return maisDias(hoje, k); });

  // hora do relógio
  if (!hora) {
    const H = '(\\d{1,2}|uma|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|meio[ -]?dia|meia[ -]?noite)';
    const PER = '(?:\\s*(?:da|de|a)\\s*(manha|tarde|noite|madrugada))?';
    const tentativas = [
      new RegExp(`\\b(?:(?:ate|la\\s+pel[ao]s|pel[ao]s|as|a|ao|la)\\s+)*(\\d{1,2})\\s*(?::|h)\\s*(\\d{2})(?!\\d)\\s*(?:h|hs|horas?|min(?:utos)?)?${PER}\\b`),
      new RegExp(`\\b(?:(?:ate|la|pel[ao]s)\\s+)*(?:as|ao|a)\\s+${H}(?:\\s+(?:horas?|hs?)|h)?(?:\\s+e\\s+(meia|quinze|trinta|quarenta\\s+e\\s+cinco|\\d{1,2})(?!\\s*(?:reais|real|dias|quilos)))?(?:\\s+em\\s+ponto)?${PER}\\b`),
      new RegExp(`\\b${H}\\s*(?:horas?|hs?)\\b(?:\\s+e\\s+(meia|\\d{1,2}))?${PER}`),
      new RegExp(`\\b${H}(?:\\s+e\\s+(meia))?\\s+(?:da|de)\\s+(manha|tarde|noite|madrugada)\\b`),
      /\b(meio[ -]?dia|meia[ -]?noite)(?:\s+e\s+(meia))?\b/,
    ];
    for (const re of tentativas) {
      const m = re.exec(n); if (!m) continue;
      let h = /^\d/.test(m[1]) ? +m[1] : /meio/.test(m[1]) ? 12 : /meia/.test(m[1]) ? 0 : UN[m[1]];
      const min = m[2] ? (m[2] === 'meia' ? 30 : +m[2] || numeroPorExtenso(m[2]) || 0) : 0, per = m[3];
      if (h > 23 || min > 59) continue;
      if (h && h < 12 && (per === 'tarde' || per === 'noite')) h += 12;
      if (per === 'noite' && +m[1] === 12) h = 0;
      hora = { h, m: min, claro: !!per || h > 12 || h === 0 || !!/meio|meia/.test(m[1]) }; usa(m); periodo = per || null; break;
    }
  }
  if (!periodo) {
    const m = /\b(?:(?:de|a|da|na|no|pela|hoje\s+a|cedo\s+de)\s+)(manha|tarde|noite|madrugada)\b(?:\s+cedo|zinha)?|\b(manha)\s+cedo\b/.exec(n);
    if (m) { periodo = m[1] || m[2]; usa(m); if (hora && !hora.claro && hora.h < 12 && /tarde|noite/.test(periodo)) { hora.h += 12; hora.claro = true; } }
  }
  if (!periodo && data) for (const x of trechos) { const c = /^\s*(?:bem\s+)?ced(?:o|inho)\b/.exec(n.slice(x[1])); if (c) { x[1] += c[0].length; periodo = 'manha'; break; } } // "amanhã cedo"
  if (hora && !hora.claro && hora.h >= 1 && hora.h <= 6) hora.h += 12; // "às 3" é de tarde
  // hora sem dia: hoje, ou amanhã se já passou
  const semDia = !data;
  if (hora && !data) { data = hoje; const quando = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate(), hora.h, hora.m); if (quando <= agora) data = maisDias(hoje, 1); }
  if (periodo && !data) data = hoje;
  if (!data) return null;
  trechos.sort((a, b) => a[0] - b[0]);
  return { data, hora: hora ? { h: hora.h, m: hora.m } : null, periodo, exata, trechos, semDia };
}

const tira = (txt, trechos) => {
  let o = '', p = 0;
  for (const [i, f] of trechos) { if (i < p) { p = Math.max(p, f); continue; } o += txt.slice(p, i) + ' '; p = f; }
  return (o + txt.slice(p)).replace(/\s+/g, ' ').replace(/\s+([,.;!?])/g, '$1').trim();
};

/* ================= vocabulário ================= */
const V_MSG = conj('avisar avisa avise falar fala fale dizer diz diga contar mandar manda mande enviar envia envie perguntar pergunta pergunte pedir pede peca responder responde responda cobrar cobra cobre agradecer agradece agradeca parabenizar parabeniza convidar convida convide chamar chama chame confirmar confirma confirme desmarcar desmarca desmarque remarcar remarca remarque combinar combina combine lembrar');
const V_LIGA = conj('ligar liga ligue telefonar telefona telefone retornar');
const V_COMPRA = conj('comprar compra compre repor reponha');
const V_PAGA = conj('pagar paga pague quitar quita quite');
const V_AGENDA = conj('marcar marca marque agendar agenda agende');
const V_FAZ = conj('buscar busca levar leva arrumar arruma consertar conserta lavar lava trocar troca fazer faz faca terminar termina limpar limpa estudar resolver resolve renovar renova cancelar cancela devolver devolve imprimir imprime assinar assina passar passa ir abastecer abastece calibrar calibra organizar organiza guardar guarda instalar instala baixar baixa atualizar atualiza revisar revisa entregar entrega separar separa montar monta pintar pinta cortar corta regar rega dar tirar tira colocar coloca botar bota preparar prepara cozinhar treinar treina correr escrever escreve publicar publica postar posta subir testar testa emitir emite sacar saca depositar deposita transferir transfere conferir confere checar checa olhar verificar verifica procurar procura escolher escolhe reservar reserva alugar aluga vender vende anunciar anuncia doar jogar joga pegar pega trazer traz ver acordar carregar carrega encher enche medir orcar visitar visita consertando solicitar solicita declarar declara recolher recolhe descongelar descongela tomar toma finalizar finaliza começar comecar conversar negociar comparar pesquisar encontrar decidir planejar assar estender dobrar varrer aspirar encerar podar plantar adubar furar pregar colar costurar soldar descarregar empacotar embalar despachar receber autenticar reconhecer registrar cadastrar inscrever matricular requerer reclamar contestar bloquear desbloquear ativar desativar configurar formatar salvar copiar digitar escanear fotografar filmar editar gravar assistir ler corrigir caminhar pedalar malhar meditar rezar vacinar pesar aplicar hospedar emprestar abrir fechar desligar acender apagar esquentar congelar esvaziar calcular somar apresentar provar experimentar ajustar alinhar balancear estacionar polir engraxar hidratar podar vigiar assistir ensaiar tocar costurar bordar engomar regularizar parcelar sacar investir declarar contratar demitir treinar orientar supervisionar');
const INFINITIVO = /(?:ar|er|ir|or)$/;
const AUX = conj('preciso precisava precisamos tenho temos tinha devo quero queria gostaria');
const LEVE = conj('e ai ae entao tambem tb ah eh tipo olha bom beleza ta ok so ja mais alem disso depois dai daí por favor eu a gente nao posso esquecer esqueca esquece de do me lembra lembrar lembre lembrete anota anotar anote ainda que ter agora primeiro segundo hoje amanha');
const BARRA = conj('que se pra pro pros pras para de do da dos das ao aos sem vou vai vamos vao ia iria pode posso podia poderia quer quero queria consegue consigo consiga deve devo como onde quando antes depois o a os as um uma uns umas no na nos nas meu minha meus minhas seu sua esse essa este esta pelo pela com nao vem veio esta estou foi estava precisa precisam precisava tenta tentar tentou pretende gosta gosto deixou mandou pediu falou disse porque pois ate comecar parar deixa deixar vou ir vir podem puder poder tem que querem querendo gostam adoram conseguem devem precisam tentam sabe sabem');
const N_CONTA = conj('boleto boletos fatura conta contas aluguel parcela mensalidade iptu ipva imposto condominio cartao internet luz agua gas seguro licenciamento multa financiamento emprestimo das mei');
const GENTE_NAO = conj('casa janta jantar almoco almocar cafe lanche mim mi mais hoje amanha viagem viajar entrega entregar churrasco festa aniversario reuniao trabalho escola dentro fora frente ca la semana mes noite tarde manha comer beber depois sempre todo toda');
const N_AGENDA = conj('reuniao consulta dentista medico medica exame entrevista prova aula festa aniversario jantar almoco churrasco jogo futebol viagem voo call visita entrega casamento missa culto audiencia vistoria curso ensaio show barbeiro cabeleireiro oftalmo cardiologista ortopedista dermatologista psicologo terapia fisioterapia veterinario compromisso treino encontro palestra formatura batizado revisao');
// "pega o pão" vira "Pegar o pão"
const FORA_DA_REGRA = { imprime: 'imprimir', emite: 'emitir', transfere: 'transferir', confere: 'conferir', traz: 'trazer', faz: 'fazer', faca: 'fazer', da: 'dar', ve: 've' };
const V_EXTRA = { responde: 'responder', responda: 'responder' };
const noInfinitivo = v => { const n = limpo(v); if (V_EXTRA[n]) return V_EXTRA[n]; if (INFINITIVO.test(n) || !V_FAZ.has(n)) return v; return FORA_DA_REGRA[n] || v.toLowerCase() + 'r'; };
const LUGAR = '(mercado|supermercado|padaria|farmacia|acougue|feira|mercadinho|atacadao|atacado|hortifruti|sacolao|petshop|pet shop|material de construcao|loja|posto|shopping|papelaria|ferragem|deposito)';

export const PRODUTOS = `remedio|leite condensado|creme de leite|leite em po|leite de coco|leite|pao de forma|pao de queijo|pao frances|pao de hamburguer|pao de alho|pao|papel higienico|papel toalha|papel aluminio|sabao em po|sabao liquido|sabao de coco|sabonete liquido|sabonete|sabao|agua sanitaria|agua com gas|agua mineral|agua|oleo de soja|oleo de motor|oleo|azeite de oliva|azeite|pasta de dente|creme dental|escova de dente|fio dental|carne moida|carne seca|carne|peito de frango|coxa de frango|sobrecoxa|file de frango|frango|linguica|salsicha|bacon|presunto|mortadela|peito de peru|calabresa|picanha|costela|contrafile|alcatra|maminha|peixe|tilapia|salmao|camarao|sardinha|atum|ovos|ovo|queijo ralado|queijo mussarela|queijo prato|queijo minas|queijo|mussarela|requeijao|manteiga|margarina|iogurte|danone|arroz|feijao preto|feijao carioca|feijao|macarrao|massa de lasanha|massa de pastel|farinha de trigo|farinha de mandioca|farinha de rosca|farinha|fuba|flocao|cuscuz|tapioca|goma de tapioca|aveia|granola|cereal|sucrilhos|acucar|adocante|sal grosso|sal|pimenta do reino|pimenta|oregano|molho de tomate|extrato de tomate|molho shoyu|shoyu|ketchup|mostarda|maionese|vinagre|cafe|cha|achocolatado|nescau|toddy|chocolate|biscoito|bolacha|bolo|sorvete|suco|refrigerante|coca cola|coca|guarana|cerveja|vinho|gelo|carvao|tomate|cebola|alho|batata doce|batata palha|batata|cenoura|beterraba|pimentao|abobrinha|berinjela|brocolis|couve flor|couve|repolho|alface|rucula|agriao|espinafre|pepino|milho verde|milho|ervilha|cogumelo|champignon|abobora|mandioca|aipim|macaxeira|inhame|cheiro verde|salsinha|coentro|cebolinha|limao|laranja|banana|maca|mamao|melancia|melao|uva|morango|abacaxi|abacate|manga|pera|kiwi|maracuja|goiaba|detergente|amaciante|desinfetante|alcool|esponja|bombril|saco de lixo|lustra moveis|limpa vidro|multiuso|inseticida|repelente|shampoo|xampu|condicionador|desodorante|aparelho de barbear|lamina de barbear|gilete|absorvente|fralda|fraldas|lenco umedecido|algodao|cotonete|protetor solar|dipirona|paracetamol|ibuprofeno|racao do cachorro|racao do gato|racao|areia de gato|areia do gato|petisco|lampada led|lampada|cabo|fio|pilha|pilhas|bateria|fita isolante|durex|cola|parafuso|parafusos|prego|tinta|rolo de pintura|lixa|cimento|areia|cano|torneira|tomada|extensao|carregador|cabo usb|caderno|caneta|envelope|presente|vela|fosforo|isqueiro|guardanapo|copo descartavel|prato descartavel|gas`.split('|').sort((a, b) => b.length - a.length);

/* ================= separação em pedidos ================= */
const RE_TOK = /r\$\s?\d[\d.]*(?:,\d{1,2})?|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|\d{1,2}:\d{2}|\d{1,2}h\d{2}|\d+h\b|\d[\d.]*(?:,\d+)?(?:\s?(?:kg|g|ml|l)\b)?|\p{L}+(?:['’-]\p{L}+)*|[.,;:!?\n]/giu;
function fatia(txt) {
  const t = []; let m; RE_TOK.lastIndex = 0;
  while ((m = RE_TOK.exec(txt))) t.push({ t: m[0], n: limpo(m[0]), i: m.index, f: m.index + m[0].length, p: /^[.,;:!?\n]$/.test(m[0]) });
  return t;
}

const temProduto = t => { const s = []; for (const x of t) { if (x.p && x.t !== ',' && x.t !== ':') break; s.push(x.n); } const j = ' ' + s.join(' ') + ' '; return PRODUTOS.some(p => j.includes(' ' + p + ' ') || j.includes(' ' + p + 's ')); };
// tem "pro fulano" mais à frente? ("pedir pizza pra janta" não conta)
function paraAlguem(T, k) {
  for (let j = k; j < Math.min(T.length, k + 9); j++) { if (T[j].p) return false; if (/^(pro|pra|para|ao|pros|pras)$/.test(T[j].n)) { let q = j + 1; while (/^(o|a|os|as|meu|minha|seu)$/.test(T[q]?.n || '')) q++; const w = T[q]; if (w && !w.p && !/^\d/.test(w.n) && !(w.n in UN) && !GENTE_NAO.has(w.n) && !(INFINITIVO.test(w.n) && (V_FAZ.has(w.n) || V_COMPRA.has(w.n) || V_PAGA.has(w.n) || V_MSG.has(w.n)))) return true; } }
  return /^(o|a)$/.test(T[k]?.n || '') && /^\p{Lu}/u.test(T[k + 1]?.t || '');
}

function gatilho(T, k) {
  const a = T[k]; if (!a || a.p) return null;
  const n = a.n, b = T[k + 1]?.n, c = T[k + 2]?.n, inf = INFINITIVO.test(n);
  if (/^(mandar|manda|mande|enviar|envia)$/.test(n) && (b === 'pix' || (/^(um|o)$/.test(b || '') && c === 'pix'))) return { tipo: 'conta', inf, pix: true };
  if (n === 'parabens' && /^(pro|pra|para|ao|a|pros|pras)$/.test(b || '')) return { tipo: 'mensagem', inf: true };
  if (/^(fazer|faz|faca)$/.test(n)) { const j = T.slice(k + 1, k + 4).map(x => x.n), q = j.findIndex(x => /^(feira|compras?|mercado|supermercado|rancho)$/.test(x)); if (q >= 0 && j.slice(0, q).every(x => /^(o|a|as|umas|uma)$/.test(x)) && temProduto(T.slice(k + q + 2, k + q + 12))) return { tipo: 'compra', inf, feira: true }; }
  if (/^(pedir|pede|peca)$/.test(n) && !paraAlguem(T, k + 1)) return { tipo: 'tarefa', inf, pedir: true };
  if (n === 'vence' && T.slice(k + 1, k + 6).some(x => N_CONTA.has(x.n)) && !T.slice(k + 1, k + 6).some(x => x.p) && !(T[k - 1] && !T[k - 1].p && (N_CONTA.has(T[k - 1].n) || !LEVE.has(T[k - 1].n)))) return { tipo: 'conta', inf: true };
  if (/^respond/.test(n) && T.slice(k + 1, k + 4).some(x => /^(email|e-mail|mensagem|mensagens|prova|formulario|questionario|pesquisa|proposta|whatsapp|zap)$/.test(x.n))) return { tipo: 'tarefa', inf };
  if (V_MSG.has(n)) {
    if (/^(falar|fala|fale|dizer|diz|diga|contar)$/.test(n) && !/^(pra|pro|pros|pras|para|com|ao|a|aos|as|que)$/.test(b || '')) return /^(falar|dizer|contar)$/.test(n) ? { tipo: 'tarefa', inf } : null;
    if (/^(chamar|chama|chame)$/.test(n)) { const r = T.slice(k + 1, k + 7).map(x => x.n); return r.includes('pra') || r.includes('para') || r.includes('pro') ? { tipo: 'mensagem', inf } : { tipo: 'tarefa', inf }; }
    if (/^(mandar|manda|mande|enviar|envia|envie)$/.test(n)) { const r = T.slice(k + 1, k + 12), fim = r.findIndex(x => x.p); const j = (fim < 0 ? r : r.slice(0, fim)).map(x => x.n); return j.some(x => /^(pra|pro|para|pros|pras|ao)$/.test(x)) || /^(mensagem|msg|zap|whats|whatsapp|recado|audio)$/.test(b || '') ? { tipo: 'mensagem', inf } : { tipo: 'tarefa', inf }; }
    if (/^(confirmar|confirma|confirme|combinar|combina|combine|desmarcar|desmarca|desmarque|remarcar|remarca|remarque)$/.test(n)) { const j = T.slice(k + 1, k + 9).map(x => x.n); return j.includes('com') ? { tipo: 'mensagem', inf } : { tipo: 'tarefa', inf }; }
    if (n === 'lembrar') return /^(o|a|os|as|meu|minha)$/.test(b || '') && T.slice(k + 2, k + 6).some(x => /^(de|do|da|que)$/.test(x.n)) ? { tipo: 'mensagem', inf } : null;
    return { tipo: 'mensagem', inf };
  }
  if (V_LIGA.has(n)) { if (/^(liga|telefone)$/.test(n) && !/^(pra|pro|para|no|na|ao|a)$/.test(b || '')) return null; if (/^lig/.test(n) && /^(o|a|os|as)$/.test(b || '')) return { tipo: 'tarefa', inf }; return { tipo: 'ligar', inf }; }
  if (V_COMPRA.has(n)) return { tipo: 'compra', inf };
  if (/^(acabou|acabaram|acabando|faltando|faltou)$/.test(n) || (n === 'falta' && /^(o|a|os|as)$/.test(b || ''))) {
    if (temProduto(T.slice(k + 1, k + 4))) return { tipo: 'compra', inf: true, falta: true };
    let z = k; while (z > 0 && !T[z - 1].p && k - z < 6 && !/^(e|que|se)$/.test(T[z - 1].n)) z--; // "o gás acabou"
    if (/^acab/.test(n) && temProduto(T.slice(z, k))) return { tipo: 'compra', inf: true, falta: true, atras: z };
    if (!/^(o|a|os|as)$/.test(b || '')) return null;
    return { tipo: 'compra', inf: true, falta: true };
  }
  if (V_PAGA.has(n)) return { tipo: 'conta', inf };
  if (V_AGENDA.has(n)) return n === 'agenda' && !/^(o|a|um|uma)$/.test(b || '') ? null : { tipo: 'agenda', inf };
  if (/^(pegar|pega|trazer|traz)$/.test(n)) { const j = T.slice(k + 1, k + 14).map(x => x.n); const fim = T.slice(k + 1, k + 14).findIndex(x => x.p); const jj = (fim < 0 ? j : j.slice(0, fim)).join(' '); if (new RegExp(`\\b(?:no|na|do|da)\\s+${LUGAR}\\b`).test(jj)) return { tipo: 'compra', inf }; }
  if (/^(fazer|faz|faca|mandar)$/.test(n) && (b === 'pix' || (/^(um|o)$/.test(b || '') && c === 'pix'))) return { tipo: 'conta', inf, pix: true };
  if (n === 'pix' && (b === 'de' || /^(pro|pra|para)$/.test(b || ''))) return { tipo: 'conta', inf: true, pix: true, nominal: true };
  if (/^(dar|da|de)$/.test(n) && (b === 'parabens' || (b === 'os' && c === 'parabens'))) return { tipo: 'mensagem', inf: true };
  if (/^desej(ar|a|e)$/.test(n)) return { tipo: 'mensagem', inf };
  if (n === 'de' && /^precis(o|amos|ando)$/.test(T[k - 1]?.n || '')) { const s = T.slice(k + 1, k + 6).filter(x => !x.p && !/^(um|uma|uns|umas|mais|dois|duas|tres|\d+|quilos?|litros?|pacotes?|caixas?|de)$/.test(x.n)).map(x => x.n).join(' '); if (PRODUTOS.some(p => s === p || s.startsWith(p + ' ') || s.startsWith(p + 's'))) return { tipo: 'compra', inf: true, falta: true }; }
  if (V_FAZ.has(n)) return { tipo: 'tarefa', inf };
  return null;
}

// entre "fala pro" e o verbo só tem o nome da pessoa?
const soPessoa = c => { const w = c.filter(x => !x.p && !/^(pro|pra|para|ao|pros|pras|o|a|os|as|com|meu|minha|seu|sua|de|do|da)$/.test(x.n)); return w.length >= 1 && w.length <= 2 && !w.some(x => /^(que|se|e)$/.test(x.n)); };
// tem um "e" logo antes? ("dia 5 e o aluguel")
const comE = (T, k) => { for (let j = k - 1; j >= 0 && !T[j].p && (/^(o|os|as|um|uma|meu|minha)$/.test(T[j].n) || LEVE.has(T[j].n)); j--) if (T[j].n === 'e') return true; return false; };
// substantivo que já é um pedido: "boleto vence sexta", "dentista terça às 3"
function nominal(T, k, txt, agora, h0 = k, atual = null, temE = false) {
  const a = T[k]; if (!a || a.p) return null;
  const no = atual ? T.slice(atual.k + 1, k) : [];
  if (atual && /^(compra|tarefa|conta|ligar)$/.test(atual.g.tipo) && no.some(x => x.n === 'que') && !no.some(x => x.p)) return null; // "presente da Bia que faz aniversário dia 3"
  if (N_CONTA.has(a.n) && /^d[aeo]s?$/.test(T[k - 1]?.n || '') && N_CONTA.has(T[k - 2]?.n || '')) return null; // "conta de água"
  if (N_CONTA.has(a.n) && atual?.g.tipo === 'conta' && no.length && (temE || T[k - 1]?.p || T[k - 2]?.p)) { const t = txt.slice(no[0].i, no.at(-1).f); if (achaData(t, agora) || achaValor(t)) return { tipo: 'conta', nominal: true }; } // "o cartão dia 5 e o aluguel dia 10"
  let f = k + 1; while (f < T.length && !T[f].p && f < k + 13) f++;
  const resto = T.slice(k + 1, f).map(x => x.n);
  if (N_CONTA.has(a.n) && resto.slice(0, 7).some(x => /^(vence|venceu|vencem|vencendo|atrasad[ao]|vencid[ao])$/.test(x))) return { tipo: 'conta', nominal: true };
  if (N_AGENDA.has(a.n)) { const corte = resto.findIndex((x, i) => i && V_MSG.has(x) && INFINITIVO.test(x)); const s = txt.slice(a.i, (T[k + (corte < 0 ? f - k - 1 : corte)] || a).f); if (h0 < k || achaData(s, agora)) return { tipo: 'agenda', nominal: true }; }
  return null;
}

// recua sobre "às 10", "às 10 horas", "às 10 e meia", "às 3 da tarde"
function recuaHora(T, k, temHora) {
  let q = k - 1; const n = i => T[i]?.p ? '' : T[i]?.n || '', abre = i => i <= 0 || T[i - 1].p || /^(e|depois|ai|entao)$/.test(n(i - 1));
  if (/^(manha|tarde|noite)$/.test(n(q)) && /^(de|a|pela)$/.test(n(q - 1)) && abre(q - 1)) return q - 1;
  { let d = q; if (n(d) === 'feira') d--; if (DIAS.includes(n(d))) { if (/^(na|no|pra|a|o)$/.test(n(d - 1))) d--; if (abre(d)) return d; } }
  if (/^(manha|tarde|noite)$/.test(n(q)) && /^(da|de)$/.test(n(q - 1))) q -= 2;
  if (/^(meia|quinze|trinta)$/.test(n(q)) && n(q - 1) === 'e') q -= 2;
  if (/^(horas?|hs?)$/.test(n(q))) q--;
  if (/^\d{1,2}(?:h\d{0,2}|:\d{2})?$/.test(n(q)) || n(q) in UN || /^(meio|meia)-?(dia|noite)$/.test(n(q))) { if (/^(as|ao|a)$/.test(n(q - 1)) && (abre(q - 1) || temHora(q - 1))) return q - 1; } // "às 8 levar… às 10 reunião": a segunda hora já é da próxima
  { let j = q; if (/^(horas?|hs?)$/.test(T[j]?.n || '')) j--; if (/^\d{1,2}(?:h\d{0,2}|:\d{2})?$/.test(n(j)) || n(j) in UN) { j--; if (/^(as|ao|a)$/.test(n(j))) { let i = j - 1; while (i >= 0 && !T[i].p && (DIAS.includes(T[i].n) || MESES.includes(T[i].n) || /^(feira|hoje|amanha|dia|\d{1,2}|de|depois|proxima|na|no|que|vem|semana|cedo)$/.test(T[i].n))) i--; if (abre(i + 1)) return i + 1; } } } // "quarta feira às 15 horas reunião"
  return k;
}

export function separa(txt, agora = new Date()) {
  const T = fatia(txt), C = []; let atual = null; T.forEach((x, k) => { if (T[k - 1]?.n === 'gente') { if (x.n === 'precisa') x.n = 'precisamos'; else if (x.n === 'tem') x.n = 'temos'; } });
  const abre = (k, g, ini) => { if (atual) atual.f = ini; atual = { ini, k, g, f: T.length }; C.push(atual); };
  // "ir comprar pão" é comprar. "não vou conseguir ir" é o fim do recado, e só começa outra coisa se vier uma lista de compras
  const COM_IR = /^(conseguir|poder|querer|precisar|dever|tentar|preferir|deixar)$/, irAntes = k => T[k]?.n === 'ir' && !COM_IR.test(T[k - 1]?.n || '');
  for (let k = 0; k < T.length; k++) {
    if (T[k].p) continue;
    if (T[k].n === 'ir' && !irAntes(k)) continue;
    if (T[k].n === 'ir' && T[k + 1] && !T[k + 1].p) { const s = gatilho(T, k + 1); if (s && s.tipo !== 'tarefa') continue; }
    if (T[k - 1]?.n === 'ir' && !irAntes(k - 1) && atual && !(V_COMPRA.has(T[k].n) && T.slice(k + 1, k + 9).filter(x => !x.p && temProduto([x])).length > 1)) continue;
    const ant = T[k - 1], inicio = !ant || ant.p;
    // recua sobre conectores, datas soltas e auxiliares: "e amanhã preciso ligar"
    const h0 = recuaHora(T, k, j => !!atual && !!achaData(txt.slice(T[atual.ini].i, T[j].i), agora)?.hora); let q = h0; for (let viuE = false; q > 0 && !T[q - 1].p && (LEVE.has(T[q - 1].n) || AUX.has(T[q - 1].n) || (q === k && irAntes(q - 1))); q--) { const w = T[q - 1].n; if (atual && q - 1 > 0 && /^(hoje|amanha|agora|primeiro|segundo|mais|ja|so|ainda)$/.test(w) && (viuE || (/^(hoje|amanha)$/.test(w) && !T[q - 2].p && !/^(e|ai|depois|entao)$/.test(T[q - 2].n) && !T.slice(q, k).some(x => AUX.has(x.n))))) break; if (w === 'e') viuE = true; }
    // "vai faltar amanhã e comprar", "ligar pra mãe amanhã comprar": o amanhã é de trás. "amanhã preciso ligar": é da frente
    const antes = T[q - 1], temAux = T.slice(q, k).some(x => AUX.has(x.n) || /^(lembra|lembrar|lembre|lembrete|esquecer|esqueca|esquece|anota|anotar)$/.test(x.n)), temE = T.slice(q, k).some(x => /^(e|tambem|depois|ai|entao|mais)$/.test(x.n));
    const livre = q === 0 || antes?.p;
    let g = gatilho(T, k);
    if (g) {
      const msgAberta = atual && atual.g.tipo === 'mensagem', corpo = atual ? T.slice(atual.k + 1, k) : [];
      // "pedir pro João mandar o orçamento": o verbo é o pedido, não uma nova tarefa
      if (msgAberta && (/^(ped|convid|cham|lembr)/.test(T[atual.k].n) || (/^(fal|diz|dig|avis)/.test(T[atual.k].n) && g.inf && soPessoa(corpo))) && !livre && !temE && !corpo.some(x => INFINITIVO.test(x.n) && x.n.length > 3 && (V_FAZ.has(x.n) || V_MSG.has(x.n) || V_COMPRA.has(x.n) || V_PAGA.has(x.n) || V_AGENDA.has(x.n)))) g = null;
      else if (atual && corpo.length === 0 && atual.g.atras == null) g = null; // "ir buscar", "mandar fazer"
      else if (atual?.g.tipo === 'tarefa' && /^(ir|passar|passa|vai|vou)$/.test(T[atual.k].n) && !livre && !temE && !temAux && h0 === k && corpo.length > 1 && corpo.length < 5 && /^(no|na|ao|a|em)$/.test(corpo[0].n) && /^(sacar|pegar|buscar|levar|deixar|tirar|retirar|resolver|ver|fazer|entregar|depositar|trocar|devolver|renovar|assinar|abastecer|cancelar|reconhecer|autenticar)$/.test(T[k].n)) g = null; // "ir no banco sacar dinheiro"
      else if (atual?.g.tipo === 'ligar' && !livre && !temE && !temAux && g.inf && h0 === k && g.tipo === 'tarefa' && corpo.length < 7 && !corpo.some(x => INFINITIVO.test(x.n) && V_FAZ.has(x.n))) g = null;
      else if (livre) { /* começo de frase */ }
      else if (temAux) { if (antes && /^(que|se|porque|pois)$/.test(antes.n)) g = null; }
      else if (temE) { if (!g.inf && msgAberta && corpo.some(x => x.n === 'que') && C[0].g.inf) g = null; if (antes && BARRA.has(antes.n) && !/^(o|a|os|as)$/.test(antes.n)) g = null; }
      else if (h0 < k) { if (msgAberta) g = null; }
      else if (/^(vou|posso|consigo|da)$/.test(ant.n) && T[k - 2]?.n === 'nao' && msgAberta && /^(agenda|compra|conta)$/.test(g.tipo) && corpo.some(x => DIAS.includes(x.n) || /^(hoje|amanha)$/.test(x.n))) { /* "segunda não vou" já é a frase inteira */ }
      else if (BARRA.has(ant.n) && ant.n !== 'ir') g = null;
      else if (!g.inf && msgAberta && !(g.tipo === 'compra' && temProduto(T.slice(k + 1, k + 5)) && (INFINITIVO.test(ant.n) || /^\d|^(hoje|amanha|cedo|tarde|noite|manha|la|aqui|ja|embora|caminho)$/.test(ant.n) || DIAS.includes(ant.n)))) g = null; // "que a Ana compra", conteúdo da mensagem
    }
    if (!g && (inicio || !atual || k > atual.k + 1)) {
      const nn = nominal(T, k, txt, agora, h0, atual, comE(T, k));
      if (nn) {
        let z = q; if (/^(o|a|os|as|um|uma|meu|minha|tenho|tem|vai ter)$/.test(T[k - 1]?.n || '')) { z = k - 1; while (z > 0 && !T[z - 1].p && (LEVE.has(T[z - 1].n) || AUX.has(T[z - 1].n))) z--; }
        const p = T[z - 1], solto = z === 0 || p?.p || !BARRA.has(p.n), dentroMsg = atual && atual.g.tipo === 'mensagem' && !(z === 0 || p?.p) && !T.slice(z, k).some(x => AUX.has(x.n) || x.n === 'e');
        const dono = atual && !(z === 0 || p?.p) && (atual.g.tipo === 'agenda' || atual.g.tipo === 'conta') && T.slice(atual.k + 1, k).every(x => /^(o|a|os|as|um|uma|meu|minha|no|na|do|da)$/.test(x.n));
        if (solto && !dentroMsg && !dono) { g = nn; q = z; }
      }
    }
    if (g?.atras != null) q = g.atras;
    if (g) abre(k, g, q);
  }
  // o que veio antes do primeiro pedido vira tarefa solta
  if (!C.length) { const u = T.filter(x => !x.p); if (!u.length) return []; return [{ tipo: 'tarefa', solto: true, i: T[0].i, f: T.at(-1).f, corpo: txt.slice(T[0].i, T.at(-1).f), verbo: '', prefixo: '' }]; }
  const out = [];
  if (C[0].ini > 0) { const s = txt.slice(T[0].i, T[C[0].ini - 1].f).trim(), dt = achaData(s, agora);
    // só uma data na frente ("daqui a 40 minutos tirar a roupa"): pertence ao primeiro pedido
    if (dt && !tira(s, dt.trechos).replace(/[^\p{L}\d]/gu, '')) C[0].ini = 0;
    else if (/^(?:(?:oi+|ola|opa|ei|claude|entao|assim|ta|bom|olha|e|eh|o|por favor|hoje|amanha|eu|a gente|preciso|precisava|queria|gostaria|quero|tem como|da pra|sera que|voce|pode|poderia|consegue|que|me|ajuda|faz|favor|ai|tipo|deixa eu ver|vamos la|vamos ver|lembrei|lembra|esqueci|tenho|umas?|coisas?|pra|fazer|resolver)\b[\s,.:!?]*)+$/.test(limpo(s))) { /* "oi preciso que você": não é tarefa */ }
    else if (limpo(s).split(/\s+/).filter(x => !LEVE.has(x) && !AUX.has(x)).length > 1) out.push({ tipo: 'tarefa', solto: true, i: T[0].i, f: T[C[0].ini - 1].f, corpo: s, verbo: '', prefixo: '' }); }
  for (const c of C) {
    let f = c.f; while (f > c.k + 1 && (T[f - 1].p || /^(e|ai|entao|tambem|depois|mais)$/.test(T[f - 1].n))) f--;
    const fim = T[Math.max(f - 1, c.k)].f;
    out.push({ tipo: c.g.tipo, falta: c.g.falta, nominal: c.g.nominal, i: T[c.ini].i, f: fim, verbo: T[c.k].t, vn: T[c.k].n, feira: c.g.feira, corpo: (c.g.atras != null ? txt.slice(T[c.g.atras].i, T[c.k].i).replace(/\s+(?:j[aá]|t[aá]|est[aá])\s*$/i, '') : txt.slice(c.g.nominal ? T[c.k].i : T[c.k].f, fim)).trim(), prefixo: txt.slice(T[c.ini].i, T[c.k].i).trim() });
  }
  return out;
}

/* ================= pessoas ================= */
const PARENTE = { mae: 'mãe', mamae: 'mãe', pai: 'pai', papai: 'pai', vo: 'vó', avo: 'vó', tio: 'tio', tia: 'tia', irmao: 'irmão', irma: 'irmã', amor: 'amor', filho: 'filho', filha: 'filha', primo: 'primo', prima: 'prima', sogra: 'sogra', sogro: 'sogro', pessoal: 'pessoal', grupo: 'pessoal', galera: 'galera', chefe: 'chefe', turma: 'turma', gente: 'gente' };
const SEM_NOME = conj('operadora academia hospital laboratorio farmacia mercado pizzaria restaurante imobiliaria inquilino inquilina proprietario proprietaria dono gerente secretaria recepcao condominio seguradora concessionaria prefeitura correios veterinario veterinaria personal baba faxineira marceneiro pintor borracheiro chaveiro jardineiro costureira manicure cabeleireira cabeleireiro colega amigo amiga parceiro parceira socio socia funcionario funcionaria empregada sindica vendedor vendedora atendente suporte assistencia transportadora cartorio padre pastor treinador instrutor instrutora coordenador coordenadora diretor diretora orientador orientadora equipe time familia cunhado cunhada genro nora sobrinho sobrinha neto neta afilhado madrinha padrinho cliente chefe patrao esposa marido mulher namorada namorado vizinho vizinha contador advogado medico dentista mecanico pedreiro eletricista encanador sindico porteiro professor professora fornecedor entregador corretor banco loja oficina escola clinica barbeiro motorista zelador diarista escritorio');
const PARTICULA = conj('da de do das dos e');
const MASC = conj('pai papai avô tio irmao filho primo sogro pessoal grupo chefe amor');
export function pessoa(bruto) {
  const b = bruto.trim().replace(/[.,;:!?]+$/, '').replace(/\s+(?:sem\s+falta|urgente|por\s+favor|rapidinho|r[aá]pido|assim\s+que\s+der|quando\s+der|se\s+der|logo|ainda|tamb[eé]m|a[ií]|t[aá]|n[eé]|que)$/i, ''), art = limpo(/^(?:(?:para|com)\s+)?(pros?|pras?|aos?|à|às|os?|as?|nos?|nas?)\s/i.exec(b)?.[1] || '').replace(/^n/, '');
  let s = b.replace(/^(?:(?:para|pra|pro|pros|pras|com|ao|aos|à|às|o|a|os|as|no|na|nos|nas)\s+)+/i, '').trim();
  const pos = /^(meu|minha|meus|minhas|nosso|nossa)\s+/i.exec(s)?.[1]?.toLowerCase(); s = s.replace(/^(?:meu|minha|meus|minhas|nosso|nossa)\s+/i, '');
  const p = s.split(/\s+/).filter(Boolean); while (p.length && PARTICULA.has(limpo(p.at(-1)))) p.pop(); if (!p.length) return null;
  const n0 = limpo(p[0]), comum = n0 in PARENTE || SEM_NOME.has(n0);
  const titulo = { doutor: 'Dr.', doutora: 'Dra.', dr: 'Dr.', dra: 'Dra.', senhor: 'Sr.', seu: 'Seu', sr: 'Sr.', senhora: 'Sra.', dona: 'Dona', professor: 'Prof.', professora: 'Profa.', tio: 'Tio', tia: 'Tia' }[n0];
  // masculino, feminino ou não dá pra saber
  const g = pos ? (/o$|os$|eu$|eus$/.test(pos) ? 'm' : 'f') : /^(pros?|aos?|os?)$/.test(art) ? 'm' : /^as?$/.test(art) || art === 'pras' ? 'f' : comum ? (MASC.has(n0) || !/a$|mae$|mulher$/.test(n0) ? 'm' : 'f') : art === 'pra' ? 'f' : '', pl = /^(pros|pras|aos|os|as|meus|minhas)$/.test(pos || art) ? 's' : '';
  const cap = w => PARTICULA.has(limpo(w)) ? w.toLowerCase() : maiuscula(w), com = (nome, vocativo, rot) => ({ nome, vocativo, pra: (g === 'm' ? 'pro' : 'pra') + pl + ' ' + rot, dele: (g === 'm' ? 'do' : g === 'f' ? 'da' : 'de') + (g ? pl : '') + ' ' + rot });
  if (titulo && p[1] && !PARTICULA.has(limpo(p[1]))) { const nome = titulo + ' ' + p.slice(1).map(cap).join(' '); return com(nome, titulo + ' ' + cap(p[1]), /^(Seu|Dona|Tio|Tia)/.test(nome) ? minuscula(nome) : nome); }
  const lig = p.findIndex(w => PARTICULA.has(limpo(w))), palavras = p.map((w, i) => comum && (i === 0 || (lig === 1 && i === 2 && /^\p{Ll}/u.test(w))) ? w.toLowerCase() : i && SEM_NOME.has(limpo(w)) ? w.toLowerCase() : cap(w)).join(' '), nome = maiuscula(palavras);
  if (comum) return com(nome, n0 in PARENTE ? PARENTE[n0] : '', (pos ? pos + ' ' : '') + palavras);
  return com(nome, cap(p[0]), nome);
}
const variasPessoas = s => s.split(/\s*,\s*|\s+e\s+(?=(?:o|a|os|as|pro|pra|para|meu|minha|\p{Lu}))/u).map(pessoa).filter(Boolean);

/* ================= mensagens ================= */
// "que ele traga a chave dele" vira "que você traga a sua chave"
export const paraVoce = s => s
  .replace(/\b(o|a|os|as)\s+(\p{L}+)\s+(?:dele|dela)(?!\p{L})/giu, (_, a, x) => `${a} ${{ o: 'seu', a: 'sua', os: 'seus', as: 'suas' }[a.toLowerCase()]} ${x}`)
  .replace(/(^|[^\p{L}])(?:ele|ela)(?!\p{L})/giu, '$1você').replace(/(^|[^\p{L}])(?:eles|elas)(?!\p{L})/giu, '$1vocês');
const ponto = s => { s = s.trim().replace(/[\s,;:]+$/, ''); return /[.!?]$/.test(s) ? s : s + '.'; };
const pergunta = s => s.trim().replace(/[\s,;:.!?]+$/, '') + '?';
const saudacao = h => h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';

function escreve(kind, p, d, agora) {
  const v = p?.vocativo, oi = v ? `Oi, ${v}!` : 'Oi!', sd = saudacao(agora.getHours()) + (v ? `, ${maiuscula(v)}.` : '.'), chama = s => v ? `${maiuscula(v)}, ${minuscula(s)}` : maiuscula(s);
  const eNome = /^\p{Lu}\p{Ll}+/u.test(d.c || '') && d.nomeProprio;
  if (d.c && kind !== 'aviso') d.c = d.c.replace(/\s+e\s+que\s+/gi, ' e ');
  const c = d.c ? (eNome ? d.c : minuscula(d.c)) : '';
  switch (kind) {
    case 'aviso': return { normal: `${oi} Passando pra avisar que ${ponto(c)}`, direto: ponto(chama(c)), formal: `${sd} Gostaria de avisar que ${ponto(c)} Qualquer coisa, estou à disposição.` };
    case 'fala': return { normal: `${oi} ${ponto(maiuscula(c))}`, direto: ponto(chama(c)), formal: `${sd} ${ponto(maiuscula(c))}` };
    case 'assunto': return { normal: `${oi} Passando pra te lembrar ${ponto(c)}`, direto: ponto(chama(`não esquece ${c}`)), formal: `${sd} Gostaria de lembrar ${ponto(c)}` };
    case 'pergunta': return d.se
      ? { normal: `${oi} Tudo bem? ${pergunta(maiuscula(c))}`, direto: pergunta(chama(c)), formal: `${sd} Gostaria de saber se ${ponto(c)}` }
      : { normal: `${oi} Tudo bem? ${pergunta(maiuscula(c))}`, direto: pergunta(chama(c)), formal: `${sd} Gostaria de saber ${ponto(c)}` };
    case 'novidade': return { normal: `${oi} Tudo bem? Alguma novidade sobre ${pergunta(c)}`, direto: pergunta(chama(`alguma novidade sobre ${c}`)), formal: `${sd} Gostaria de saber se há alguma novidade sobre ${ponto(c)}` };
    case 'pedido': return { normal: `${oi} Tudo bem? Você consegue ${pergunta(c)}`, direto: pergunta(chama(`consegue ${c}`)), formal: `${sd} Você poderia ${c.replace(/[.?!]+$/, '')}, por favor?` };
    case 'desculpa': { const pq = /^p(or|el[oa]s?)\s/i.test(c); return { normal: `${oi} Desculpa${c ? (pq ? ' ' : ', ') + ponto(c) : '!'}`, direto: ponto(chama(`desculpa${c ? (pq ? ' ' : ', ') + c : ''}`)), formal: `${sd} Peço desculpas${c ? (pq ? ' ' : ', ') + ponto(c) : '.'}` }; }
    case 'conversa': return { normal: `${oi} Tudo bem? Queria falar com você${c ? ' sobre ' + c.replace(/[.?!]+$/, '') : ''}. Pode agora?`, direto: ponto(chama(`preciso falar com você${c ? ' sobre ' + c : ''}`)), formal: `${sd} Gostaria de conversar com você${c ? ' sobre ' + c.replace(/[.?!]+$/, '') : ''} quando puder.` };
    case 'segue': { const m = /^((?:o|a|os|as)\s+(?:endere[cç]o|telefone|n[uú]mero|pix|chave(?:\s+pix)?|senha|link|e-?mail|c[oó]digo|valor|pre[cç]o|hor[aá]rio|cep|cpf|cnpj))\s+(?!d[aeo]s?\s)(.+)$/i.exec(c); if (m) return { normal: `${oi} Segue ${m[1]}: ${ponto(m[2])}`, direto: ponto(maiuscula(m[1]) + ': ' + m[2]), formal: `${sd} Conforme combinado, segue ${m[1]}: ${ponto(m[2])}` }; } return { normal: `${oi} Segue ${c.replace(/[.?!]+$/, '')}:`, direto: maiuscula(c.replace(/[.?!]+$/, '')) + ':', formal: `${sd} Conforme combinado, segue ${c.replace(/[.?!]+$/, '')}:` };
    case 'cobra': {
      const val = d.valor != null ? reais(d.valor) : '', um = d.valor === 1, sem = c.replace(/^d([aeo]s?)\s/i, '$1 '), ref = c.replace(/^d(as?|os?|e)\s/i, (_, x) => ({ a: 'à ', as: 'às ', o: 'ao ', os: 'aos ', e: 'a ' })[x.toLowerCase()]);
      const lembra = val ? `${um ? 'do' : 'dos'} ${val}${c ? ' ' + c : um ? ' que ficou pendente' : ' que ficaram pendentes'}` : c || 'do valor que ficou pendente', oque = val ? `${um ? 'o' : 'os'} ${val}${c ? ' ' + c : ''}` : sem || 'aquele valor';
      return { normal: `${oi} Tudo bem? Passando pra lembrar ${lembra}. Consegue acertar hoje?`, direto: `${chama(`preciso acertar ${oque}`)}. Consegue me mandar hoje?`, formal: `${sd} Consta em aberto ${val ? 'o valor de ' + val + (c ? ' referente ' + ref : '') : sem || 'um valor'}. Poderia regularizar hoje, por favor?` };
    }
    case 'obrigado': return { normal: `${oi} Passando pra agradecer ${ponto(c || 'por tudo')}`, direto: ponto(chama(`valeu ${c || 'por tudo'}`)), formal: `${sd} Gostaria de agradecer ${ponto(c || 'pela atenção')}` };
    case 'parabens': if (d.soube) return { normal: `${oi} Parabéns! Fiquei sabendo que você ${ponto(d.soube)}`, direto: `Parabéns! Soube que você ${ponto(d.soube)}`, formal: `${sd} Parabéns! Soube que você ${ponto(d.soube)}` }; return { normal: `${oi} Parabéns${c ? ' ' + c : ''}! Muita saúde e tudo de bom pra você.`, direto: `${v ? 'Parabéns, ' + maiuscula(v) : 'Parabéns'}! Tudo de bom.`, formal: `${sd} Parabéns${c ? ' ' + c : ''}. Desejo muita saúde e sucesso.` };
    case 'convite': return { normal: `${oi} Tudo bem? Bora ${pergunta(c)}`, direto: pergunta(chama(`bora ${c}`)), formal: `${sd} Gostaria de te convidar ${ponto(c)} Você consegue vir?` };
    case 'confirma': return { normal: `${oi} Tudo certo com ${pergunta(c || 'o combinado')}`, direto: pergunta(chama(`confirmado ${c || 'o combinado'}`)), formal: `${sd} Gostaria de confirmar ${ponto(c || 'o nosso combinado')}` };
    case 'desmarca': return { normal: `${oi} Tudo bem? Vou precisar ${d.v} ${c || 'o nosso compromisso'}. Desculpa o transtorno!`, direto: ponto(chama(`preciso ${d.v} ${c || 'o nosso compromisso'}`)), formal: `${sd} Infelizmente vou precisar ${d.v} ${c || 'o nosso compromisso'}. Peço desculpas pelo transtorno.` };
    default: return { normal: `${oi} Tudo bem?`, direto: v ? `${maiuscula(v)}, tudo bem?` : 'Oi, tudo bem?', formal: `${sd} Tudo bem?` };
  }
}

// acha onde termina o nome e começa o assunto
function corta(corpo) {
  const q = /^(que|se)\s+(.+)$/is.exec(corpo); if (q) return { quem: '', liga: q[1].toLowerCase(), c: q[2].trim() };
  const m = /^(.*?)(?:\s+(que|se|falando\s+que|dizendo\s+que|falando|dizendo|perguntando\s+se|perguntando)(?:\s+que)?\s+|\s*[:,]\s+(?=\p{Ll}))(.+)$/isu.exec(corpo);
  return m ? { quem: m[1].trim(), liga: limpo(m[2] || ''), c: m[3].trim() } : { quem: corpo, liga: '', c: '' };
}
const RE_PRA = /\s+(?:pro|pra|para\s+o|para\s+a|para|ao|pros|pras|com\s+o|com\s+a|com)\s+/i;

function montaMensagem(x, agora) {
  const v = x.vn, corpo = x.corpo.replace(/^[,:]\s*/, ''); let quem = '', kind = 'oi', d = {};
  const infin = /(?:^|\s)(\p{L}+(?:ar|er|ir|or))(?=\s|$)/iu;
  if (v === 'parabens') { const t = corpo.replace(/^(?:pros?|pras?|para|aos?)\s+/i, ''), m = /^(.+?)\s+(?:hoje|amanh[aã]|que|pel[oa]s?|é|eh|no|na|dia)\s+.*$/i.exec(t); quem = (m ? corpo.slice(0, corpo.length - t.length) + m[1] : corpo); const pe = /\b(pel[oa]s?\s+.+)$/i.exec(t); d.c = pe ? pe[1] : /anivers/i.test(t) ? 'pelo aniversário' : ''; kind = 'parabens'; }
  else if (/^fal/.test(v) && /^com\s/i.test(corpo) && !/\s(?:que|se)\s/i.test(corpo)) { const m = /^(com\s+.+?)\s+(?:sobre|a\s+respeito\s+d[aeo]s?)\s+(.+)$/i.exec(corpo); quem = m ? m[1] : corpo; d.c = m ? m[2] : ''; kind = 'conversa'; }
  else if (/^(avis|fal|diz|dig|cont|respond)/.test(v)) {
    const r = corta(corpo); quem = r.quem; d.c = paraVoce(r.c);
    kind = r.c ? (/^avis/.test(v) ? 'aviso' : 'fala') : 'oi';
    if (/^se$/.test(r.liga) || /perguntando/.test(r.liga)) { kind = 'pergunta'; d.se = true; }
    if (!r.c) { const m = /^(.*?)\s+((?:da|do|das|dos|de|sobre)\s+.+)$/i.exec(corpo); if (m && !/^(?:o|a)\s+\p{L}+$/iu.test(corpo)) { quem = m[1]; d.c = m[2].replace(/^sobre\s+(o|a|os|as)\s/i, 'd$1 '); kind = 'assunto'; } }
    if (kind === 'oi' && /^(fal|diz|dig|avis)/.test(v)) { const m = /^((?:pros?|pras?|para|aos?|a|o)\s+(?:(?:o|a|meu|minha)\s+)?\p{L}+(?:\s+\p{Lu}\p{L}+)?)\s+((?:me\s+|nos\s+)?\p{L}+(?:ar|er|ir|or)(?:\s.+)?)$/iu.exec(corpo); if (m) { quem = m[1]; d.c = paraVoce(m[2]); kind = 'pedido'; } }
  } else if (/^d(ar|a|e)$/.test(v)) { const m = RE_PRA.exec(corpo); quem = m ? corpo.slice(m.index + m[0].length) : ''; const p = /^(.*?)\s+(pel[oa]s?\s+.+)$/i.exec(quem); if (p) { quem = p[1]; d.c = p[2]; } kind = 'parabens'; }
  else if (/^desej/.test(v)) { const m = RE_PRA.exec(corpo); quem = m ? corpo.slice(m.index + m[0].length) : ''; d.c = (m ? corpo.slice(0, m.index) : corpo).replace(/^(?:um|uma)\s+/i, '') + '!'; kind = 'fala'; }
  else if (/^pergunt/.test(v)) {
    let r = /^(.*?)\s+(se|sobre|que|quanto|quando|onde|como|qual|quem|cad[eê]|por\s?que)\s+(.+)$/iu.exec(corpo);
    if (r) { quem = r[1]; const q = limpo(r[2]); if (q === 'se') { d.se = true; d.c = paraVoce(r[3]); kind = 'pergunta'; } else if (q === 'sobre') { d.c = r[3]; kind = 'novidade'; } else { d.c = paraVoce(r[2] + ' ' + r[3]); kind = 'pergunta'; } }
    else { r = /^(.*?)\s+(d[oa]s?\s+.+)$/i.exec(corpo); if (r) { quem = r[1]; d.c = r[2].replace(/^d/i, ''); kind = 'novidade'; } else quem = corpo; }
  } else if (/^(ped|pec)/.test(v) && /^(?:mil\s+)?desculpas?\b/i.test(corpo)) {
    const t = corpo.replace(/^(?:mil\s+)?desculpas?\s*/i, ''), m = /^((?:pros?|pras?|para|aos?|a|o)\s+.+?)\s+(?:(?:que|porque|pois|por\s+que|mas)\s+(.+)|(p(?:or|el[oa]s?)\s+.+))$/i.exec(t);
    quem = m ? m[1] : t; d.c = m ? paraVoce((m[2] || m[3]).replace(/(^|\s)(\p{L}+(?:ar|er|ir))\s+(?:ele|ela)(?!\p{L})/giu, '$1te $2')) : ''; kind = 'desculpa';
  } else if (/^(ped|pec)/.test(v)) {
    // "pedir pro João mandar o orçamento" ou "pedir o comprovante pra Ana"
    let r = /^(?:pro|pra|para|ao)\s+(.+)$/i.exec(corpo) || (!RE_PRA.test(corpo) && /^(?:a|o)\s+(.+)$/i.exec(corpo));
    if (r) {
      const alvo = r[1].replace(/^(?:o|a)\s+/i, ''), m = infin.exec(alvo), q = /\s+que\s+/i.exec(alvo), oq = /^(\p{L}+(?:\s+d[aeo]\s+\p{L}+)?)\s+((?:o|a|os|as|um|uma|mais)\s+.+)$/iu.exec(alvo);
      if (m && m.index > 0) { quem = alvo.slice(0, m.index); d.c = paraVoce(alvo.slice(m.index).trim()); const pr = /\s+(me|nos)$/i.exec(quem); if (pr) { quem = quem.slice(0, pr.index); d.c = pr[1].toLowerCase() + ' ' + d.c; } kind = 'pedido'; }
      else if (q) { quem = alvo.slice(0, q.index); d.c = paraVoce(alvo.slice(q.index + q[0].length)); kind = 'fala'; d.c = 'preciso que ' + (/^você/.test(d.c) ? d.c : 'você ' + d.c); }
      else if (oq) { quem = oq[1]; d.c = 'me mandar ' + oq[2]; kind = 'pedido'; }
      else quem = alvo;
    } else { const m = RE_PRA.exec(corpo); if (m) { quem = corpo.slice(m.index + m[0].length); const o = corpo.slice(0, m.index); kind = 'pedido'; d.c = /^(desconto|ajuda|um\s+desconto|uma\s+ajuda|favor|um\s+favor)/i.test(o) ? (/desconto/i.test(o) ? 'fazer um desconto' : /ajuda/i.test(o) ? 'me dar uma ajuda' : 'me fazer um favor') : 'me mandar ' + o; } else quem = corpo; }
  } else if (/^cobr/.test(v) && /^(?:o|a|os|as)\s+(?:aluguel|parcela|dinheiro|conta|valor|pagamento|mensalidade|d[ií]vida|entrada|comiss[aã]o|boleto|sinal)\s+d[aeo]s?\s+\S/i.test(corpo)) { const m = /^(o|a|os|as)\s+(\S+)\s+d([aeo]s?)\s+(.+)$/i.exec(corpo); quem = (m[3] === 'e' ? '' : m[3] + ' ') + m[4]; d.c = 'd' + m[1].toLowerCase() + ' ' + m[2]; kind = 'cobra';
  } else if (/^cobr/.test(v)) {
    let s = corpo; const val = achaValor(s); if (val) { d.valor = val.valor; s = tira(s, [[val.i, val.f]]).replace(/\s+(?:os|as|o|a|uns)\s*$/i, '').replace(/^\s*(?:os|as|o|a|uns)\s+(?=d[oa]\s)/i, ''); }
    s = s.replace(/^(?:os|as)?\s*d([oa])\s+/i, '$1 '); const m = /^(.*?)\s+((?:da|do|das|dos|pelo|pela|sobre)\s+.+|(?:o|a)\s+(?:aluguel|parcela|dinheiro|conta|valor|pagamento|comprovante|boleto).*)$/i.exec(s);
    const deve = val && /^(.*?)\s+(?:d[oa]s?\s+)?que\s+(?:(?:ele|ela)\s+)?(?:t[aá]\s+me\s+devendo|me\s+deve|ficou\s+me\s+devendo|pegou\s+emprestado|emprestei)(?:\s+.*)?$/i.exec(s);
    if (deve) { quem = deve[1]; d.c = 'que ficaram pendentes'; } else if (m && m[1]) { quem = m[1]; d.c = m[2].replace(/^(o|a)\s/i, 'd$1 ').replace(/^sobre\s+(o|a)\s/i, 'd$1 ').replace(/\s+(?:que\s+(?:deu|foi|custou|ficou(?:\s+em)?|deram)|no\s+valor(?:\s+de)?|de|em)\s*$/i, ''); } else quem = s.replace(/\s+(?:que\s+(?:deu|foi|ficou|me\s+deve)|que\s+me\s+deve)\s*$/i, ''); kind = 'cobra';
  } else if (/^agradec/.test(v)) { const m = /^(.*?)\s+((?:pel[oa]s?|por|de|sobre)\s+.+)$/i.exec(corpo); quem = m ? m[1] : corpo; d.c = m ? m[2] : ''; kind = 'obrigado'; }
  else if (/^parabeniz/.test(v)) { const m = /^(.*?)\s+(pel[oa]s?\s+.+)$/i.exec(corpo); quem = m ? m[1] : corpo; d.c = m ? m[2] : ''; kind = 'parabens'; }
  else if (/^(convid|cham)/.test(v)) { const m = /^(.*?)\s+((?:pra|pro|para)\s+.+)$/i.exec(corpo); quem = m ? m[1] : corpo; d.c = m ? m[2].replace(/^(?:pra|para)\s+(?=\p{L}+(?:ar|er|ir)(?:\s|$))/iu, '') : ''; kind = m ? 'convite' : 'oi'; if (m && /^(?:ver|olhar|arrumar|consertar|trocar|instalar|fazer|limpar|pintar|montar|medir|orcar|orçar|buscar|entregar|resolver|ajudar)\s?/i.test(d.c)) { d.c = 'vir ' + d.c; kind = 'pedido'; } }
  else if (/^(confirm|combin|desmarc|remarc)/.test(v)) {
    const m = /^(.*?)\s*(?:^|\s)com\s+(.+)$/i.exec(' ' + corpo); let antes = '', dep = corpo;
    if (m) { antes = m[1].trim(); dep = m[2]; }
    const o = /^((?:o|a|os|as)?\s*\p{L}+(?:\s+(?:d[aeo]s?)\s+\p{L}+)?)\s+((?:o|a|os|as|que|se|de|d[oa]|no|na|amanh[aã]|hoje|para|pra)\s+.+)$/iu.exec(dep);
    quem = o ? o[1] : dep; d.c = (antes || (o ? o[2] : '')).replace(/^(?:que|se)\s+/i, ''); d.v = /^remarc/.test(v) ? 'remarcar' : 'desmarcar';
    kind = /^(desmarc|remarc)/.test(v) ? 'desmarca' : 'confirma';
  } else if (/^(mand|envi)/.test(v)) {
    let r = /^(?:uma?\s+)?(?:mensagem|msg|zap|whats(?:app)?|recado|[aá]udio|e-?mail)\s+(?:pro|pra|para|ao|a)\s+(.+)$/i.exec(corpo);
    if (r) { const s = corta(r[1]); quem = s.quem; d.c = paraVoce(s.c); kind = d.c ? (/^se$|perguntando/.test(s.liga) ? 'pergunta' : 'fala') : 'oi'; if (kind === 'pergunta') d.se = true; if (/^(parab[eé]ns|feliz)/i.test(d.c || '')) kind = 'parabens', d.c = ''; }
    else if (/^(?:parab[eé]ns)/i.test(corpo)) { const m = RE_PRA.exec(corpo); quem = m ? corpo.slice(m.index + m[0].length) : ''; const q = /^(.+?)\s+que\s+(.+)$/i.exec(quem); if (q) { quem = q[1]; d.soube = paraVoce(q[2]).replace(/^você\s+/i, ''); } else { const pl = /^(.+?)\s+(pel[oa]s?\s+.+)$/i.exec(quem); if (pl) { quem = pl[1]; d.c = pl[2]; } } kind = 'parabens'; }
    else { r = /^(?:pro|pra|para|ao)\s+(\p{L}+)\s+((?:o|a|os|as|um|uma)\s+.+)$/iu.exec(corpo); if (r) { quem = corpo.slice(0, corpo.indexOf(r[1])) + r[1]; d.c = r[2]; } else { const m = [...corpo.matchAll(new RegExp(RE_PRA.source, 'gi'))].at(-1); if (m) { quem = corpo.slice(m.index + m[0].length); d.c = corpo.slice(0, m.index); } else { d.c = corpo; } } kind = d.c ? 'segue' : 'oi'; }
  } else if (v === 'lembrar') { const m = /^(.*?)\s+(?:de|do|da|que)\s+(.+)$/i.exec(corpo); quem = m ? m[1] : corpo; const lig = m ? corpo.slice(m[1].length).trim() : ''; d.c = lig; kind = 'assunto'; }
  if (quem && !/^(?:pros?|pras?|aos?|os?|as?|à|com|para|no|na)\s/i.test(quem)) { const m = new RegExp('(?:^|\\s)(pros?|pras?|aos?|os?|as?|no|na)\\s+' + quem.trim().split(/\s+/)[0].replace(/[^\p{L}\d]/gu, '.') + '(?=\\s|,|$)', 'iu').exec(corpo); if (m) quem = m[1] + ' ' + quem; }
  // data solta no fim do nome: "ligar pro João amanhã"
  const dt = achaData(quem, agora); let quando = null; if (dt) { quando = dt; quem = tira(quem, dt.trechos); }
  const lista = variasPessoas(quem); if (!lista.length) lista.push(null);
  return lista.map(p => ({ tipo: 'mensagem', pessoa: p?.nome || '', dele: p?.dele || '', titulo: p?.nome ? `Mensagem ${p.pra}` : 'Mensagem', textos: escreve(kind, p, d, agora), tom: 'normal', quando }));
}

/* ================= compras ================= */
const RE_QTD = new RegExp(`^(\\d+(?:[.,]\\d+)?|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|doze|meia|meio)\\s*(quilos?|kg|gramas?|g|litros?|l|ml|pacotes?|caixas?|latas?|garrafas?|duzias?|sacos?|potes?|barras?|bandejas?|cabecas?|macos?|pes?|rolos?|fardos?|unidades?|pecas?|dentes?|vidros?|tubos?|metros?|pares?|par)?(?:\\s+(?:e\\s+(?:meio|meia)\\s+)?de)?\\s+(.+)$`);
export function lerItem(s) {
  s = s.trim().replace(/^(?:(?:o|a|os|as|uns|umas|mais|tambem|também)\s+)+/i, '').replace(/[.,;!?]+$/, '');
  if (!s) return null;
  const m = RE_QTD.exec(limpo(s));
  if (m && m[3]) { const nome = s.slice(s.length - m[3].length), q = s.slice(0, s.length - m[3].length).replace(/\s+de\s*$/i, '').trim(); const qn = q.replace(/^\p{L}+/u, w => { const v = UN[limpo(w)]; return v && limpo(w) !== 'meia' ? String(v) : w; }); return { nome: maiuscula(nome), qtd: /^1$/.test(qn) ? '' : qn }; }
  return { nome: maiuscula(s), qtd: '' };
}
function separaProdutos(s) {
  // "arroz feijão e dois litros de leite" sem vírgula: usa o vocabulário de mercado
  const n = limpo(s), marcas = []; let i = 0;
  while (i < n.length) {
    if (i === 0 || /\s/.test(n[i - 1])) { const p = PRODUTOS.find(p => n.startsWith(p, i) && (i + p.length === n.length || /[\s,]|s\b/.test(n.slice(i + p.length, i + p.length + 1)))); if (p) { let f = i + p.length; if (n[f] === 's' && (f + 1 === n.length || n[f + 1] === ' ')) f++; marcas.push([i, f]); i = f; continue; } }
    i++;
  }
  if (marcas.length < 2) return [s];
  const out = []; let ini = 0;
  marcas.forEach(([a, f], k) => {
    const prox = marcas[k + 1]; if (!prox) { out.push(s.slice(ini)); return; }
    // o que fica entre dois produtos: quantidade do próximo ou detalhe do anterior
    const meio = s.slice(f, prox[0]), q = /(?:^|\s)((?:\d+(?:[.,]\d+)?|um|uma|dois|duas|tr[eê]s|quatro|cinco|seis|sete|oito|nove|dez|doze|meia|meio)\s*(?:\p{L}+\s+)?(?:de\s+)?)$/iu.exec(meio);
    if (/\b(?:de|do|da|com|sem|pra|para)\s*$/i.test(meio) && !q) return;
    const corte = q ? f + meio.length - q[1].length : prox[0]; out.push(s.slice(ini, corte)); ini = corte;
  });
  return out;
}
export function lerCompras(s) {
  return s.split(/\s*[,;\n]\s*|\s+e\s+(?!mei[ao]\b)|\s+mais\s+/i).flatMap(separaProdutos).map(lerItem).filter(x => x && x.nome.length > 1);
}

/* ================= montagem final ================= */
const horaTxt = h => h ? `${h.h}h${h.m ? String(h.m).padStart(2, '0') : ''}` : '';
export { horaTxt };

export function entende(texto, agora = new Date()) {
  const txt = texto.normalize('NFC').replace(/[ \t\u00a0]+/g, ' ').trim();
  const itens = []; let dia = null;
  const base = x => ({ i: x.i, f: x.f });
  for (const x of separa(txt, agora)) {
    const tudo = (x.prefixo + ' ' + x.corpo).trim();
    const poe = (it, d) => { if (d) { if (d.semDia && dia) d.data = dia; else if (!d.semDia) dia = d.data; it.data = d.data; it.hora = d.hora; it.periodo = d.periodo; } itens.push({ ...it, ...base(x) }); };
    if (x.tipo === 'mensagem' && /^(mand|envi)/.test(x.vn) && !/^(?:uma?\s+)?(?:mensagem|msg|zap|whats|recado|[aá]udio|e-?mail|parab)/i.test(x.corpo)) { const q = achaData(tudo, agora); if (q && +q.data > +new Date(agora.getFullYear(), agora.getMonth(), agora.getDate())) x.tipo = 'tarefa'; }
    if (x.tipo === 'mensagem') {
      const pre = achaData(x.prefixo, agora);
      const ul = itens.at(-1);
      if (ul?.tipo === 'ligar' && !ul.nota && /^(pergunt|fal|diz)/.test(x.vn) && /^(?:d[aeo]s?|quanto|quando|onde|como|qual|quem)\s/i.test(x.corpo)) { ul.nota = maiuscula(x.verbo + ' ' + x.corpo); ul.f = x.f; continue; }
      if (ul?.tipo === 'mensagem' && /^(pergunt|fal|diz|avis)/.test(x.vn)) { const q = /^(se|que|quanto|quando|onde|como|qual|quem)\s+(.+)$/i.exec(x.corpo); if (q) { const c = paraVoce(/^(se|que)$/i.test(q[1]) ? q[2] : q[0]), t = /^que$/i.test(q[1]) ? ponto(maiuscula(c)) : pergunta(maiuscula(c)); for (const k in ul.textos) ul.textos[k] += ' ' + t; ul.f = x.f; continue; } }
      if (ul?.tipo === 'ligar' && !ul.nota && /^(?:que|se|sobre)\s/i.test(x.corpo)) { ul.nota = maiuscula(x.corpo.replace(/^(?:que|sobre)\s+/i, '')); ul.f = x.f; continue; }
      for (const m of montaMensagem(x, agora)) { const q = pre || m.quando; delete m.quando; poe(m, q); }
    } else if (x.tipo === 'ligar') {
      let s = x.corpo; const d = achaData(tudo, agora), dc = achaData(s, agora); if (dc) s = tira(s, dc.trechos);
      s = s.replace(/^(?:no|na)\s+/i, 'pro '); const m = /^((?:pro|pra|para|ao|a|o)\s+(?:(?:o|a)\s+)?.+?)\s+((?:pra|para|sobre|e\s+)\s*\p{L}+.*|(?:que|perguntando|pedindo|falando)\s+.+|ver\s.+|(?!celular|bar|lar|lugar|titular|auxiliar|escolar|militar|popular)\p{L}{2,}(?:ar|er|ir)(?:\s.*)?)$/iu.exec(s);
      const p = pessoa(m ? m[1] : s); poe({ tipo: 'ligar', pessoa: p?.nome || '', dele: p?.dele || '', titulo: p?.nome ? `Ligar ${p.pra}` : 'Ligar', nota: m ? maiuscula(m[2].replace(/^(?:pra|para|e)\s+/i, '')) : '' }, d);
    } else if (x.tipo === 'compra') {
      let s = x.corpo; const d = achaData(tudo, agora), dc = achaData(s, agora); if (dc) s = tira(s, dc.trechos).replace(/\s+(?:pro|pra|para|no|na|em|de|at[eé])\s*$/i, '');
      s = s.replace(/\s+que\s+(?:faz|[eé]|t[aá]|est[aá]|vai|tem|acabou)(?:\s.*)?$/i, ''); let nota = '', lugarFeira = '';
      if (x.feira) { const fm = /^(?:(?:o|a|as|umas|uma)\s+)?(feira|compras?|mercado|supermercado|rancho)(?:\s+d[aeo]\s+(?:m[eê]s|semana))?\s*[:,]?\s*(?:com\s+)?/i.exec(s); if (fm) { s = s.slice(fm[0].length); lugarFeira = /feira/i.test(fm[1]) ? 'feira' : 'mercado'; } }
      const ev = /\s+((?:pro|pra|para(?:\s+[oa])?)\s+(?:(?:meu|minha)\s+)?(\p{L}+))$/iu.exec(s); if (ev && N_AGENDA.has(limpo(ev[2]))) { nota = ev[1]; s = s.slice(0, ev.index); }
      const n = limpo(s), lm = new RegExp(`\\b(?:la\\s+)?(?:no|na|do|da)\\s+${LUGAR}(?:\\s+(?:do|da|de)\\s+[a-z]+)?\\b`).exec(n); let lugar = '';
      if (lm) { lugar = s.slice(lm.index, lm.index + lm[0].length).replace(/^(?:l[aá]\s+)?(?:no|na|do|da)\s+/i, ''); s = (s.slice(0, lm.index) + ' ' + s.slice(lm.index + lm[0].length)).replace(/\s+/g, ' ').trim(); }
      lugar = lugar || lugarFeira; const lista = lerCompras(s), so = lista.length === 1 && /^(?:nov[oa]s?|outr[oa]s?)$/i.test(lista[0].nome) && itens.at(-1)?.tipo === 'tarefa' && /^\p{L}+\s+(?:o|a|os|as)\s+(.+)$/iu.exec(itens.at(-1).titulo); if (so) lista[0].nome = maiuscula(so[1]); // "trocar a resistência e comprar uma nova"
      const acabou = !lista.length && itens.at(-1)?.tipo === 'tarefa' && /^(.+?)\s+(?:j[aá]\s+)?(?:acabou|acabaram|t[aá]\s+acabando|est[aá]\s+acabando)$/i.exec(itens.at(-1).titulo); if (acabou) { lista.push({ nome: acabou[1], qtd: '' }); x.i = itens.pop().i; }
      const antC = itens.at(-1); if (!lista.length && antC?.tipo === 'compra' && !antC.data && d) { Object.assign(antC, { data: d.data, hora: d.hora, periodo: d.periodo, f: x.f }); continue; } // "o remédio acabou, comprar amanhã"
      if (!lista.length && !x.corpo.trim()) continue;
      if (!lista.length) { poe({ tipo: 'tarefa', titulo: maiuscula((x.verbo + ' ' + x.corpo).trim()) }, d); continue; }
      const ult = itens.at(-1); if (ult?.tipo === 'tarefa' && ult.passagem && (!ult.data || !d || +ult.data === +d.data)) { itens.pop(); lugar = lugar || ult.passagem; x.i = ult.i; }
      const acao = /^peg|^traz/.test(x.vn) ? 'Pegar' : 'Comprar';
      poe({ tipo: 'compra', titulo: lista.length === 1 ? `${acao} ${minuscula(lista[0].nome)}` : `${acao} ${lista.length} coisas`, lista, lugar, nota }, d);
    } else if (x.tipo === 'conta') {
      let s = x.corpo; const d = achaData(tudo, agora), cortes = [], solto = /^(\d{2,5}(?:,\d{2})?)\s+(?=(?:pro|pra|para|ao|de|do|da)\b)/i.exec(s), v = achaValor(s) || (solto && { valor: lerNumero(solto[1]), i: 0, f: solto[0].length }), dc = achaData(s, agora); if (v) cortes.push([v.i, v.f]); if (dc) cortes.push(...dc.trechos);
      const atraso = /\b(venceu|atrasad[ao]|vencid[ao])\b/.test(limpo(s)), on = !d && /\b(ante)?ontem\b/.exec(limpo(s)); if (on) cortes.push([on.index, on.index + on[0].length]);
      s = tira(s, cortes.sort((a, b) => a[0] - b[0])).replace(/\s*\b(?:que\s+)?(?:vence|venceu|vencem|vencendo|est[aá]|t[aá])\b\s*(?:em|no|na|dia|hoje)?\s*/gi, ' ').replace(/\s+(?:de|do|da|no|na|em|até|ate|que|no valor)(?=\s*$)/gi, '').replace(/^(?:o|a|os|as|um|uma)\s+/i, '').replace(/^(?:de|do|da)\s+/i, '').replace(/\s+/g, ' ').trim();
      if (/^(pix|fazer|faz|faca|mandar|manda|mande|enviar|envia)$/.test(x.vn)) s = 'pix ' + s.replace(/^(?:um\s+|o\s+)?pix\s*/i, '').replace(/^de\s+/i, '');
      s = s.replace(/\s+(?:[ée]|eh|são|sao|foi|deu|fica|ficou|custa|dá)\s*$/i, ''); const alvo = maiuscula(s.trim()) || 'Conta'; const eConta = N_CONTA.has(limpo(alvo).split(' ')[0]) || /^Pix/.test(alvo);
      const varias = s.split(/\s*,\s*|\s+e\s+|\s+/).map(w => w.replace(/^(?:o|a|os|as)$/i, '')).filter(Boolean); if (varias.length > 1 && !v && varias.every(w => N_CONTA.has(limpo(w)) && !/^(conta|contas|boleto|boletos|fatura|das|mei)$/.test(limpo(w)))) { for (const w of varias) poe({ tipo: 'conta', titulo: maiuscula(w), valor: null, atraso }, d && { ...d }); continue; }
      poe({ tipo: 'conta', titulo: eConta || x.nominal ? alvo : `Pagar ${s.trim() || 'conta'}`, valor: v?.valor ?? null, atraso }, on ? { data: maisDias(agora, on[1] ? -2 : -1), hora: null, periodo: null } : d);
    } else if (x.tipo === 'agenda') {
      let s = x.corpo; const d = achaData(tudo, agora), dc = achaData(s, agora); if (dc) s = tira(s, dc.trechos);
      const lg = /\s+(?:no|na|em|l[aá]\s+n[oa])\s+(\p{L}.*)$/iu.exec(s); let local = '', onde = ''; if (lg && !/^(?:o|a)\s*$/i.test(lg[1])) { local = maiuscula(lg[1]); onde = lg[0].trim(); s = s.slice(0, lg.index); }
      s = s.replace(/^(?:o|a|os|as|um|uma|meu|minha|com|no|na)\s+(?=\S)/i, (m) => /^com/i.test(m) ? m : '').replace(/\s+(?:pra|para|de|em|no|na)$/i, '').trim();
      const alvo = /^com\s/i.test(s) ? 'Compromisso ' + s : maiuscula(s) || 'Compromisso';
      const de = { dentista: 1, medico: 1, medica: 1, barbeiro: 1, cabeleireiro: 1, oftalmo: 1, cardiologista: 1, ortopedista: 1, dermatologista: 1, psicologo: 1, veterinario: 1 };
      const falta = !d || !d.hora; const verbo = !x.nominal && V_AGENDA.has(x.vn);
      const h0 = limpo(alvo).split(' ')[0]; if (d?.hora && d.hora.h >= 6 && d.hora.h <= 11 && /^(jantar|festa|churrasco|futebol|show)$/.test(h0) && !d.periodo) d.hora.h += 12;
      poe({ tipo: 'agenda', titulo: verbo && falta && de[h0] ? `Marcar ${minuscula(alvo)}` : alvo, local, onde, incompleto: falta }, d);
    } else {
      const d = achaData(tudo, agora); let s = x.solto ? x.corpo : (noInfinitivo(x.verbo) + ' ' + x.corpo); const dc = achaData(s, agora); if (dc) s = tira(s, dc.trechos);
      if (x.solto && /^(?:oi+|ol[aá]|opa|al[oô]|e\s+a[ií]|bom\s+dia|boa\s+(?:tarde|noite)|tudo\s+bem|teste|testando|obrigad[oa]|valeu|ok)(?:[\s,!?.]+(?:tudo\s+bem|claude|a[ií]|som|1|2|3|um|dois|tr[eê]s))*[\s!?.]*$/i.test(s)) continue; if (!x.solto && !x.corpo.trim()) continue; // cumprimento ou verbo sozinho
      s = s.replace(/\s+que\s+(?:é|eh|vai\s+ser|será|tem|cai|vence)\s*$/i, '').replace(/^(?:e|ai|aí|entao|então|tambem|também)\s+/i, '').replace(/[.,;:\s]+$/, '').replace(/\s+(?:pras?|pros?|para|às|as|até|ate|a)$/i, '').trim(); if (!s) { if (d) s = 'Lembrete'; else continue; }
      const n = limpo(s), pas = new RegExp(`^(?:passar|passa|ir|dar uma passada)\\s+(?:no|na|ao|a|ate o|ate a)\\s+${LUGAR}$`).exec(n);
      if (/^(re|des)marcar$/.test(n) && itens.at(-1)?.pessoa) s += ' com ' + itens.at(-1).pessoa;
      poe({ tipo: 'tarefa', titulo: maiuscula(s), passagem: pas ? s.split(/\s+/).slice(2).join(' ') : '' }, d);
    }
  }
  let quem = null;
  for (let k = 0; k < itens.length; k++) {
    const it = itens[k], ant = itens[k - 1];
    if (it.tipo === 'mensagem' && /^(Ela|Ele|Eles|Elas)$/.test(it.pessoa) && quem) { const p = pessoa(quem), n = p?.vocativo; if (p) { it.pessoa = p.nome; it.dele = p.dele; it.titulo = 'Mensagem ' + p.pra; for (const t in it.textos) it.textos[t] = it.textos[t].replace(/\b(?:Ela|Ele|Elas|Eles)\b(?=[!.,])/, n || p.nome); } }
    const cita = it.pra || (it.pessoa && it.titulo.replace(/^(?:Mensagem|Ligar)\s+/, '')) || /\b((?:pro|pra|com o|com a)\s+\p{Lu}\p{L}+(?:\s+\p{Lu}\p{L}+)?)/u.exec(it.titulo || '')?.[1]; if (cita) quem = cita;
    if (it.tipo === 'compra' && ant?.tipo === 'compra' && (!it.lugar || !ant.lugar || it.lugar === ant.lugar) && !it.nota && !ant.nota && (!it.data || !ant.data || +it.data === +ant.data)) {
      ant.lista = [...ant.lista, ...it.lista.filter(x => !ant.lista.some(y => limpo(y.nome) === limpo(x.nome)))]; ant.f = it.f; ant.lugar = ant.lugar || it.lugar; if (!ant.data && it.data) Object.assign(ant, { data: it.data, hora: it.hora, periodo: it.periodo });
      ant.titulo = ant.lista.length === 1 ? `Comprar ${minuscula(ant.lista[0].nome)}` : `Comprar ${ant.lista.length} coisas`; itens.splice(k--, 1);
    }
  }
  return { texto: txt, itens };
}

/* ================= agenda ================= */
const z = n => String(n).padStart(2, '0');
const carimbo = d => `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}`;
export function quando(it) { const h = it.hora || (it.periodo ? { manha: { h: 9, m: 0 }, tarde: { h: 14, m: 0 }, noite: { h: 20, m: 0 }, madrugada: { h: 5, m: 0 } }[it.periodo] : null); const d = new Date(it.data); return { dia: d, ini: h ? new Date(d.getFullYear(), d.getMonth(), d.getDate(), h.h, h.m) : null }; }
export function linkAgenda(it) {
  const { dia, ini } = quando(it), fim = ini && new Date(+ini + 36e5), t = d => `${carimbo(d)}T${z(d.getHours())}${z(d.getMinutes())}00`;
  const p = new URLSearchParams({ action: 'TEMPLATE', text: it.titulo, dates: ini ? `${t(ini)}/${t(fim)}` : `${carimbo(dia)}/${carimbo(maisDias(dia, 1))}` });
  if (it.local) p.set('location', it.local); if (ini) p.set('ctz', Intl.DateTimeFormat().resolvedOptions().timeZone);
  return 'https://calendar.google.com/calendar/render?' + p;
}
export function arquivoIcs(it) {
  const { dia, ini } = quando(it), t = d => `${carimbo(d)}T${z(d.getHours())}${z(d.getMinutes())}00`, esc = s => String(s).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'), u = new Date();
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Fala que eu resolvo//PT', 'BEGIN:VEVENT', `UID:${+u}-${Math.random().toString(36).slice(2)}@fala-que-eu-resolvo`, `DTSTAMP:${u.toISOString().replace(/[-:]|\.\d+/g, '')}`,
    ini ? `DTSTART:${t(ini)}` : `DTSTART;VALUE=DATE:${carimbo(dia)}`, ini ? `DTEND:${t(new Date(+ini + 36e5))}` : `DTEND;VALUE=DATE:${carimbo(maisDias(dia, 1))}`, `SUMMARY:${esc(it.titulo)}`, it.local ? `LOCATION:${esc(it.local)}` : '',
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(it.titulo)}`, ini ? 'TRIGGER:-PT1H' : 'TRIGGER;RELATED=START:PT9H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
}
export const linkZap = (texto, tel) => `https://wa.me/${tel ? tel.replace(/\D/g, '').replace(/^(?!55)(\d{10,11})$/, '55$1') : ''}?text=${encodeURIComponent(texto)}`;
