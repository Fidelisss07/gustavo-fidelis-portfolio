import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
const html=readFileSync("dist/index.html","utf8"), css=readFileSync("dist/portfolio.css","utf8");
test("the site is black-first with a compact masthead and all three proofs visible without a carousel",()=>{
  assert.match(css,/--bg:#0b0b0b/);
  assert.doesNotMatch(html,/graphite|sculpture|manifesto|style\.css|interactions\.css|class="showcase"/);
  assert.match(html,/<div class="featured">/);
  assert.match(html,/<h1 id="opening-title">Gustavo Fidelis/);
  assert.ok(html.indexOf('id="projetos"')<html.indexOf('id="trajetoria"'));
  assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
});
