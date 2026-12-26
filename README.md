# Fala que eu resolvo

Fale tudo de uma vez, embolado mesmo. O recado sai escrito, a compra vai pra lista e a conta ganha data.

**Abrir:** https://oveelhafps-bit.github.io/fala-que-eu-resolvo/

## O que faz

- Ouve em português e separa a frase em recado, ligação, compra, conta, compromisso e tarefa.
- Escreve o recado em três jeitos (normal, direto e formal) e abre o WhatsApp com o texto pronto.
- Guarda tudo num caderno, com lista de compras, e põe na agenda do celular.
- Lê o código do boleto e avisa se o valor não bate com o que foi falado.
- Instala como aplicativo e funciona sem internet.

Tudo roda no aparelho. Não há servidor, cadastro nem anúncio. A voz vira texto pelo serviço do próprio celular.

## Por dentro

Site estático, sem etapa de montagem: é só publicar a pasta.

| Arquivo | O que é |
| --- | --- |
| `js/motor.js` | Entende a frase e devolve os itens prontos |
| `js/ouvido.js` | Microfone e reconhecimento de voz |
| `js/caderno.js` | Cartões, caderno e lista de compras |
| `js/microfone.js` | O microfone em 3D |
| `js/secoes.js` | As animações da página |

Testes do motor: `npm run teste`.

Feito por oveelhagod. Licenças do que foi usado em [LICENCAS.md](LICENCAS.md).
