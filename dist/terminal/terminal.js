/* ============================================================
   O shell do portfolio Terminal.
   Le os dados da ilha JSON na pagina e responde a comandos. Nao
   ha secao escondida esperando rolagem: tudo chega como saida de
   um comando, digitado ou clicado.
   ============================================================ */
(() => {
  "use strict";

  const dados = JSON.parse(document.getElementById("dados").textContent);
  const historico = document.getElementById("historico");
  const campo = document.getElementById("campo");
  const trilho = document.getElementById("trilho");
  const relogio = document.getElementById("relogio");

  const parado = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- utilidades de escrita ----------
  const esc = (t) =>
    String(t).replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );

  function cabeca(titulo, nota = "") {
    return `<p class="cabeca"><span>${esc(titulo)}</span>${
      nota ? `<span>${esc(nota)}</span>` : ""
    }</p>`;
  }

  /** Um nome clicavel que dispara outro comando. */
  const chama = (texto, comando) =>
    `<button class="chamada" type="button" data-roda="${esc(comando)}">${esc(
      texto,
    )}</button>`;

  /* os caminhos em conteudo.mjs saem da raiz do site; esta pagina mora
     em /terminal/, entao precisa subir um nivel */
  const daRaiz = (caminho) =>
    /^(https?:)?\/\//.test(caminho) ? caminho : `../${caminho}`;

  const linkExterno = (url, texto) =>
    `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(
      texto || url,
    )} ↗</a>`;

  // ---------- os comandos ----------
  const comandos = {
    ajuda() {
      const lista = ORDEM.map(
        (nome) =>
          `<span class="linha-item"><span class="indice">·</span><span class="nome">${chama(
            nome,
            nome,
          )}</span><span class="nota">${esc(comandos[nome].sobre)}</span></span>`,
      ).join("");
      return (
        cabeca("comandos disponíveis", `${ORDEM.length} verbos`) +
        `<div class="tabela">${lista}</div>` +
        `<p class="fraco">Digite o nome e tecle Enter, ou clique. <em>Tab</em> completa, <em>↑</em> repete, <em>limpar</em> esvazia a sessão.</p>`
      );
    },

    whoami() {
      const { pessoa, sobre } = dados;
      return (
        cabeca("identificação") +
        `<p><strong>${esc(pessoa.nome)}</strong> — ${esc(pessoa.papel)}</p>` +
        `<p class="fraco">${esc(pessoa.local)} · ${esc(pessoa.formacao)}</p>` +
        sobre.paragrafos.map((t) => `<p>${esc(t)}</p>`).join("") +
        `<p>${linkExterno(daRaiz(dados.pessoa.curriculo), "currículo em PDF")}</p>`
      );
    },

    projetos() {
      const lista = dados.projetos
        .map(
          (p, i) =>
            `<span class="linha-item"><span class="indice">${String(
              i + 1,
            ).padStart(2, "0")}</span><span class="nome">${chama(
              p.id,
              `abrir ${p.id}`,
            )}</span><span class="nota">${esc(p.name)} — ${esc(
              p.tags.slice(0, 3).join(" · "),
            )}</span></span>`,
        )
        .join("");
      return (
        cabeca("projetos", `${dados.projetos.length} registros`) +
        `<div class="tabela">${lista}</div>` +
        `<p class="fraco">Use <em>abrir &lt;nome&gt;</em> para o estudo de caso completo.</p>`
      );
    },

    abrir(arg) {
      if (!arg) return comandos.projetos();
      const alvo = arg.toLowerCase();
      const p =
        dados.projetos.find((x) => x.id === alvo) ||
        dados.projetos.find((x) => x.name.toLowerCase() === alvo) ||
        dados.projetos.find((x) => x.id.startsWith(alvo));
      if (!p)
        return `<p class="erro">abrir: "${esc(
          arg,
        )}" não existe.</p>${comandos.projetos()}`;

      const links = [
        p.url ? linkExterno(p.url, "ver no ar") : "",
        p.repo ? linkExterno(p.repo, "código") : "",
      ]
        .filter(Boolean)
        .join(" · ");

      return (
        cabeca(p.id, `${p.blocks.length} blocos`) +
        `<div class="ficha"><h3>${esc(p.name)}</h3>` +
        `<dl class="campo">` +
        `<dt>resumo</dt><dd>${esc(p.description)}</dd>` +
        `<dt>stack</dt><dd>${esc(p.tags.join(" · "))}</dd>` +
        // o estado real do projeto e informacao, nao enfeite de cabecalho:
        // entra como campo, inteiro, do jeito que o Gustavo escreveu
        (p.status ? `<dt>estado</dt><dd>${esc(p.status)}</dd>` : "") +
        (links ? `<dt>links</dt><dd>${links}</dd>` : "") +
        `</dl></div>` +
        p.blocks
          .map(
            (b) =>
              `<div class="ficha"><h3>${esc(b.title)}</h3><p>${esc(
                b.text,
              )}</p></div>`,
          )
          .join("") +
        (p.image
          ? `<img class="capa" src="../assets/${esc(p.image)}" alt="${esc(
              p.name,
            )}" loading="lazy" />`
          : "")
      );
    },

    certificados() {
      // mesma divisao do site principal: a instituicao que emitiu, nao
      // o primeiro pedaco do texto (um Talent Summit da FIAP e da FIAP)
      const CASAS = ["FIAP", "DEV CLUB"];
      const grupos = new Map();
      for (const c of dados.certificados) {
        const onde =
          CASAS.find((casa) => c.meta.includes(casa)) ||
          c.meta.split("·")[0].trim();
        if (!grupos.has(onde)) grupos.set(onde, []);
        grupos.get(onde).push(c);
      }
      let saida = cabeca(
        "certificados",
        `${dados.certificados.length} emitidos`,
      );
      for (const [onde, itens] of grupos) {
        saida +=
          `<p class="fraco">${esc(onde)} — ${itens.length}</p><div class="tabela larga">` +
          itens
            .map(
              (c, i) =>
                `<span class="linha-item"><span class="indice">${String(
                  i + 1,
                ).padStart(2, "0")}</span><span class="nome">${esc(
                  c.name,
                )}</span><span class="nota">${esc(
                  c.meta.split("·").slice(1).join("·").trim(),
                )} ${
                  c.image
                    ? `<a href="../assets/${esc(
                        c.image,
                      )}" target="_blank" rel="noopener">ver ↗</a>`
                    : ""
                }</span></span>`,
            )
            .join("") +
          `</div>`;
      }
      return saida;
    },

    metodo() {
      const { metodo } = dados;
      return (
        cabeca("método", metodo.kicker) +
        `<p><strong>${esc(metodo.titulo)}</strong></p><p>${esc(
          metodo.intro,
        )}</p>` +
        metodo.passos
          .map(
            (p, i) =>
              `<div class="ficha"><h3>${String(i + 1).padStart(
                2,
                "0",
              )} — ${esc(p.nome)}</h3><p class="fraco">${esc(
                p.resumo,
              )}</p><p>${esc(p.detalhe)}</p></div>`,
          )
          .join("")
      );
    },

    stack() {
      const { engenharia } = dados;
      return (
        cabeca("engenharia", engenharia.kicker) +
        `<p><strong>${esc(engenharia.titulo)}</strong></p><p>${esc(
          engenharia.intro,
        )}</p>` +
        engenharia.colunas
          .map(
            (c, i) =>
              `<div class="ficha"><h3>${String(i + 1).padStart(
                2,
                "0",
              )} — ${esc(c.nome)}: ${esc(c.titulo)}</h3><p>${esc(
                c.texto,
              )}</p></div>`,
          )
          .join("") +
        `<p class="fraco">ferramentas: <em>${esc(
          engenharia.stack.join(" · "),
        )}</em></p>`
      );
    },

    trajetoria() {
      return (
        cabeca("trajetória", `${dados.trajetoria.length} entradas`) +
        `<div class="tabela">` +
        dados.trajetoria
          .map(
            (t) =>
              `<span class="linha-item"><span class="indice">${esc(
                t.periodo,
              )}</span><span class="nome">${esc(
                t.cargo,
              )}</span><span class="nota">${esc(t.onde)}</span></span>`,
          )
          .join("") +
        `</div>` +
        dados.trajetoria
          .map((t) => `<p class="fraco">${esc(t.texto)}</p>`)
          .join("")
      );
    },

    inclub() {
      const { inclub } = dados;
      return (
        cabeca("inclub", inclub.selo) +
        `<p><strong>${esc(inclub.titulo)}</strong></p>` +
        `<p>${esc(inclub.intro)}</p><p>${esc(inclub.descricao)}</p>` +
        inclub.pilares
          .map(
            (p, i) =>
              `<div class="ficha"><h3>${String(i + 1).padStart(
                2,
                "0",
              )} — ${esc(p.titulo)}</h3><p>${esc(p.texto)}</p></div>`,
          )
          .join("") +
        `<p class="fraco">stack: <em>${esc(
          inclub.tech.join(" · "),
        )}</em> — ${linkExterno(inclub.url, "inclubs.com.br")}</p>`
      );
    },

    manifesto() {
      const { manifesto } = dados;
      return (
        cabeca("manifesto", manifesto.kicker) +
        manifesto.linhas
          .map((l, i) =>
            i === manifesto.linhas.length - 1
              ? `<p><em>${esc(l)}</em></p>`
              : `<p><strong>${esc(l)}</strong></p>`,
          )
          .join("") +
        `<p class="fraco">${esc(manifesto.rodape)}</p>`
      );
    },

    contato() {
      const { pessoa, contato } = dados;
      return (
        cabeca("contato", contato.kicker) +
        `<p><strong>${esc(contato.titulo)}</strong></p>` +
        `<div class="tabela">` +
        `<span class="linha-item"><span class="indice">·</span><span class="nome">e-mail</span><span class="nota"><a href="mailto:${esc(
          pessoa.email,
        )}">${esc(pessoa.email)}</a></span></span>` +
        `<span class="linha-item"><span class="indice">·</span><span class="nome">linkedin</span><span class="nota">${linkExterno(
          pessoa.linkedin,
          "perfil",
        )}</span></span>` +
        `<span class="linha-item"><span class="indice">·</span><span class="nome">github</span><span class="nota">${linkExterno(
          pessoa.github,
          "Fidelisss07",
        )}</span></span>` +
        `<span class="linha-item"><span class="indice">·</span><span class="nome">telefone</span><span class="nota"><a href="tel:${esc(
          pessoa.telefone,
        )}">${esc(pessoa.telefone)}</a></span></span>` +
        `</div>`
      );
    },

    cv() {
      return (
        cabeca("currículo") +
        `<p>${linkExterno(daRaiz(dados.pessoa.curriculo), "currículo em PDF")}</p>` +
        `<p class="fraco">Abre em outra aba.</p>`
      );
    },

    tudo() {
      // para quem nao quer digitar nada: a sessao inteira de uma vez
      return [
        "whoami",
        "manifesto",
        "metodo",
        "projetos",
        "stack",
        "inclub",
        "trajetoria",
        "certificados",
        "contato",
      ]
        .map((n) => comandos[n]())
        .join('<p class="fraco">&nbsp;</p>');
    },

    limpar() {
      historico.replaceChildren();
      return null;
    },
  };

  // descricoes e ordem do menu
  const SOBRE = {
    ajuda: "esta lista",
    whoami: "quem é o Gustavo",
    projetos: "o que ele construiu",
    abrir: "estudo de caso de um projeto",
    certificados: "formação registrada",
    metodo: "como ele trabalha",
    stack: "decisões técnicas",
    inclub: "o produto em sociedade",
    trajetoria: "formação e experiência",
    manifesto: "o que ele defende",
    contato: "como falar com ele",
    cv: "currículo em PDF",
    tudo: "despeja tudo de uma vez",
    limpar: "esvazia a sessão",
  };
  for (const [nome, texto] of Object.entries(SOBRE))
    if (comandos[nome]) comandos[nome].sobre = texto;

  const ORDEM = [
    "whoami",
    "projetos",
    "certificados",
    "metodo",
    "stack",
    "inclub",
    "trajetoria",
    "manifesto",
    "contato",
    "cv",
    "tudo",
    "ajuda",
    "limpar",
  ];

  // ---------- o laco da sessao ----------
  const memoria = [];
  let posicao = -1;

  function rolarAoFim() {
    historico.scrollTop = historico.scrollHeight;
  }

  function escreverBloco(html, { eco } = {}) {
    const bloco = document.createElement("div");
    bloco.className = "bloco";
    if (eco)
      bloco.innerHTML = `<p class="eco"><span class="pergunta">${esc(
        promptTexto(),
      )}</span> ${esc(eco)}</p>`;
    const saida = document.createElement("div");
    saida.className = "saida";
    saida.innerHTML = html;
    bloco.append(saida);
    historico.append(bloco);
    rolarAoFim();
    return saida;
  }

  const promptTexto = () => `${dados.pessoa.usuario}@${dados.pessoa.maquina}:~$`;

  function rodar(linha, { eco = true } = {}) {
    const texto = linha.trim();
    if (!texto) return;
    const [nome, ...resto] = texto.split(/\s+/);
    const cmd = comandos[nome.toLowerCase()];
    if (!cmd) {
      escreverBloco(
        `<p class="erro">${esc(nome)}: comando não encontrado.</p>` +
          `<p class="fraco">Tente ${chama("ajuda", "ajuda")}.</p>`,
        { eco: eco ? texto : null },
      );
      return;
    }
    const saida = cmd(resto.join(" "));
    if (saida === null) return; // limpar
    escreverBloco(saida, { eco: eco ? texto : null });
  }

  // ---------- entrada ----------
  campo.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const linha = campo.value;
      if (linha.trim()) {
        memoria.push(linha.trim());
        posicao = memoria.length;
      }
      campo.value = "";
      rodar(linha);
      return;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      if (!memoria.length) return;
      e.preventDefault();
      posicao += e.key === "ArrowUp" ? -1 : 1;
      posicao = Math.max(0, Math.min(memoria.length, posicao));
      campo.value = memoria[posicao] ?? "";
      campo.setSelectionRange(campo.value.length, campo.value.length);
      return;
    }
    if (e.key === "Tab") {
      const parcial = campo.value.trim().toLowerCase();
      if (!parcial || parcial.includes(" ")) return;
      const achado = ORDEM.find((n) => n.startsWith(parcial));
      if (achado) {
        e.preventDefault();
        campo.value = achado;
      }
      return;
    }
    if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      comandos.limpar();
    }
  });

  // clique em qualquer chamada dentro da saida ou no trilho
  document.addEventListener("click", (e) => {
    const alvo = e.target.closest("[data-roda]");
    if (!alvo) return;
    rodar(alvo.dataset.roda);
    campo.focus();
  });

  // clicar em area vazia devolve o foco ao campo
  historico.addEventListener("mouseup", () => {
    if (!window.getSelection()?.toString()) campo.focus();
  });

  // ---------- o trilho de comandos ----------
  trilho.append(
    ...ORDEM.map((nome) => {
      const b = document.createElement("button");
      b.className = "atalho";
      b.type = "button";
      b.dataset.roda = nome;
      b.textContent = nome;
      b.title = SOBRE[nome] || nome;
      return b;
    }),
  );

  // ---------- relogio de São Paulo ----------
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
  const ABERTURA = [
    `sessão iniciada — ${dados.pessoa.nome.toLowerCase()}`,
    "carregando projetos, certificados e trajetória…",
    "pronto.",
  ];

  function abrir() {
    const bloco = escreverBloco(
      ABERTURA.map((l) => `<p class="fraco">${esc(l)}</p>`).join(""),
    );
    bloco.insertAdjacentHTML(
      "beforeend",
      `<p>Este portfólio responde a comandos. Comece por ${chama(
        "whoami",
        "whoami",
      )}, ${chama("projetos", "projetos")} ou ${chama(
        "tudo",
        "tudo",
      )} para ver tudo de uma vez.</p>`,
    );
    rodar("whoami", { eco: true });
    campo.focus({ preventScroll: true });
  }

  if (parado()) abrir();
  else requestAnimationFrame(abrir);
})();
