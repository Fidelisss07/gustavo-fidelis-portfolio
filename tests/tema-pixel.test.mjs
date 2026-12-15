import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync("dist/goat.css", "utf8");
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

test("o tema pixel nao alcanca o tema claro", () => {
  // so pode existir regra fora de html[data-skin] para elementos que
  // nascem com o tema novo; qualquer outra vazaria no tema atual
  const proprios = /^(#pixel-field|#ice-crystal|\.skin-switch|\.ice-dot)/;
  const limpo = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const vazamentos = [];
  let buffer = "";
  for (const ch of limpo) {
    if (ch === "{") {
      const prelude = buffer.trim();
      buffer = "";
      if (!prelude || prelude.startsWith("@") || /^(from|to|\d+%)$/.test(prelude)) continue;
      for (const parte of prelude.split(",").map((s) => s.trim())) {
        if (parte.includes("[data-skin") || proprios.test(parte)) continue;
        vazamentos.push(parte);
      }
    } else if (ch === "}" || ch === ";") {
      buffer = "";
    } else {
      buffer += ch;
    }
  }
  assert.deepEqual(vazamentos, [], "seletores sem escopo no tema pixel");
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
  assert.match(cabeca, /localStorage\.getItem\("gustavo-portfolio-skin"\)/);
  assert.match(cabeca, /document\.documentElement\.dataset\.skin = s/);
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
  assert.equal((html.match(/id="skin-switch"/g) ?? []).length, 1);
});
