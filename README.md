# Gustavo Fidelis — Portfólio

Portfólio autoral, estático e responsivo, com escultura 3D procedural em WebGL, coreografia de entrada e efeitos ligados à rolagem. Interface em HTML, CSS e JavaScript nativo; a assistente Laís usa o SDK oficial ElevenLabs carregado sob demanda.

## Executar

Requer Node.js 20 ou superior.

```sh
npm run dev
```

Abra http://127.0.0.1:4173. A pasta `dist` contém a versão pré-compilada e pode ser servida por qualquer hospedagem estática. Para recompilar mudanças no código da Laís, execute `npm ci` e `npm run build`.

## Conteúdo e estrutura

- `dist/index.html`: página e conteúdo principal; os seis projetos e onze certificados já constam no HTML.
- `dist/style.css`: identidade visual, layouts responsivos e preferências de movimento reduzido.
- `dist/app.js`: estudos de caso, certificados, navegação, checkout demonstrativo e envio do formulário.
- `dist/sculpture.js`: malha de nó toroidal, shaders de reflexo de estúdio e ciclo de renderização WebGL.
- `dist/goat.css`: tema Pixel — tokens das sete variacoes de cor, vidro escuro e tipografia condensada. Todas as regras ficam sob `html[data-skin]`, entao o arquivo nao altera nada com o tema Claro ativo.
- `dist/goat.js`: troca de tema, campo de LEDs em canvas 2D e o cristal em WebGL do tema Pixel.
- `dist/looks.css` — Terminal, Blueprint, Brutalista e Fluido
- `dist/looks.js` — as animações próprias do Terminal e do Blueprint
- `dist/content.js`: projetos, decisões técnicas, situação de cada entrega e links de validação dos certificados.
- `dist/assets`: foto, marcas, certificados e currículo originais.
- `render-content.mjs`: gera a apresentação estática de projetos e certificados; execute `npm run build` após editar seus dados.
- `source-assets/SOURCES.md`: procedência das imagens dos projetos.
- `verify.mjs`: verifica conteúdo, âncoras e arquivos locais.

As informações foram extraídas do repositório público `Fidelisss07/Portifolio` em 26/09/2026. A situação dos projetos é declarada conforme essa fonte, sem reclassificar prévias como entregas comerciais. O repositório original não foi alterado.

`import-content.mjs` é um utilitário de migração que usa a cópia original em `../Portifolio`. Ele não é necessário para executar ou publicar este projeto.

## Seis temas principais

O cabeçalho tem dois controles. O botão **Temas** troca o portfólio inteiro; as bolinhas ao lado trocam a cor dentro do tema escolhido. Cada tema tem fundo, tipografia, superfície e **movimento próprios** — nenhum repete a técnica de animação do outro.

| Tema | Fundo | Objeto do início | Movimento característico |
| --- | --- | --- | --- |
| **Claro** | gradiente estático | nó toroidal em WebGL | reflexo de estúdio seguindo o ponteiro |
| **Pixel** | grade de LEDs em canvas 2D | cristal translúcido somado | LEDs acendendo e apagando, paralaxe em camadas |
| **Terminal** | varredura de CRT e linhas de fósforo | cristal em arame | texto que se decodifica ao entrar na tela, cursor piscando |
| **Blueprint** | grade de desenho técnico | arame fino | o objeto se desenha aresta por aresta, a grade desliza com o ponteiro |
| **Brutalista** | papel, preto duro | silhueta chapada | tudo em `steps()`: a rotação trava, nada suaviza |
| **Fluido** | manchas desfocadas girando | bolha que respira | deformação contínua dos vértices, sem grade e sem pisca |

O **Claro** é o tema original e continua intocado: ele é o que o visitante vê na primeira visita. Os cinco restantes compartilham as sete cores — Gelo, Roxo, Rosa, Ciano, Verde, Vermelho e Amarelo — e cada um abre na cor que melhor o apresenta (Terminal em verde, Blueprint em ciano, Brutalista em amarelo, Fluido em roxo). As bolinhas são navegáveis pelas setas do teclado; a cor que o visitante escolher passa a valer em todos os temas.

Dois atributos na raiz resolvem tudo: `data-look` (tema) e `data-skin` (cor). Sem eles, o site é exatamente o que sempre foi — `tests/tema-pixel.test.mjs` falha se alguma regra nova escapar desse escopo.

O fundo em canvas lê as cores das variáveis CSS do tema, então trocar de cor muda o fundo sem recarregar. Ele é limitado a 30 quadros por segundo, para com a aba oculta ou com o movimento pausado, e desenha um único quadro parado quando o dispositivo pede menos movimento. A escolha fica no `localStorage` e é aplicada antes da primeira pintura, para não piscar o tema errado.

## Interações e acessibilidade

Os seis projetos têm prévias independentes com controles +/−, estado anunciado e conteúdo recolhido fora da navegação por teclado. Os dois destaques começam abertos. Visitar o site e ler o estudo de caso são ações separadas. Sem JavaScript, todas as prévias permanecem disponíveis.

O seletor “Tema” no cabeçalho oferece oito paletas. Azul mantém a escultura original; cada outra cor usa uma forma procedural própria, com transição de malha e preferência salva no navegador.

A frase da abordagem é revelada linha por linha pela rolagem. O sistema orbital possui partículas em trajetórias elípticas, reflexo no núcleo e resposta ao ponteiro; para fora da tela, em aba oculta ou com movimento reduzido/pausado. Os estilos destas interações ficam em `dist/interactions.css`.

Modais nativos com fechamento por Escape, contenção de foco e devolução de foco ao acionador. Navegação por âncoras, link para pular conteúdo, controles com rótulos e respeito a `prefers-reduced-motion`. Imagens têm dimensões reservadas e carregamento adiado quando fora da abertura.

O objeto 3D responde ao ponteiro e à rolagem. A renderização é limitada a aproximadamente 30 quadros por segundo e a densidade de pixels a 1,5; para quando o objeto sai da tela, a aba fica oculta ou o movimento é pausado. Há fallback tipográfico quando WebGL não está disponível. O botão na abertura permite pausar os efeitos, e a preferência de movimento reduzido do dispositivo é respeitada automaticamente.

As capas de DebugArena e AMXWatch usam imagens dos próprios projetos. A imagem da AMXWatch é entregue em WebP otimizado. A foto pessoal foi preservada e recebe tratamento monocromático apenas por CSS.

O checkout é uma simulação local: quantidade limitada a 1–10, desconto PIX de 5% e valores calculados em centavos. Não recebe dados bancários nem processa pagamentos.

O formulário preserva o endpoint Formspree do site original. Possui validação, limite de espera, retorno de sucesso e alternativa de contato por e-mail. Nenhuma mensagem real foi enviada durante a verificação.

## Verificar

A preparação da Laís está documentada em `lais/SETUP.md`. O agente permanece desativado até conectar a conta, a voz e a base aprovada. Execute `npm test` para os testes locais; nenhuma chamada paga é feita pelos testes.

```sh
npm run check
```

Fontes: Manrope e IBM Plex Mono, servidas pelo Google Fonts, com alternativas do sistema. A publicação em Sites permanece privada; a configuração está em `.openai/hosting.json`.
