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

/* ------------------------------------------------------------------
   GAMER — um HUD de jogo.
   Outro registro: tela de personagem, um painel por vez, trocado no
   menu lateral. Missoes, conquistas, equipamento, protocolo, co-op.
   Nenhum numero inventado: sete missoes porque sao sete projetos.
   ------------------------------------------------------------------ */
function gamer(d) {
  const { pessoa } = d;
  const ilha = JSON.stringify(d).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="pt-BR" data-portfolio="gamer">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(pessoa.nome)} — HUD</title>
    <meta
      name="description"
      content="Portfólio de ${esc(pessoa.nome)} em interface de jogo: projetos como missões, certificados como conquistas, stack como equipamento."
    />
    <meta name="color-scheme" content="dark" />
    <meta name="theme-color" content="#0a0613" />
    <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml" />
    <link rel="canonical" href="https://gustavofidelis.vercel.app/gamer/" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=Saira:wght@400;500;600&display=swap"
    />
    <link rel="stylesheet" href="gamer.css" />
  </head>
  <body>
    <div class="varredura" aria-hidden="true"></div>

    <div class="hud">
      <header class="status">
        <p class="marca">${esc(pessoa.nome.split(" ")[0])}<b>${esc(
          pessoa.nome.split(" ").slice(1).join(" "),
        )}</b></p>
        <dl class="dado esconde">
          <dt>classe</dt>
          <dd>${esc(pessoa.papel)}</dd>
        </dl>
        <dl class="dado esconde">
          <dt>base</dt>
          <dd>${esc(pessoa.formacao)}</dd>
        </dl>
        <dl class="dado">
          <dt>${esc(pessoa.local)}</dt>
          <dd id="relogio"></dd>
        </dl>
        <span class="vazio"></span>
        <a class="sair" href="../">sair ↗</a>
      </header>

      <nav class="menu" id="menu" aria-label="Painéis">
        <h2>painéis</h2>
      </nav>

      <main
        class="painel"
        id="painel"
        tabindex="-1"
        aria-live="polite"
        aria-label="Painel ativo"
      >
        <noscript>
          <h1 class="titulo">HUD indisponível</h1>
          <p class="resumo">
            Esta versão do portfólio é uma interface interativa e precisa de
            JavaScript.
            <a href="../">Abrir a versão principal do portfólio</a>, que traz o
            mesmo conteúdo em página.
          </p>
        </noscript>
      </main>
    </div>

    <script type="application/json" id="dados">${ilha}</script>
    <script src="gamer.js" defer></script>
  </body>
