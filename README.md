# Gustavo Fidelis — Portfólio

Portfólio de desenvolvimento full stack em preto e branco. A abertura funciona como uma vitrine de três projetos; abaixo, o catálogo reúne oito projetos com links e estudos de caso, formação, experiência e onze certificados. A Laís continua disponível no contato, com entrada voluntária.

## Rodar e verificar

Requer Node.js 20 ou superior.

```sh
npm ci
npm run build
npm run dev
```

O site roda em http://127.0.0.1:4173. Execute `npm run check` e `npm test` para verificar conteúdo, acessibilidade dos controles e comportamento da vitrine. O teste não aciona ElevenLabs ou envia mensagens.

- `dist/index.html`, `dist/portfolio.css` e `dist/portfolio.js` compõem a página estática e suas interações.
- `dist/content.js` guarda os seis estudos de caso e os certificados originais. `render-content.mjs` monta o catálogo HTML e inclui INCLUB e Goat Filter.
- A vitrine usa GSAP 3.13.0 local ([licença](https://gsap.com/standard-license/)); os controles e links continuam úteis sem animação. A página respeita movimento reduzido.
- `src/lais.js` é a fonte do assistente. Consulte `lais/SETUP.md` e mantenha as credenciais no ambiente do servidor.
