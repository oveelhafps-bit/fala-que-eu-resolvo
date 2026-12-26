# Licenças do que este site usa

| Peça | Autor | Licença |
| --- | --- | --- |
| [Motion](https://motion.dev) 12 | Motion Division | MIT |
| [three.js](https://threejs.org) r188 | three.js authors | MIT |
| [ONNX Runtime Web](https://onnxruntime.ai) 1.31.1 | Microsoft | MIT |
| [FastConformer PT](https://huggingface.co/nvidia/stt_pt_fastconformer_hybrid_large_pc), que transforma voz em texto, exportado pelo [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) | NVIDIA | **CC BY-NC 4.0: só uso sem fins lucrativos** |
| [FrequencyWords](https://github.com/hermitdave/FrequencyWords) e [top-open-subtitles-sentences](https://github.com/orgtre/top-open-subtitles-sentences), base da lista de palavras comuns | hermitdave, orgtre, a partir do OpenSubtitles | CC BY-SA 4.0 e termos do OpenSubtitles |
| [Archivo](https://github.com/Omnibus-Type/Archivo) | Omnibus-Type | SIL Open Font License 1.1 |

Os arquivos em `vendor/` são cópias reduzidas, com os avisos originais no fim de cada um. A lista de bancos em `js/bancos.js` vem do Banco Central, pela [BrasilAPI](https://brasilapi.com.br).

O modelo de voz foi alterado aqui: pesos arredondados, tabela de posições cortada para 40 segundos e arquivo dividido em partes. `modelo/ouvido-frases-a.json` é derivado das listas acima e segue a CC BY-SA 4.0. Para usar este site com fins lucrativos, é preciso trocar o modelo de voz ou licenciar com a NVIDIA.
