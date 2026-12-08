import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
const html=readFileSync("dist/index.html","utf8");
test("all eight dossiers include a native accessible case study",()=>{
  const cases=[...html.matchAll(/<article class="case" id="caso-([^"]+)">([\s\S]*?)<\/article>/g)];
  assert.equal(cases.length,8);
  for(const [_,id,body] of cases){assert.match(body,/<details class="case-details"><summary>Estudo de caso:/,id);assert.match(body,/class="case-links"/,id);}
});
test("the professional facts and credential links are present in plain HTML",()=>{
  for(const fact of ["Ciência da Computação","FIAP","Santillana Brasil","SNE Eventos","curriculo_gustavo_fidelis_final.pdf"])assert.ok(html.includes(fact),fact);
  assert.equal([...html.matchAll(/href="assets\/cert-/g)].length,11);
  assert.doesNotMatch(html,/Carregando os projetos/);
});
