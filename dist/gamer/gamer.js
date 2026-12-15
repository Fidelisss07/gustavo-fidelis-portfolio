/* ============================================================
   O HUD do portfolio Gamer.
   Um painel por vez, trocado no menu — nao ha pagina que rola de
   uma secao para a outra.

   Regra que vale para tudo aqui: nenhum numero e inventado. Nao ha
   XP, nao ha nivel, nao ha porcentagem fabricada. Sete missoes
   porque sao sete projetos; onze conquistas porque sao onze
   certificados; o estado de cada missao e o estado que o Gustavo
   escreveu sobre o projeto.
   ============================================================ */
(() => {
  "use strict";

  const dados = JSON.parse(document.getElementById("dados").textContent);
  const painel = document.getElementById("painel");
  const menu = document.getElementById("menu");
  const relogio = document.getElementById("relogio");

  const esc = (t) =>
    String(t).replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );

  /* os caminhos em conteudo.mjs saem da raiz; esta pagina mora em /gamer/ */
  const daRaiz = (c) => (/^(https?:)?\/\//.test(c) ? c : `../${c}`);

  const titulo = (texto, nota) =>
    `<h1 class="titulo">${esc(texto)}${
      nota ? `<small>${esc(nota)}</small>` : ""
    }</h1>`;

  /* O estado real do projeto, escrito pelo Gustavo, vira um selo.
     A leitura e da primeira frase do texto dele — nao e um dado novo,
     e o mesmo dado classificado. O texto inteiro aparece na ficha. */
  function selo(status = "") {
    const s = status.toLowerCase();
    if (s.startsWith("em construção") || s.includes("prévia"))
      return { classe: "selo-andamento", texto: "em andamento" };
    if (s.startsWith("em produção") || s.startsWith("front-end no ar"))
      return { classe: "selo-ativa", texto: "ativa" };
    return { classe: "selo-concluida", texto: "concluída" };
  }

  const PAINEIS = {};

  // ---------- MISSÕES ----------
  PAINEIS.missoes = {
    rotulo: "Missões",
    conta: () => dados.projetos.length,
    render() {
      const cartas = dados.projetos
        .map((p) => {
          const e = selo(p.status);
          return `<article class="carta">
            <span class="selo ${e.classe}">${esc(e.texto)}</span>
            <h3>${esc(p.name)}</h3>
            <p>${esc(p.description)}</p>
            <ul class="slots">${p.tags
              .slice(0, 4)
              .map((t) => `<li>${esc(t)}</li>`)
              .join("")}</ul>
            <div class="acoes">
              <button class="botao" type="button" data-abrir="${esc(p.id)}">
                relatório
              </button>
              ${
                p.url
                  ? `<a class="botao botao-fraco" href="${esc(
                      p.url,
                    )}" target="_blank" rel="noopener">ver no ar ↗</a>`
                  : ""
              }
            </div>
          </article>`;
        })
        .join("");
      return (
        titulo("Missões", `${dados.projetos.length} registradas`) +
        `<p class="resumo">Sete produtos entregues ou em andamento, de loja virtual a aplicativo de desktop em Rust. Abra o relatório de qualquer um para o estudo de caso completo.</p>` +
        `<div class="grade">${cartas}</div>`
      );
    },
  };

  // ---------- relatório de uma missão ----------
  function relatorio(id) {
    const p = dados.projetos.find((x) => x.id === id);
    if (!p) return PAINEIS.missoes.render();
    const e = selo(p.status);
    return (
      `<button class="botao botao-fraco" type="button" data-painel="missoes">← voltar às missões</button>` +
      titulo(p.name, e.texto) +
      `<div class="relatorio">
        <dl class="ficha-dados">
          <dt>resumo</dt><dd>${esc(p.description)}</dd>
          <dt>equipamento</dt><dd>${esc(p.tags.join(" · "))}</dd>
          ${p.status ? `<dt>estado</dt><dd>${esc(p.status)}</dd>` : ""}
          ${
            p.url || p.repo
              ? `<dt>links</dt><dd>${[
                  p.url
                    ? `<a href="${esc(
                        p.url,
                      )}" target="_blank" rel="noopener">ver no ar ↗</a>`
                    : "",
                  p.repo
                    ? `<a href="${esc(
                        p.repo,
                      )}" target="_blank" rel="noopener">código ↗</a>`
                    : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}</dd>`
              : ""
          }
        </dl>
        ${p.blocks
          .map(
            (b) =>
              `<div class="bloco"><h3>${esc(b.title)}</h3><p>${esc(
                b.text,
              )}</p></div>`,
          )
          .join("")}
        ${
          p.image
            ? `<img class="capa" src="../assets/${esc(
                p.image,
              )}" alt="${esc(p.name)}" loading="lazy" />`
            : ""
        }
      </div>`
    );
  }

  // ---------- CONQUISTAS ----------
  PAINEIS.conquistas = {
    rotulo: "Conquistas",
    conta: () => dados.certificados.length,
    render() {
      const CASAS = ["FIAP", "DEV CLUB"];
      const grupos = new Map();
      for (const c of dados.certificados) {
        const onde =
          CASAS.find((casa) => c.meta.includes(casa)) ||
          c.meta.split("·")[0].trim();
        if (!grupos.has(onde)) grupos.set(onde, []);
        grupos.get(onde).push(c);
      }
      let corpo = "";
      for (const [onde, itens] of grupos) {
        corpo +=
          `<p class="sub">${esc(onde)} · ${itens.length}</p>` +
          `<div class="conquistas">` +
          itens
            .map(
              (c) =>
                `<a class="conquista" href="../assets/${esc(
                  c.image,
                )}" target="_blank" rel="noopener">
                  <span class="marcador" aria-hidden="true">◆</span>
                  <span><strong>${esc(c.name)}</strong><small>${esc(
                    c.meta,
                  )}</small></span>
                </a>`,
            )
            .join("") +
          `</div>`;
      }
      const total = dados.certificados.length;
      return (
        titulo("Conquistas", `${total} de ${total}`) +
        `<p class="contagem"><span>desbloqueadas</span><span class="barra"><i style="width:100%"></i></span><span>${total} / ${total}</span></p>` +
        corpo
      );
    },
  };

  // ---------- EQUIPAMENTO ----------
  PAINEIS.equipamento = {
    rotulo: "Equipamento",
    conta: () => dados.engenharia.stack.length,
    render() {
      const { engenharia } = dados;
      return (
        titulo("Equipamento", engenharia.kicker) +
        `<p class="resumo">${esc(engenharia.intro)}</p>` +
        `<ul class="slots">${engenharia.stack
          .map((t) => `<li>${esc(t)}</li>`)
          .join("")}</ul>` +
        `<p class="sub">como cada escolha é feita</p>` +
        `<div class="grade">${engenharia.colunas
          .map(
            (c) =>
              `<article class="carta"><h3>${esc(c.titulo)}</h3><p>${esc(
                c.texto,
              )}</p></article>`,
          )
          .join("")}</div>`
      );
    },
  };

  // ---------- PROTOCOLO (o método) ----------
  PAINEIS.protocolo = {
    rotulo: "Protocolo",
    conta: () => dados.metodo.passos.length,
    render() {
      const { metodo } = dados;
      return (
        titulo("Protocolo", metodo.kicker) +
        `<p class="resumo">${esc(metodo.intro)}</p>` +
        `<div class="grade">${metodo.passos
          .map(
            (p, i) =>
              `<article class="carta"><span class="selo selo-ativa">fase ${String(
                i + 1,
              ).padStart(2, "0")}</span><h3>${esc(p.nome)}</h3><p>${esc(
                p.detalhe,
              )}</p></article>`,
          )
          .join("")}</div>`
      );
    },
  };

  // ---------- HISTÓRICO ----------
  PAINEIS.historico = {
    rotulo: "Histórico",
    conta: () => dados.trajetoria.length,
    render() {
      return (
        titulo("Histórico", "formação e experiência") +
        `<div class="tempo">${dados.trajetoria
          .map(
            (t) =>
              `<article><time>${esc(t.periodo)}</time><h3>${esc(
                t.cargo,
              )}</h3><p class="onde">${esc(t.onde)}</p><p>${esc(
                t.texto,
              )}</p></article>`,
          )
          .join("")}</div>`
      );
    },
  };

  // ---------- CO-OP (o INCLUB) ----------
  PAINEIS.coop = {
    rotulo: "Co-op",
    conta: () => dados.inclub.pilares.length,
    render() {
      const { inclub } = dados;
      return (
        titulo("Co-op", "projeto em sociedade") +
        `<p class="resumo">${esc(inclub.intro)} ${esc(inclub.descricao)}</p>` +
        `<ul class="slots">${inclub.tech
          .map((t) => `<li>${esc(t)}</li>`)
          .join("")}</ul>` +
        `<p class="acoes"><a class="botao" href="${esc(
          inclub.url,
        )}" target="_blank" rel="noopener">conhecer o INCLUB ↗</a></p>` +
        `<div class="grade">${inclub.pilares
          .map(
            (p) =>
              `<article class="carta"><h3>${esc(p.titulo)}</h3><p>${esc(
                p.texto,
              )}</p></article>`,
          )
          .join("")}</div>`
      );
    },
  };

  // ---------- JOGADOR (quem é) ----------
  PAINEIS.jogador = {
    rotulo: "Jogador",
    conta: () => null,
    render() {
      const { pessoa, sobre, manifesto } = dados;
      return (
        titulo(pessoa.nome, pessoa.papel) +
        `<div class="grade" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)">
          <article class="carta">
            ${sobre.paragrafos.map((t) => `<p>${esc(t)}</p>`).join("")}
            <div class="acoes">
              <a class="botao" href="${esc(
                daRaiz(pessoa.curriculo),
              )}" target="_blank" rel="noopener">currículo ↗</a>
            </div>
          </article>
          <article class="carta">
            <h3>${esc(manifesto.linhas.join(" "))}</h3>
            <p>${esc(manifesto.rodape)}</p>
          </article>
        </div>`
      );
    },
  };

  // ---------- CANAL (contato) ----------
  PAINEIS.canal = {
    rotulo: "Canal",
    conta: () => null,
    render() {
      const { pessoa, contato } = dados;
      const linha = (rotulo, href, texto) =>
        `<article class="carta"><h3>${esc(
          rotulo,
        )}</h3><p><a href="${esc(href)}">${esc(texto)}</a></p></article>`;
      return (
        titulo("Canal", contato.kicker) +
        `<p class="resumo">${esc(contato.titulo)}.</p>` +
        `<div class="grade">
          ${linha("E-mail", `mailto:${pessoa.email}`, pessoa.email)}
          ${linha("LinkedIn", pessoa.linkedin, "perfil ↗")}
          ${linha("GitHub", pessoa.github, "Fidelisss07 ↗")}
          ${linha("Telefone", `tel:${pessoa.telefone}`, pessoa.telefone)}
        </div>`
      );
    },
  };

  const ORDEM = [
    "jogador",
    "missoes",
    "conquistas",
    "equipamento",
    "protocolo",
    "coop",
    "historico",
    "canal",
  ];

  // ---------- troca de painel ----------
  let atual = "";

  function mostrar(nome, { foco = true } = {}) {
    const p = PAINEIS[nome];
    if (!p) return;
    atual = nome;
    painel.innerHTML = p.render();
    painel.scrollTop = 0;
    for (const b of menu.querySelectorAll(".aba"))
      b.setAttribute("aria-current", String(b.dataset.painel === nome));
    if (foco) painel.focus({ preventScroll: true });
    if (location.hash.slice(1) !== nome) history.replaceState(null, "", `#${nome}`);
  }

  function abrirRelatorio(id) {
    painel.innerHTML = relatorio(id);
    painel.scrollTop = 0;
    painel.focus({ preventScroll: true });
    for (const b of menu.querySelectorAll(".aba"))
      b.setAttribute("aria-current", String(b.dataset.painel === "missoes"));
  }

  // ---------- menu ----------
  menu.append(
    ...ORDEM.map((nome) => {
      const p = PAINEIS[nome];
      const b = document.createElement("button");
      b.className = "aba";
      b.type = "button";
      b.dataset.painel = nome;
      b.setAttribute("aria-current", "false");
      const conta = p.conta();
      b.innerHTML = `<span>${p.rotulo}</span>${
        conta ? `<span class="conta">${conta}</span>` : ""
      }`;
      return b;
    }),
  );

  document.addEventListener("click", (e) => {
    const aba = e.target.closest("[data-painel]");
    if (aba) {
      mostrar(aba.dataset.painel);
      return;
    }
    const rel = e.target.closest("[data-abrir]");
    if (rel) abrirRelatorio(rel.dataset.abrir);
  });

  // setas navegam entre paineis, como menu de jogo
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea")) return;
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const i = ORDEM.indexOf(atual);
    if (i < 0) return;
    e.preventDefault();
    mostrar(ORDEM[(i + (e.key === "ArrowDown" ? 1 : -1) + ORDEM.length) % ORDEM.length]);
  });

  window.addEventListener("hashchange", () => {
    const alvo = location.hash.slice(1);
    if (PAINEIS[alvo] && alvo !== atual) mostrar(alvo);
  });

  // ---------- relógio ----------
  function tique() {
    try {
      relogio.textContent = new Intl.DateTimeFormat("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "America/Sao_Paulo",
      }).format(new Date());
    } catch {
      relogio.textContent = "";
    }
  }
  tique();
  setInterval(tique, 30000);

  // ---------- abertura ----------
  const inicial = PAINEIS[location.hash.slice(1)] ? location.hash.slice(1) : "jogador";
  mostrar(inicial, { foco: false });
})();
