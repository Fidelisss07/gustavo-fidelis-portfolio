import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
const html=readFileSync("dist/index.html","utf8");
test("three featured cases each include a proof, accessible case study and verification link",()=>{
  const cases=[...html.matchAll(/<article class="proof[^"]*" id="caso-([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.deepEqual(cases.map(([,id])=>id),["debugarena","amx","goat"]);
  for(const [_,id,body] of cases){
    assert.match(body,/<details class="case-details"><summary>Estudo de caso:/,id);
    assert.match(body,/<dt>Problema</,id);
    assert.match(body,/<dt>O que implementei</,id);
    assert.match(body,/<dt>Como verificar</,id);
    assert.match(body,/class="proof-links"/,id);
  }
  assert.match(cases[0][2],/Exemplo ilustrativo/);
  assert.match(cases[1][2],/<ol class="flow">/);
  assert.match(cases[2][2],/<ol class="chart-labels mono">/);
});
test("all five secondary projects and certificates remain in plain HTML",()=>{
  const cases=[...html.matchAll(/<article class="case" id="caso-([^"]+)">([\s\S]*?)<\/article>/g)];
  assert.deepEqual(cases.map(([,id])=>id),["inclub","balu","acf","milecar","tcar"]);
  for(const [_,id,body] of cases){
    assert.match(body,/<details class="case-details"><summary>Estudo de caso:/,id);
    assert.match(body,/class="case-links"/,id);
  }
  for(const fact of ["Ciência da Computação","FIAP","Santillana Brasil","SNE Eventos","curriculo_gustavo_fidelis_final.pdf"])assert.ok(html.includes(fact),fact);
  assert.equal([...html.matchAll(/href="assets\/cert-/g)].length,11);
  assert.doesNotMatch(html,/Carregando os projetos/);
});
