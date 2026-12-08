import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import assert from "node:assert/strict";
import test from "node:test";
const script=readFileSync("dist/portfolio.js","utf8");
function harness(reduce=false){
  const options={};
  const create=()=>{
    const o={dataset:{},attrs:{},listeners:{},classes:new Set(),setAttribute(k,v){this.attrs[k]=v;},
      addEventListener(k,f){this.listeners[k]=f;},offsetWidth:1};
    o.classList={add:k=>o.classes.add(k),remove:k=>o.classes.delete(k)};
    return o;
  };
  const artifact=create(),motion=create(),button=create(),line=create(),value=create(),status=create(),announcement=create();
  button.closest=()=>artifact;
  const parts={"#portfolio-motion":motion,"#fix-example":button,"#example-line":line,"#example-value":value,"#example-state":status,"#example-announcement":announcement};
  const document={body:{dataset:{}},querySelector:k=>parts[k]};
  runInNewContext(script,{document,matchMedia:()=>({matches:reduce,addEventListener(k,f){options[k]=f;}})});
  return {document,motion,button,artifact,line,value,status,announcement,options};
}
test("the illustrated bug computes a failing total and a passing corrected result",()=>{
  const a=harness();
  assert.equal(a.button.hidden,false);
  a.button.listeners.click();
  assert.equal(a.artifact.dataset.example,"fix");
  assert.match(a.line.textContent,/Math\.max/);
  assert.equal(a.value.textContent,"0");
  assert.equal(a.status.textContent,"Passou");
  assert.equal(a.announcement.textContent,"Teste: passou. Esperado 0; recebido 0.");
  a.button.listeners.click();
  assert.equal(a.artifact.dataset.example,"bug");
  assert.equal(a.value.textContent,"−10");
  assert.equal(a.status.textContent,"Falhou");
  assert.equal(a.announcement.textContent,"Teste: falhou. Esperado 0; recebido -10.");
});
test("motion follows the system preference and can be paused without disabling the example",()=>{
  const a=harness(true);
  assert.equal(a.motion.attrs["aria-pressed"],"true");
  assert.equal(a.document.body.dataset.motion,"off");
  a.button.listeners.click();
  assert.equal(a.status.textContent,"Passou");
  a.motion.listeners.click();
  assert.equal(a.document.body.dataset.motion,"on");
  a.options.change({matches:true});
  assert.equal(a.document.body.dataset.motion,"off");
});
