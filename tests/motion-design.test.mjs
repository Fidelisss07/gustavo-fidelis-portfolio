import {readFileSync} from "node:fs";
import { runInNewContext } from "node:vm";
import assert from "node:assert/strict";
import test from "node:test";
const script=readFileSync("dist/portfolio.js","utf8");
function harness(reduce=false) {
  const listeners={}, events=new WeakMap();
  const keys=["debugarena","amx","inclub"];
  const motion={setAttribute(){}, addEventListener:(type,fn)=>listeners[type]=fn};
  const scenes=keys.map((key,i)=>({dataset:{scene:key},hidden:i!==0,querySelector:()=>({textContent:key})}));
  const screen={querySelectorAll:()=>scenes,querySelector:()=>null};
  const picks=keys.map(key=>{
    const h={dataset:{casePick:key}, attrs:{}, focus(){},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},
      addEventListener(t,fn){const props=events.get(this)??{};props[t]=fn;events.set(this,props);}};
    return h;
  });
  const status={textContent:""};
  const document={body:{dataset:{}},querySelector:key=>({"#project-screen":screen,"#showcase-status":status,"#portfolio-motion":motion})[key],querySelectorAll:()=>picks};
  runInNewContext(script,{document,window:{},matchMedia:()=>({matches:reduce,addEventListener(){}})});
  return {motion,scenes,picks,status,document,click(i){events.get(picks[i]).click({preventDefault(){}});},pause(){listeners.click();}};
}
test("the showcase switches to the requested real project even without GSAP",()=>{
  const a=harness();a.click(1);assert.deepEqual(a.scenes.map(s=>s.hidden),[true,false,true]);assert.equal(a.picks[1].attrs["aria-current"],"true");assert.equal(a.status.textContent,"amx em foco");
  a.click(2);assert.deepEqual(a.scenes.map(s=>s.hidden),[true,true,false]);
});
test("motion can be paused and follows the system preference",()=>{
  const a=harness();a.pause();assert.equal(a.document.body.dataset.motion,"off");
  const b=harness(true);assert.equal(b.document.body.dataset.motion,"off");assert.equal(b.motion.disabled,true);
});
