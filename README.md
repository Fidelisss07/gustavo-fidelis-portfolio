# Gustavo Fidelis — Portfólio

Portfólio autoral, estático e responsivo, com identidade em preto e branco, tipografia de partículas em relevo e efeitos ligados à rolagem. Interface em HTML, CSS e JavaScript nativo; a assistente Laís usa o SDK oficial ElevenLabs carregado sob demanda.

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
- `dist/graphite.js` e `dist/graphite.css`: abertura monocromática, tipografia de partículas e layout.
- `dist/vendor/gsap.min.js`: GSAP 3.13.0, usado para suavizar o movimento da luz ([licença](https://gsap.com/standard-license/)).
- `dist/content.js`: projetos, decisões técnicas, situação de cada entrega e links de validação dos certificados.
- `dist/assets`: foto, marcas, certificados e currículo originais.
- `render-content.mjs`: gera a apresentação estática de projetos e certificados; execute `npm run build` após editar seus dados.
- `source-assets/SOURCES.md`: procedência das imagens dos projetos.
- `verify.mjs`: verifica conteúdo, âncoras e arquivos locais.

As informações foram extraídas do repositório público `Fidelisss07/Portifolio` em 26/09/2026. A situação dos projetos é declarada conforme essa fonte, sem reclassificar prévias como entregas comerciais. O repositório original não foi alterado.

`import-content.mjs` é um utilitário de migração que usa a cópia original em `../Portifolio`. Ele não é necessário para executar ou publicar este projeto.

## Interações e acessibilidade

Os seis projetos têm prévias independentes com controles +/−, estado anunciado e conteúdo recolhido fora da navegação por teclado. Os dois destaques começam abertos. Visitar o site e ler o estudo de caso são ações separadas. Sem JavaScript, todas as prévias permanecem disponíveis.

A direção visual é monocromática. O nome continua acessível em HTML; o canvas acrescenta grãos em relevo que acompanham o gesto e se reorganizam nas letras.

A frase da abordagem é revelada linha por linha pela rolagem. O sistema orbital possui partículas em trajetórias elípticas, reflexo no núcleo e resposta ao ponteiro; para fora da tela, em aba oculta ou com movimento reduzido/pausado. Os estilos destas interações ficam em `dist/interactions.css`.

Modais nativos com fechamento por Escape, contenção de foco e devolução de foco ao acionador. Navegação por âncoras, link para pular conteúdo, controles com rótulos e respeito a `prefers-reduced-motion`. Imagens têm dimensões reservadas e carregamento adiado quando fora da abertura.

A abertura limita a densidade de pixels a 1,6 e para de atualizar quando o movimento se acalma, quando sai da tela ou quando a aba é ocultada. Há fallback tipográfico, controle de pausa e respeito à preferência por movimento reduzido.

As capas de DebugArena e AMXWatch usam imagens dos próprios projetos. A imagem da AMXWatch é entregue em WebP otimizado. A foto pessoal foi preservada e recebe tratamento monocromático apenas por CSS.

O checkout é uma simulação local: quantidade limitada a 1–10, desconto PIX de 5% e valores calculados em centavos. Não recebe dados bancários nem processa pagamentos.

O formulário preserva o endpoint Formspree do site original. Possui validação, limite de espera, retorno de sucesso e alternativa de contato por e-mail. Nenhuma mensagem real foi enviada durante a verificação.

## Verificar

A preparação da Laís está documentada em `lais/SETUP.md`. O agente permanece desativado até conectar a conta, a voz e a base aprovada. Execute `npm test` para os testes locais; nenhuma chamada paga é feita pelos testes.

```sh
npm run check
```

Fontes: Manrope e IBM Plex Mono, servidas pelo Google Fonts, com alternativas do sistema. A publicação em Sites permanece privada; a configuração está em `.openai/hosting.json`.
