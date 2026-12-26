// node testes/fala.mjs
import { entende, reais, achaData, horaTxt } from '../js/motor.js';
const AGORA = new Date(2026, 11, 26, 9, 30); // sábado
const d = x => x.data ? `${String(x.data.getDate()).padStart(2, '0')}/${String(x.data.getMonth() + 1).padStart(2, '0')}` + (x.hora ? ' ' + horaTxt(x.hora) : x.periodo ? ' ' + x.periodo : '') : '';
export const resumo = x => [x.tipo, x.tipo === 'mensagem' ? x.pessoa + ' > ' + x.textos.normal : x.titulo, x.valor != null ? reais(x.valor) : '', x.lista ? x.lista.map(i => (i.qtd ? i.qtd + ' ' : '') + i.nome).join('+') : '', x.lugar ? '@' + x.lugar : '', x.local ? '@' + x.local : '', x.nota ? '(' + x.nota + ')' : '', d(x)].filter(Boolean).join(' | ');
const casos = [
  ['avisar o Carlos que vou atrasar, comprar ração, boleto vence sexta', ['mensagem | Carlos > Oi, Carlos! Passando pra avisar que vou atrasar.', 'compra | Comprar ração | Ração', 'conta | Boleto | 01/01']],
  ['avisar o carlos que vou atrasar comprar ração e pagar o boleto sexta', ['mensagem | Carlos > Oi, Carlos! Passando pra avisar que vou atrasar.', 'compra | Comprar ração | Ração', 'conta | Boleto | 01/01']],
  ['preciso avisar a Ana que a reunião mudou pra terça e marcar dentista quarta às 3 da tarde', ['mensagem | Ana > Oi, Ana! Passando pra avisar que a reunião mudou pra terça.', 'agenda | Dentista | 30/12 15h']],
  ['comprar arroz feijão café e dois litros de leite', ['compra | Comprar 4 coisas | Arroz+Feijão+Café+2 litros Leite']],
  ['pedir pro João mandar o orçamento', ['mensagem | João > Oi, João! Tudo bem? Você consegue mandar o orçamento?']],
  ['pedir o comprovante pra Ana', ['mensagem | Ana > Oi, Ana! Tudo bem? Você consegue me mandar o comprovante?']],
  ['perguntar pra Ana se ela vem amanhã', ['mensagem | Ana > Oi, Ana! Tudo bem? Você vem amanhã?']],
  ['perguntar pro mecânico quanto ficou o conserto', ['mensagem | Mecânico > Oi! Tudo bem? Quanto ficou o conserto?']],
  ['cobrar o Marcos os 200 reais', ['mensagem | Marcos > Oi, Marcos! Tudo bem? Passando pra lembrar dos R$ 200 que ficaram pendentes. Consegue acertar hoje?']],
  ['cobrar 150 reais do Pedro', ['mensagem | Pedro > Oi, Pedro! Tudo bem? Passando pra lembrar dos R$ 150 que ficaram pendentes. Consegue acertar hoje?']],
  ['ligar pro banco amanhã às 10', ['ligar | Ligar pro banco | 27/12 10h']],
  ['amanhã preciso ligar pra minha mãe', ['ligar | Ligar pra minha mãe | 27/12']],
  ['pagar a internet de 120 reais dia 5', ['conta | Internet | R$ 120 | 05/01']],
  ['pagar o aluguel de mil e duzentos reais até dia 10', ['conta | Aluguel | R$ 1.200 | 10/01']],
  ['reunião com o Paulo amanhã às 10 na Paulista', ['agenda | Reunião com o Paulo | @Paulista | 27/12 10h']],
  ['tenho dentista terça às 3 da tarde e tenho que buscar as crianças na escola', ['agenda | Dentista | 29/12 15h', 'tarefa | Buscar as crianças na escola']],
  ['não esquecer de pagar a luz hoje', ['conta | Luz | 26/12']],
  ['me lembra de trocar o óleo do carro semana que vem', ['tarefa | Trocar o óleo do carro | 28/12']],
  ['passar na padaria e comprar pão e manteiga', ['compra | Comprar 2 coisas | Pão+Manteiga | @padaria']],
  ['acabou o café e o papel higiênico', ['compra | Comprar 2 coisas | Café+Papel higiênico']],
  ['avisar minha mãe que chego às 8 da noite', ['mensagem | Mãe > Oi, mãe! Passando pra avisar que chego às 8 da noite.']],
  ['falar pro Zé que ele precisa trazer a chave dele', ['mensagem | Zé > Oi, Zé! Você precisa trazer a sua chave.']],
  ['mandar mensagem pra Bia perguntando se ela pegou o documento', ['mensagem | Bia > Oi, Bia! Tudo bem? Você pegou o documento?']],
  ['mandar o endereço pro Pedro', ['mensagem | Pedro > Oi, Pedro! Segue o endereço:']],
  ['convidar o Rafa pro churrasco sábado', ['mensagem | Rafa > Oi, Rafa! Tudo bem? Bora pro churrasco sábado?']],
  ['avisar a Ana e o Pedro que o almoço é domingo', ['mensagem | Ana > Oi, Ana! Passando pra avisar que o almoço é domingo.', 'mensagem | Pedro > Oi, Pedro! Passando pra avisar que o almoço é domingo.']],
  ['agradecer a Paula pelo almoço', ['mensagem | Paula > Oi, Paula! Passando pra agradecer pelo almoço.']],
  ['comprar 2 quilos de carne, carvão e uma caixa de cerveja pro sábado', ['compra | Comprar 3 coisas | 2 quilos Carne+Carvão+1 caixa Cerveja | 02/01']],
  ['lavar o carro', ['tarefa | Lavar o carro']],
  ['consulta com o doutor Marcos quinta 14h30', ['agenda | Consulta com o doutor Marcos | 31/12 14h30']],
  ['marcar dentista', ['agenda | Marcar dentista']],
  ['fatura do cartão vence dia 10 R$ 1.245,90', ['conta | Fatura do cartão | R$ 1.245,90 | 10/01']],
  ['responder o cliente que o site fica pronto segunda', ['mensagem | Cliente > Oi! O site fica pronto segunda.']],
  ['avisar o pessoal da obra que amanhã começa às 7', ['mensagem | Pessoal da obra > Oi, pessoal! Passando pra avisar que amanhã começa às 7.']],
  ['daqui a 40 minutos tirar a roupa da máquina', ['tarefa | Tirar a roupa da máquina | 26/12 10h10']],
  ['enviar a nota fiscal pro contador e renovar o seguro do carro dia 15 de janeiro', ['mensagem | Contador > Oi! Segue a nota fiscal:', 'tarefa | Renovar o seguro do carro | 15/01']],
  ['desmarcar com o dentista e remarcar a reunião com a Júlia', ['mensagem | Dentista > Oi! Tudo bem? Vou precisar desmarcar o nosso compromisso. Desculpa o transtorno!', 'mensagem | Júlia > Oi, Júlia! Tudo bem? Vou precisar remarcar a reunião. Desculpa o transtorno!']],
  ['pegar o remédio na farmácia', ['compra | Pegar remédio | Remédio | @farmácia']],
  ['Ligar pro João da oficina pra saber do carro', ['ligar | Ligar pro João da oficina | (Saber do carro)']],
  ['compra pão paga a luz liga pro João', ['compra | Comprar pão | Pão', 'conta | Luz', 'ligar | Ligar pro João']],
  ['então eu preciso comprar leite e ovo aí depois tenho que pagar o condomínio e falar com a Marina que o relatório tá pronto', ['compra | Comprar 2 coisas | Leite+Ovo', 'conta | Condomínio', 'mensagem | Marina > Oi, Marina! O relatório tá pronto.']],
  ['pagar 350 reais pro pedreiro na sexta', ['conta | Pagar pro pedreiro | R$ 350 | 01/01']],
  ['avisar o Léo que não vou no futebol hoje', ['mensagem | Léo > Oi, Léo! Passando pra avisar que não vou no futebol hoje.']],
  ['fala pra Júlia que eu já tô chegando e pega pão na padaria', ['mensagem | Júlia > Oi, Júlia! Eu já tô chegando.', 'compra | Pegar pão | Pão | @padaria']],
  ['amanhã às 8 levar as crianças na escola às 10 reunião com cliente e às 15 dentista', ['tarefa | Levar as crianças na escola | 27/12 8h', 'agenda | Reunião com cliente | 27/12 10h', 'agenda | Dentista | 27/12 15h']],
  ['pedir pra Ana me mandar o contato do pedreiro', ['mensagem | Ana > Oi, Ana! Tudo bem? Você consegue me mandar o contato do pedreiro?']],
  ['dar parabéns pro Pedro', ['mensagem | Pedro > Oi, Pedro! Parabéns! Muita saúde e tudo de bom pra você.']],
  ['desejar feliz aniversário pra Carla', ['mensagem | Carla > Oi, Carla! Feliz aniversário!']],
  ['avisar que a loja fecha mais cedo hoje', ['mensagem |  > Oi! Passando pra avisar que a loja fecha mais cedo hoje.']],
  ['comprar 3 metros de cabo duas tomadas e fita isolante', ['compra | Comprar 3 coisas | 3 metros Cabo+2 Tomadas+Fita isolante']],
  ['fazer um pix de 80 reais pro Lucas', ['conta | Pix pro Lucas | R$ 80']],
  ['pix de 50 reais pro Lucas amanhã', ['conta | Pix pro Lucas | R$ 50 | 27/12']],
  ['ligar pra operadora cancelar o plano', ['ligar | Ligar pra operadora | (Cancelar o plano)']],
  ['chamar o eletricista pra ver a tomada da cozinha', ['mensagem | Eletricista > Oi! Tudo bem? Você consegue vir ver a tomada da cozinha?']],
  ['preciso de leite pão e ovo', ['compra | Comprar 3 coisas | Leite+Pão+Ovo']],
  ['passar no mercado comprar cerveja e carvão pro churrasco de domingo', ['compra | Comprar 2 coisas | Cerveja+Carvão | @mercado | (pro churrasco) | 27/12']],
  ['avisa o grupo que o futebol é às 8 da noite na quadra do Zé', ['mensagem | Grupo > Oi, pessoal! Passando pra avisar que o futebol é às 8 da noite na quadra do Zé.']],
  ['ligar pro seu Antônio e falar que o material chegou', ['ligar | Ligar pro seu Antônio | (O material chegou)']],
  ['Avisar o Marcelo que não consigo ir hoje, remarcar pra segunda', ['mensagem | Marcelo > Oi, Marcelo! Passando pra avisar que não consigo ir hoje.', 'tarefa | Remarcar com Marcelo | 28/12']],
  ['mandar um zap pra Bruna: cheguei bem, amanhã te ligo', ['mensagem | Bruna > Oi, Bruna! Cheguei bem, amanhã te ligo.']],
  ['não esquece de tomar o remédio às 9 da noite', ['tarefa | Tomar o remédio | 26/12 21h']],
  ['', []],
];
let ok = 0; const ver = process.argv.includes('-v');
for (const [t, e] of casos) {
  const r = entende(t, AGORA).itens.map(resumo), c = JSON.stringify(r) === JSON.stringify(e); ok += c;
  if (!c || ver) console.log(c ? 'ok  ' : 'FALHA', JSON.stringify(t), '\n   veio:', r.join('\n         '), c ? '' : '\n   era:  ' + e.join('\n         '));
}
console.log(`${ok}/${casos.length} frases`);
if (ok < casos.length) process.exitCode = 1;

// Frases ditas de um fôlego só, conferidas uma a uma
import fs from 'node:fs';
const FR = JSON.parse(fs.readFileSync(new URL('./frases.json', import.meta.url))), ag2 = new Date(2026, 11, 26, 14, 0); let bom = 0;
for (const f in FR) {
  const v = entende(f, ag2).itens.map(i => [i.tipo, i.titulo, i.data ? i.data.toLocaleDateString('pt-BR').slice(0, 5) + (i.hora ? ' ' + horaTxt(i.hora) : '') + (!i.hora && i.periodo ? ' ' + i.periodo : '') : '', i.valor || '', i.onde || '', i.nota || '', i.lista ? i.lista.map(x => (x.qtd + ' ' + x.nome).trim()).join('+') : '', i.lugar || '', i.textos?.normal || ''].filter(Boolean).join(' | '));
  if (JSON.stringify(v) === JSON.stringify(FR[f])) bom++; else { console.log('MUDOU', f, '\n  veio', v, '\n  era ', FR[f]); process.exitCode = 1; }
}
console.log(`${bom}/${Object.keys(FR).length} frases de um fôlego só`);
