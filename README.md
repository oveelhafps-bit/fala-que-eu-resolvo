# Fala que eu resolvo

Fale tudo de uma vez, embolado mesmo. O recado sai escrito, a compra vai pra lista e a conta ganha data.

**Abrir:** https://oveelhafps-bit.github.io/fala-que-eu-resolvo/

## O que faz

- Ouve em português e separa a frase em recado, ligação, compra, conta, compromisso e tarefa.
- Escreve o recado em três jeitos (normal, direto e formal) e abre o WhatsApp com o texto pronto.
- Guarda tudo num caderno, com lista de compras, e põe na agenda do celular.
- Lê o código do boleto e avisa se o valor não bate com o que foi falado.
- Instala como aplicativo e funciona sem internet.

Tudo roda no aparelho. Não há servidor, cadastro nem anúncio. A voz vira texto pelo serviço do próprio celular ou, onde ele não funciona (iOS 27, Firefox), por uma rede que roda dentro da página.

## Por dentro

Site estático, sem etapa de montagem: é só publicar a pasta.

| Arquivo | O que é |
| --- | --- |
| `js/motor.js` | Entende a frase e devolve os itens prontos |
| `js/ouvido.js` | Escolhe quem ouve: o navegador ou o ouvido próprio |
| `js/ouvido-proprio.js`, `js/ouvido-trabalho.js`, `js/ouvido-letras.js` | O ouvido próprio: grava, roda a rede fora da tela e monta a frase |
| `modelo/` | A rede que transforma voz em texto (61 MB, baixada uma vez só) |
| `js/caderno.js` | Cartões, caderno e lista de compras |
| `js/microfone.js` | O microfone em 3D |
| `js/secoes.js` | As animações da página |

Testes do motor: `npm run teste`.

Feito por oveelhagod. Licenças do que foi usado em [LICENCAS.md](LICENCAS.md).
