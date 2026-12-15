import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync("dist/goat.css", "utf8");
const looks = readFileSync("dist/looks.css", "utf8");
const js = readFileSync("dist/goat.js", "utf8");
const html = readFileSync("dist/index.html", "utf8");

const TEMAS = {
  gelo: ["#eef0ff", "#12121a", "#ffffff", "#d7dcff", "#a9b8ff", "#12121a"],
  roxo: ["#ad78ff", "#130c1d", "#b45cff", "#7d7bff", "#4fd6ff", "#ffffff"],
  rosa: ["#ff48a8", "#180c14", "#ff48a8", "#ad78ff", "#4fd6ff", "#ffffff"],
  ciano: ["#4fd6ff", "#04141b", "#4fd6ff", "#6aa8ff", "#9b8cff", "#04121a"],
  verde: ["#39f5a0", "#04180e", "#39f5a0", "#4fd6ff", "#c6ff5a", "#06140d"],
  vermelho: ["#ff4655", "#1c0608", "#ff4655", "#ff7a45", "#ff2e7e", "#ffffff"],
  amarelo: ["#ffd629", "#1a1606", "#ffd629", "#ff8a3d", "#ff48a8", "#1a1206"],
};

function selectoresSoltos(folha, proprios) {
  const limpo = folha.replace(/\/\*[\s\S]*?\*\//g, "");
  const soltos = [];
  let buffer = "";
  for (const ch of limpo) {
    if (ch === "{") {
      const prelude = buffer.trim();
      buffer = "";
      if (!prelude || prelude.startsWith("@")) continue;
      for (const parte of prelude.split(",").map((s) => s.trim())) {
        if (!parte || /^(from|to|[\d.]+%)$/.test(parte)) continue;
        if (parte.includes("[data-skin") || parte.includes("[data-look") || proprios.test(parte)) continue;
        soltos.push(parte);
      }
    } else if (ch === "}" || ch === ";") {
      buffer = "";
    } else {
      buffer += ch;
    }
  }
  return soltos;
}

test("nenhum tema novo alcanca o tema Claro", () => {
  // fora de [data-skin]/[data-look] so pode existir regra para os
  // elementos que nascem com os temas novos; o resto vazaria no Claro
  const proprios = /^(#pixel-field|#ice-crystal|\.ice-dot|\.look-)/;
  assert.deepEqual(selectoresSoltos(css, proprios), [], "seletores soltos em goat.css");
  assert.deepEqual(selectoresSoltos(looks, proprios), [], "seletores soltos em looks.css");
});

test("os sete temas guardam exatamente as cores combinadas", () => {
  for (const [nome, cores] of Object.entries(TEMAS)) {
    const bloco = css.match(new RegExp(`html\\[data-skin="${nome}"\\]\\s*\\{([^}]*)\\}`));
    assert.ok(bloco, `falta o bloco do tema ${nome}`);
    const lidas = ["--g-accent", "--g-on-accent", "--g1", "--g2", "--g3", "--g-on-grad"].map(
      (t) => bloco[1].match(new RegExp(`${t}:\\s*([^;]+);`))[1].trim(),
    );
    assert.deepEqual(lidas, cores, `cores do tema ${nome}`);
  }
  assert.match(css, /html\[data-skin="gelo"\][^}]*--g-frost:\s*1/s, "so o gelo tem brilho frio");
});

test("o seletor tem uma bolinha por tema, gelo primeiro, operavel por teclado", () => {
  const bolinhas = [...html.matchAll(/data-ice="([a-z]+)"[^>]*aria-label="Tema ([^"]+)"/g)];
  assert.deepEqual(
    bolinhas.map((m) => m[1]),
    ["gelo", "roxo", "rosa", "ciano", "verde", "vermelho", "amarelo"],
  );
  assert.deepEqual(bolinhas.map((m) => m[2].toLowerCase()), bolinhas.map((m) => m[1]));
  assert.match(html, /id="ice-dots"[^>]*role="radiogroup"/);
  assert.match(html, /data-ice="gelo"[^>]*aria-checked="true"/);
  assert.match(js, /ArrowRight/, "as setas navegam entre as bolinhas");
  assert.match(js, /\bHome\b/, "Home e End tambem");
});

test("a escolha e aplicada antes da primeira pintura e guardada", () => {
  const cabeca = html.slice(0, html.indexOf("</head>"));
  assert.match(cabeca, /localStorage\.getItem\("gustavo-portfolio-look"\)/);
  assert.match(cabeca, /localStorage\.getItem\("gustavo-portfolio-skin"\)/);
  assert.match(cabeca, /dataset\.look = l/);
  assert.match(cabeca, /dataset\.skin = c \|\| casa\[l\] \|\| "gelo"/);
  assert.match(js, /try \{\s*localStorage\.setItem/, "gravar sempre dentro de try/catch");
});

test("o fundo pixelado respeita teto de quadros, aba oculta e menos movimento", () => {
  assert.match(js, /const FRAME = 1000 \/ 30/, "teto de 30 fps");
  assert.match(js, /visibilitychange/, "pausa com a aba escondida");
  assert.match(js, /prefers-reduced-motion: reduce/, "respeita menos movimento");
  assert.match(js, /motion-paused/, "respeita o botao de pausa do proprio site");
  assert.match(js, /window\.addEventListener\("resize"/, "redesenha ao redimensionar");
  assert.match(js, /const CELL = 36;[\s\S]*const SQUARE = 26;/, "celula de 36 com quadrado de 26");
});

test("as cores do fundo vem das variaveis do tema, nunca fixadas no script", () => {
  assert.match(js, /getPropertyValue\("--g1"\)/);
  assert.match(js, /getPropertyValue\("--g2"\)/);
  assert.match(js, /getPropertyValue\("--g3"\)/);
  const fixas = js.match(/#[0-9a-f]{6}/gi) ?? [];
  assert.deepEqual([...new Set(fixas.map((c) => c.toLowerCase()))], ["#07060a"],
    "so o preto do fundo pode estar fixo no script");
});

test("o tema claro continua carregando e com seu proprio seletor", () => {
  assert.match(html, /<body data-theme="blue">/);
  assert.match(html, /id="theme-picker"/);
  assert.match(html, /<link rel="stylesheet" href="style.css" \/>/);
  assert.equal((html.match(/id="look-picker"/g) ?? []).length, 1);
});

const looksJs = readFileSync("dist/looks.js", "utf8");
const SEIS = ["claro", "pixel", "terminal", "blueprint", "brutal", "fluido"];

test("os seis temas existem no menu, no script e no CSS", () => {
  // o menu
  for (const tema of SEIS)
    assert.match(html, new RegExp(`data-look-select="${tema}"`), `falta a opcao ${tema}`);
  assert.equal((html.match(/data-look-select=/g) ?? []).length, SEIS.length);
  // o script conhece a mesma lista, na mesma ordem
  assert.match(
    js,
    /const LOOKS = \["claro", "pixel", "terminal", "blueprint", "brutal", "fluido"\]/,
  );
  // cada tema novo traz o proprio bloco de tokens
  for (const tema of ["terminal", "blueprint", "brutal", "fluido"])
    assert.match(looks, new RegExp(`html\\[data-look="${tema}"\\] \\{`), `faltam os tokens de ${tema}`);
});

test("nenhum tema repete o movimento do outro", () => {
  // grade de LEDs: so o Pixel
  assert.match(css, /html\[data-look="pixel"\] #pixel-field/);
  // varredura de CRT e cursor: so o Terminal
  assert.match(looks, /@keyframes terminal-varredura/);
  assert.match(looks, /@keyframes terminal-cursor/);
  // traco que se desenha e grade que desliza: so o Blueprint
  assert.match(js, /m\.desenha && !still\(\)/);
  assert.match(looks, /--pano-x/);
  // stop-motion: so o Brutalista
  assert.match(looks, /steps\(4, end\)/);
  assert.match(js, /brutal:.*passos: 12/);
  // manchas girando e vertices que respiram: so o Fluido
  assert.match(looks, /@keyframes fluido-a/);
  assert.match(js, /fluido:.*morph: 1/);
  // o texto que se decodifica devolve o original em qualquer saida
  assert.match(looksJs, /const restaurar = \(\) => \{/);
  assert.match(looksJs, /if \(root\.dataset\.look !== "terminal" \|\| parado\(\)\) return restaurar\(\);/);
});

test("todo movimento novo respeita menos movimento e aba oculta", () => {
  assert.match(looks, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(looksJs, /prefers-reduced-motion: reduce/);
  assert.match(looksJs, /motion-paused/);
  assert.match(looksJs, /visibilitychange/);
  // o laco do Blueprint tem teto de quadros
  assert.match(looksJs, /agora - ultimo < 1000 \/ 30/);
});

const plantas = readFileSync("dist/layouts.css", "utf8");

test("cada tema monta a pagina com planta propria, nao so pele nova", () => {
  const semClaro = ["pixel", "terminal", "blueprint", "brutal", "fluido"];
  // todo tema alternativo remonta o inicio
  for (const tema of semClaro)
    assert.match(
      plantas,
      new RegExp(`html\\[data-look="${tema}"\\] \\.hero \\{`),
      `${tema} nao remonta o inicio`,
    );
  // e nenhum monta igual ao outro: a grade do inicio tem que diferir
  const grades = semClaro.map((tema) => {
    const bloco = plantas.match(
      new RegExp(`html\\[data-look="${tema}"\\] \\.hero \\{([^}]*)\\}`),
    );
    return bloco[1].replace(/\s+/g, " ").trim();
  });
  assert.equal(new Set(grades).size, grades.length, "dois temas tem a mesma grade de inicio");
  // e cada um reposiciona o objeto 3D de um jeito
  for (const tema of semClaro)
    assert.match(
      plantas,
      new RegExp(`html\\[data-look="${tema}"\\] \\.sculpture-stage \\{`),
      `${tema} deixa o objeto onde o original deixou`,
    );
});

test("as secoes de dentro tambem mudam de arranjo", () => {
  for (const tema of ["pixel", "terminal", "blueprint", "brutal", "fluido"]) {
    assert.match(plantas, new RegExp(`html\\[data-look="${tema}"\\] \\.certificates \\{`), `certificados de ${tema}`);
    assert.match(plantas, new RegExp(`html\\[data-look="${tema}"\\] \\.section-top`), `cabecalho de secao de ${tema}`);
  }
  // o traçado curvo do metodo some onde a planta nao e curva
  assert.match(plantas, /html\[data-look="terminal"\] \.method-route svg/);
  // e os deslocamentos da curva original nao sobram empilhando texto
  assert.match(plantas, /html\[data-look="terminal"\] \.method-stop:nth-of-type\(1\)/);
});

test("nenhuma planta nova escapa para o tema Claro", () => {
  const proprios = /^(#pixel-field|#ice-crystal|\.ice-dot|\.look-)/;
  assert.deepEqual(selectoresSoltos(plantas, proprios), [], "seletores soltos em layouts.css");
});

// ---------------------------------------------------------------
// O portfolio Terminal e outro site, nao o mesmo HTML repintado.
// ---------------------------------------------------------------
const sessao = readFileSync("dist/terminal/index.html", "utf8");
const sessaoJs = readFileSync("dist/terminal/terminal.js", "utf8");

test("o portfolio Terminal e um documento proprio", () => {
  // nada da pagina principal sobrevive aqui
  for (const marca of [
    "hero",
    "sculpture-stage",
    "feature-project",
    "credential-card",
    "method-route",
    "section-shell",
  ])
    assert.ok(
      !sessao.includes(`class="${marca}`),
      `o Terminal ainda carrega ${marca} da pagina principal`,
    );
  // e nao carrega nenhuma folha dela
  for (const folha of ["style.css", "goat.css", "looks.css", "layouts.css"])
    assert.ok(!sessao.includes(folha), `o Terminal ainda importa ${folha}`);
  assert.match(sessao, /terminal\.css/);
});

test("o Terminal leva a informacao profissional inteira", async () => {
  const { carregar } = await import("../conteudo.mjs");
  const d = carregar();
  const ilha = JSON.parse(
    sessao.match(/<script type="application\/json" id="dados">([\s\S]*?)<\/script>/)[1],
  );
  assert.equal(ilha.projetos.length, d.projetos.length, "faltam projetos");
  assert.equal(ilha.certificados.length, d.certificados.length, "faltam certificados");
  assert.equal(ilha.trajetoria.length, 3);
  // cada projeto chega com os blocos do estudo de caso, nao so o resumo
  for (const p of ilha.projetos)
    assert.ok(p.blocks.length >= 1, `${p.id} chegou sem estudo de caso`);
  // e o estado real de cada projeto viaja junto
  assert.match(sessaoJs, /<dt>estado<\/dt>/);
});

test("o Terminal funciona sem digitar e sem script", () => {
  // quem nao quiser digitar clica; quem nao tiver script e avisado
  assert.match(sessaoJs, /b\.className = "atalho"/);
  assert.match(sessaoJs, /^\s{4}tudo\(\) \{/m);
  assert.match(sessao, /<noscript>/);
  assert.match(sessao, /Abrir a versão principal/);
  // e a sessao nao e um beco sem saida
  assert.match(sessao, /href="\.\.\/"/);
});

test("o Terminal nao reaproveita o agrupamento errado de certificados", () => {
  // mesma divisao do site principal: FIAP e DEV CLUB
  assert.match(sessaoJs, /CASAS = \["FIAP", "DEV CLUB"\]/);
});

// ---------------------------------------------------------------
// A colecao inteira: cada portfolio e um registro visual proprio.
// O ponto da troca de temas e mostrar alcance — profissional, dev,
// gamer — entao dois temas nunca podem se parecer.
//
// Dois formatos convivem de proposito: Terminal e Gamer montam a
// pagina no navegador a partir de uma ilha de dados (sao interfaces);
// o Corporativo chega pronto do gerador e nao usa script nenhum,
// porque robustez e parte do registro dele.
// ---------------------------------------------------------------
const PROPRIOS = [
  { pasta: "terminal", folha: "terminal.css", script: "terminal.js" },
  { pasta: "gamer", folha: "gamer.css", script: "gamer.js" },
  { pasta: "corporativo", folha: "corporativo.css", script: null },
];

test("cada portfolio proprio e um documento isolado", () => {
  for (const { pasta, folha, script } of PROPRIOS) {
    const pag = readFileSync(`dist/${pasta}/index.html`, "utf8");
    for (const marca of ["hero", "sculpture-stage", "feature-project", "section-shell"])
      assert.ok(!pag.includes(`class="${marca}`), `${pasta} carrega ${marca}`);
    for (const alheia of ["style.css", "goat.css", "looks.css", "layouts.css"])
      assert.ok(!pag.includes(alheia), `${pasta} importa ${alheia}`);
    assert.ok(pag.includes(folha), `${pasta} nao usa a propria folha`);
    for (const outro of PROPRIOS)
      if (outro.pasta !== pasta)
        assert.ok(!pag.includes(outro.folha), `${pasta} usa a folha do ${outro.pasta}`);
    if (script) assert.ok(pag.includes(script), `${pasta} nao carrega o proprio script`);
    // ninguem e beco sem saida
    assert.match(pag, /href="\.\.\/"/, `${pasta} nao tem saida para o site principal`);
  }
});

test("a informacao profissional chega inteira em todo portfolio", async () => {
  const { carregar } = await import("../conteudo.mjs");
  const d = carregar();
  for (const { pasta } of PROPRIOS) {
    const pag = readFileSync(`dist/${pasta}/index.html`, "utf8");
    const ilha = pag.match(
      /<script type="application\/json" id="dados">([\s\S]*?)<\/script>/,
    );
    if (ilha) {
      const dd = JSON.parse(ilha[1]);
      assert.equal(dd.projetos.length, d.projetos.length, `${pasta}: faltam projetos`);
      assert.equal(dd.certificados.length, d.certificados.length, `${pasta}: faltam certificados`);
      for (const pr of dd.projetos)
        assert.ok(pr.blocks.length >= 1, `${pasta}: ${pr.id} sem estudo de caso`);
      // uma interface precisa se explicar para quem esta sem script
      assert.match(pag, /<noscript>/, `${pasta} nao avisa quem esta sem script`);
    } else {
      // pagina estatica: o conteudo tem que estar no HTML, nao em promessa.
      // o texto chega escapado, entao a comparacao escapa tambem
      const escapado = (t) =>
        t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      for (const pr of d.projetos)
        assert.ok(pag.includes(escapado(pr.name)), `${pasta}: falta o projeto ${pr.name}`);
      for (const c of d.certificados)
        assert.ok(pag.includes(escapado(c.name)), `${pasta}: falta o certificado ${c.name}`);
      for (const pr of d.projetos)
        for (const b of pr.blocks)
          assert.ok(
            pag.includes(escapado(b.title)),
            `${pasta}: ${pr.id} sem o bloco ${b.title}`,
          );
    }
  }
});

test("o Corporativo funciona inteiro sem JavaScript", () => {
  const pag = readFileSync("dist/corporativo/index.html", "utf8");
  // a decisao do registro: nenhum script, nada que dependa de JS
  assert.ok(!/<script/i.test(pag), "o Corporativo passou a depender de script");
  // os estudos de caso abrem com <details>, nao com clique programado
  assert.match(pag, /<details class="caso">/);
  // e as tabelas sao tabelas de verdade, com cabecalho associado
  assert.match(pag, /<th scope="col">/);
});

test("o Gamer nao inventa numero que nao existe", () => {
  // so o codigo conta: o comentario que diz "nao ha XP" nao e um XP
  const js = readFileSync("dist/gamer/gamer.js", "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
  for (const mentira of [/\bXP\b/, /n[ií]vel \d/i, /level \d/i, /Math\.random/])
    assert.ok(!mentira.test(js), `o Gamer fabrica dado: ${mentira}`);
  assert.match(js, /dados\.projetos\.length/);
  assert.match(js, /dados\.certificados\.length/);
  assert.match(js, /function selo\(status = ""\)/);
});
