// Monta os portfolios alternativos a partir de conteudo.mjs.
//
// Cada tema aqui e um DOCUMENTO proprio, nao uma folha de estilo nova
// sobre o mesmo HTML. O tema Claro (dist/index.html) nao passa por
// aqui: continua escrito a mao, como sempre foi.

import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { carregar } from "./conteudo.mjs";

const raiz = dirname(fileURLToPath(import.meta.url));
const dados = carregar();

const esc = (t) =>
  String(t).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );

/* ------------------------------------------------------------------
   TERMINAL — uma sessao de shell.
   Sem hero, sem cartao, sem secao que rola: o visitante digita (ou
   clica) comandos e o conteudo chega como saida. O HTML daqui e so o
   movel da janela; tudo o que se le vem da ilha de dados.
   ------------------------------------------------------------------ */
function terminal(d) {
  const { pessoa } = d;
  // a ilha de dados: o shell le daqui, ninguem precisa de requisicao
  const ilha = JSON.stringify(d).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="pt-BR" data-portfolio="terminal">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(pessoa.nome)} — sessão</title>
    <meta
      name="description"
      content="Portfólio de ${esc(pessoa.nome)} em forma de terminal: projetos, certificados e trajetória respondem a comandos."
    />
    <meta name="color-scheme" content="dark" />
    <meta name="theme-color" content="#060b0a" />
    <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml" />
    <link rel="canonical" href="https://gustavofidelis.vercel.app/terminal/" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap"
    />
    <link rel="stylesheet" href="terminal.css" />
  </head>
  <body>
    <main class="janela">
      <header class="barra">
        <strong>${esc(pessoa.usuario)}@${esc(pessoa.maquina)}</strong>
        <span class="esconde-no-celular">${esc(pessoa.local)}</span>
        <span id="relogio" aria-label="Hora em São Paulo"></span>
        <span class="barra-vazio"></span>
        <a href="../" class="esconde-no-celular">sair para o site principal ↗</a>
      </header>

      <div class="corpo">
        <nav class="trilho" id="trilho" aria-label="Comandos disponíveis">
          <h2>comandos</h2>
        </nav>

        <div
          class="historico"
          id="historico"
          role="log"
          aria-live="polite"
          aria-label="Saída da sessão"
          tabindex="0"
        >
          <noscript>
            <div class="bloco">
              <div class="saida">
                <p class="erro">
                  Esta versão do portfólio é uma sessão interativa e precisa de
                  JavaScript.
                </p>
                <p>
                  <a href="../">Abrir a versão principal do portfólio</a>, que
                  traz o mesmo conteúdo em página.
                </p>
              </div>
            </div>
          </noscript>
        </div>
      </div>

      <form class="entrada" id="entrada" autocomplete="off">
        <label for="campo">${esc(pessoa.usuario)}@${esc(pessoa.maquina)}:~$</label>
        <input
          id="campo"
          name="campo"
          type="text"
          spellcheck="false"
          autocapitalize="off"
          autocorrect="off"
          placeholder="digite ajuda ↵"
          aria-label="Linha de comando"
        />
        <span class="dica">Tab completa · ↑ repete</span>
      </form>
    </main>

    <script type="application/json" id="dados">${ilha}</script>
    <script src="terminal.js" defer></script>
    <script>
      /* o formulario existe so para o Enter no celular; o shell cuida do resto */
      document
        .getElementById("entrada")
        .addEventListener("submit", (e) => e.preventDefault());
    </script>
  </body>
</html>
`;
}

const temas = [{ pasta: "terminal", montar: terminal }];

for (const { pasta, montar } of temas) {
  const destino = join(raiz, "dist", pasta);
  mkdirSync(destino, { recursive: true });
  writeFileSync(join(destino, "index.html"), montar(dados), "utf8");
  console.log(`tema ${pasta}: dist/${pasta}/index.html`);
}