</html>
`;
}

/* ------------------------------------------------------------------
   CORPORATIVO — o registro de consultoria e software de empresa.
   Documento longo e escaneavel, organizado em tabelas. Sem objeto
   3D, sem painel que troca, sem efeito.

   Decisao propria deste tema: funciona inteiro SEM JavaScript. Os
   estudos de caso abrem com <details>, as tabelas sao tabelas de
   verdade. Por isso ele nao tem ilha de dados nem script: o HTML ja
   chega pronto daqui.
   ------------------------------------------------------------------ */
function estadoDe(status = "") {
  const s = status.toLowerCase();
  if (s.startsWith("em construção") || s.includes("prévia"))
    return { classe: "estado-andamento", texto: "em andamento" };
  if (s.startsWith("em produção") || s.startsWith("front-end no ar"))
    return { classe: "estado-producao", texto: "em produção" };
  return { classe: "estado-entregue", texto: "entregue" };
}

function corporativo(d) {
  const { pessoa, sobre, metodo, engenharia, inclub, trajetoria, contato } = d;

  const linhasProjeto = d.projetos
    .map((p) => {
      const e = estadoDe(p.status);
      return `<tr>
        <td class="nome" data-rotulo="Projeto">${esc(p.name)}</td>
        <td class="tec" data-rotulo="Tecnologias">${esc(p.tags.join(", "))}</td>
        <td data-rotulo="Estado"><span class="estado ${e.classe}">${esc(e.texto)}</span></td>
        <td class="num" data-rotulo="Referência">${
          p.url
            ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(
                p.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
              )} ↗</a>`
            : "—"
        }</td>
      </tr>`;
    })
    .join("");

  const casos = d.projetos
    .map((p) => {
      const e = estadoDe(p.status);
      return `<details class="caso">
        <summary>
          <span>
            <span class="titulo-caso">${esc(p.name)}</span>
            <span class="resumo-caso">${esc(p.description)}</span>
          </span>
          <span class="abrir">estudo de caso</span>
        </summary>
        <div class="corpo-caso">
          <div>${p.blocks
            .map(
              (b) =>
                `<div class="bloco"><h4>${esc(b.title)}</h4><p>${esc(
                  b.text,
                )}</p></div>`,
            )
            .join("")}</div>
          <aside class="caso-lado">
            ${
              p.image
                ? `<img src="../assets/${esc(p.image)}" alt="${esc(
                    p.name,
                  )}" loading="lazy" />`
                : ""
            }
            <dl>
              <dt>Tecnologias</dt><dd>${esc(p.tags.join(", "))}</dd>
              <dt>Estado</dt><dd><span class="estado ${e.classe}">${esc(
                e.texto,
              )}</span></dd>
              ${p.status ? `<dt>Situação atual</dt><dd>${esc(p.status)}</dd>` : ""}
              ${
                p.url || p.repo
                  ? `<dt>Links</dt><dd>${[
                      p.url
                        ? `<a href="${esc(
                            p.url,
                          )}" target="_blank" rel="noopener">Produção ↗</a>`
                        : "",
                      p.repo
                        ? `<a href="${esc(
                            p.repo,
                          )}" target="_blank" rel="noopener">Repositório ↗</a>`
                        : "",
                    ]
                      .filter(Boolean)
                      .join("<br />")}</dd>`
                  : ""
              }
            </dl>
          </aside>
        </div>
      </details>`;
    })
    .join("");

  const CASAS = ["FIAP", "DEV CLUB"];
  const certLinhas = d.certificados
    .map((c) => {
      const casa = CASAS.find((k) => c.meta.includes(k)) || c.meta.split("·")[0].trim();
      const resto = c.meta
        .split("·")
        .map((x) => x.trim())
        .filter((x) => x && x !== casa)
        .join(" · ");
      return `<tr>
        <td class="nome" data-rotulo="Certificação">${esc(c.name)}</td>
        <td data-rotulo="Instituição">${esc(casa)}</td>
        <td class="num" data-rotulo="Detalhe">${esc(resto)}</td>
        <td class="num" data-rotulo="Documento">${
          c.image
            ? `<a href="../assets/${esc(c.image)}" target="_blank" rel="noopener">Ver ↗</a>`
            : "—"
        }</td>
      </tr>`;
    })
    .join("");

  const expLinhas = trajetoria
    .map(
      (t) => `<tr>
      <td class="num" data-rotulo="Período">${esc(t.periodo)}</td>
      <td class="nome" data-rotulo="Posição">${esc(t.cargo)}</td>
      <td data-rotulo="Organização">${esc(t.onde)}</td>
      <td data-rotulo="Escopo">${esc(t.texto)}</td>
    </tr>`,
    )
    .join("");

  const capacidades = [
    ["Front-end", "React, Next.js, TypeScript"],
    ["Back-end", "Node.js, TypeScript"],
    ["Dados", "PostgreSQL via Supabase, Firestore"],
    ["Infraestrutura", "Supabase, Firebase, Vercel"],
    ["Desktop", "Rust, Tauri"],
  ]
    .map(
      ([area, tec]) => `<tr>
      <td class="nome" data-rotulo="Disciplina">${esc(area)}</td>
      <td class="tec" data-rotulo="Tecnologias">${esc(tec)}</td>
    </tr>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="pt-BR" data-portfolio="corporativo">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(pessoa.nome)} — Capacidades e entregas</title>
    <meta
      name="description"
      content="Perfil profissional de ${esc(pessoa.nome)}: capacidades técnicas, portfólio de entregas, metodologia, formação e certificações."
    />
    <meta name="color-scheme" content="light" />
    <meta name="theme-color" content="#0b3a4a" />
    <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml" />
    <link rel="canonical" href="https://gustavofidelis.vercel.app/corporativo/" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap"
    />
    <link rel="stylesheet" href="corporativo.css" />
  </head>
  <body>
    <header class="topo">
      <div class="limite">
        <a class="logo" href="#topo">Gustavo Fidelis<span>.</span></a>
        <nav aria-label="Seções">
          <a href="#capacidades">Capacidades</a>
          <a href="#entregas">Entregas</a>
          <a href="#metodologia">Metodologia</a>
          <a href="#formacao">Formação</a>
          <a href="#contato">Contato</a>
        </nav>
        <a class="sair" href="../">Ver versão principal ↗</a>
      </div>
    </header>

    <main id="topo">
      <div class="abertura">
        <div class="limite">
          <p class="papel">${esc(pessoa.papel)}</p>
          <h1>Desenvolvimento de produtos digitais, do banco de dados à tela.</h1>
          <p class="posicao">${esc(sobre.paragrafos[0])}</p>
        </div>
        <div class="limite">
          <div class="numeros">
            <div><b>${d.projetos.length}</b><span>produtos entregues ou em andamento</span></div>
            <div><b>${d.certificados.length}</b><span>certificações registradas</span></div>
            <div><b>${engenharia.stack.length}</b><span>tecnologias no uso corrente</span></div>
            <div><b>1</b><span>produto em sociedade (INCLUB)</span></div>
          </div>
        </div>
      </div>

      <section id="capacidades">
        <div class="limite">
          <p class="rotulo">Capacidades</p>
          <h2>O que entra em produção</h2>
          <p class="intro">${esc(engenharia.intro)}</p>
          <table class="tabela">
            <caption>Disciplinas e tecnologias</caption>
            <thead><tr><th scope="col">Disciplina</th><th scope="col">Tecnologias</th></tr></thead>
            <tbody>${capacidades}</tbody>
          </table>
          <a class="acao" href="${esc(daRaizCorp(pessoa.curriculo))}" target="_blank" rel="noopener">Currículo completo em PDF ↗</a>
        </div>
      </section>

      <section id="entregas">
        <div class="limite">
          <p class="rotulo">Portfólio</p>
          <h2>Entregas</h2>
          <p class="intro">Cada projeto abaixo tem estudo de caso com contexto, construção, decisão técnica e o desafio que ele impôs. A situação atual de cada um está declarada sem maquiagem.</p>
          <table class="tabela">
            <caption>Resumo das entregas</caption>
            <thead><tr><th scope="col">Projeto</th><th scope="col">Tecnologias</th><th scope="col">Estado</th><th scope="col">Referência</th></tr></thead>
            <tbody>${linhasProjeto}</tbody>
          </table>
          <h3 style="margin:44px 0 0;font:600 20px/1.3 var(--corpo);letter-spacing:-0.015em">Estudos de caso</h3>
          ${casos}
        </div>
      </section>

      <section id="sociedade">
        <div class="limite">
          <p class="rotulo">Sociedade</p>
          <h2>${esc(inclub.titulo)}</h2>
          <p class="intro">${esc(inclub.intro)} ${esc(inclub.descricao)}</p>
          <table class="tabela">
            <caption>INCLUB</caption>
            <thead><tr><th scope="col">Frente</th><th scope="col">Descrição</th></tr></thead>
            <tbody>${inclub.pilares
              .map(
                (p) =>
                  `<tr><td class="nome" data-rotulo="Frente">${esc(
                    p.titulo,
                  )}</td><td data-rotulo="Descrição">${esc(p.texto)}</td></tr>`,
              )
              .join("")}</tbody>
          </table>
          <a class="acao" href="${esc(inclub.url)}" target="_blank" rel="noopener">inclubs.com.br ↗</a>
        </div>
      </section>

      <section id="metodologia">
        <div class="limite">
          <p class="rotulo">Metodologia</p>
          <h2>${esc(metodo.titulo)}</h2>
          <p class="intro">${esc(metodo.intro)}</p>
          <div class="fases">
            ${metodo.passos
              .map(
                (p, i) =>
                  `<article><b>${String(i + 1).padStart(2, "0")}</b><h3>${esc(
                    p.nome,
                  )}</h3><p>${esc(p.detalhe)}</p></article>`,
              )
              .join("")}
          </div>
        </div>
      </section>

      <section id="formacao">
        <div class="limite">
          <p class="rotulo">Formação</p>
          <h2>Trajetória e certificações</h2>
          <table class="tabela">
            <caption>Formação e experiência</caption>
            <thead><tr><th scope="col">Período</th><th scope="col">Posição</th><th scope="col">Organização</th><th scope="col">Escopo</th></tr></thead>
            <tbody>${expLinhas}</tbody>
          </table>
          <table class="tabela" style="margin-top:44px">
            <caption>${d.certificados.length} certificações</caption>
            <thead><tr><th scope="col">Certificação</th><th scope="col">Instituição</th><th scope="col">Detalhe</th><th scope="col">Documento</th></tr></thead>
            <tbody>${certLinhas}</tbody>
          </table>
        </div>
      </section>

      <section class="contato" id="contato">
        <div class="limite">
          <p class="rotulo">Contato</p>
          <h2>${esc(contato.titulo)}</h2>
          <p class="intro">${esc(contato.kicker)}. Baseado em ${esc(pessoa.local)}.</p>
          <dl class="canais">
            <div><dt>E-mail</dt><dd><a href="mailto:${esc(pessoa.email)}">${esc(pessoa.email)}</a></dd></div>
            <div><dt>LinkedIn</dt><dd><a href="${esc(pessoa.linkedin)}" target="_blank" rel="noopener">Perfil ↗</a></dd></div>
            <div><dt>GitHub</dt><dd><a href="${esc(pessoa.github)}" target="_blank" rel="noopener">Fidelisss07 ↗</a></dd></div>
            <div><dt>Telefone</dt><dd><a href="tel:${esc(pessoa.telefone)}">${esc(pessoa.telefone)}</a></dd></div>
          </dl>
        </div>
      </section>

      <div class="limite">
        <div class="rodape">
          <span>© 2026 ${esc(pessoa.nome)} · ${esc(pessoa.formacao)}</span>
          <a href="../">Versão principal do portfólio ↗</a>
        </div>
      </div>
    </main>
  </body>
</html>
`;
}

const daRaizCorp = (c) => (/^(https?:)?\/\//.test(c) ? c : `../${c}`);

const temas = [
  { pasta: "terminal", montar: terminal },
  { pasta: "gamer", montar: gamer },
  { pasta: "corporativo", montar: corporativo },
];

for (const { pasta, montar } of temas) {
  const destino = join(raiz, "dist", pasta);
  mkdirSync(destino, { recursive: true });
  writeFileSync(join(destino, "index.html"), montar(dados), "utf8");
  console.log(`tema ${pasta}: dist/${pasta}/index.html`);
}
