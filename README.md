# Gustavo Fidelis — Portfólio

Portfólio de desenvolvimento full stack em preto e branco. O Registro de entregas apresenta três projetos principais com uma prova visual, links e estudos de caso. O arquivo preserva outros cinco projetos, formação, experiência e onze certificados. A Laís continua disponível no contato, com entrada voluntária.

## Rodar e verificar

Requer Node.js 20 ou superior.

```sh
npm ci
npm run build
npm run dev
```

O site roda em http://127.0.0.1:4173. Execute `npm run check` e `npm test` para verificar conteúdo, acessibilidade dos controles e comportamento do exemplo ilustrativo de DebugArena. O teste não aciona ElevenLabs ou envia mensagens.

- `dist/index.html`, `dist/portfolio.css` e `dist/portfolio.js` compõem a página estática e suas interações.
- `dist/content.js` guarda os seis estudos de caso e os certificados originais. `render-content.mjs` monta o arquivo HTML de projetos e os certificados. Os três casos em destaque são mantidos diretamente no HTML.
- As provas visuais usam HTML, CSS e SVG nativos. O exemplo de DebugArena é ilustrativo e calcula um caso de teste local, sem acessar a plataforma. A página respeita a preferência por movimento reduzido.
- `src/lais.js` é a fonte do assistente. Consulte `lais/SETUP.md` e mantenha as credenciais no ambiente do servidor.
