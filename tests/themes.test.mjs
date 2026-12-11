import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
const html=readFileSync("dist/index.html","utf8"), css=readFileSync("dist/portfolio.css","utf8");
test("the rebuilt site is black-first and no longer loads the old hero or layout",()=>{
  assert.match(css,/--bg:#0b0b0b/);
  assert.doesNotMatch(html,/graphite|sculpture|manifesto|style\.css|interactions\.css/);
  assert.match(html,/<section class="showcase"/);
  assert.ok(html.indexOf('id="projetos"')<html.indexOf('id="trajetoria"'));
});
