import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const html = readFileSync("dist/index.html", "utf8");
const css = readFileSync("dist/graphite.css", "utf8");
const source = readFileSync("dist/graphite.js", "utf8");

test("monochrome edition keeps the name in HTML and puts projects before the process", () => {
  assert.match(html, /<body data-theme="mono">/);
  assert.match(css, /background:#090909; color:#f2f2f2; color-scheme:dark/);
  assert.doesNotMatch(html, /data-theme-select|src="sculpture\.js"/);
  assert.match(html, /<h1 id="hero-title"><span>Gustavo<\/span> <span>Fidelis/);
  assert.match(html, /canvas id="graphite-canvas" aria-hidden="true"/);
  assert.ok(html.indexOf('id="projetos"') < html.indexOf('id="metodo"'));
  assert.ok(html.includes('href="assets/curriculo_gustavo_fidelis_final.pdf"'));
});

function simulate(reduced = false, canvasAvailable = true) {
  const handlers = new Map(), events = new Map(), frames = new Map();
  const width=320, height=188;
  let clock = 1, next = 0, rects = [], isPaused = false, live = false;
  const ink = new Uint8ClampedArray(width * height * 4);
  for (let y=40;y<145;y++) for(let x=22;x<290;x++) ink[(y*width+x)*4+3]=255;
  const offscreen = {
    measureText: () => ({width:275}), fillText(){},save(){},restore(){},scale(){},translate(){},getImageData:()=>({data:ink})
  };
  const onscreen = {
    setTransform(){}, clearRect(){rects=[];}, drawImage(){},beginPath(){},fill(){},
    rect(x,y,size,h){rects.push([x,y,size,h]);}
  };
  const canvas = {getContext:()=>canvasAvailable?onscreen:null};
  const plate = {getBoundingClientRect:()=>({width,height,left:0,top:0}), classList:{add:(name)=>{live=name==="is-live";}},
    addEventListener:(name,fn)=>handlers.set(name,fn)};
  const document = {querySelector: id=>id==="#graphite-plate"?plate:canvas,
    hidden:false,body:{classList:{contains:()=>isPaused}},createElement:()=>({getContext:()=>offscreen}),
    addEventListener:(name,fn)=>events.set(name,fn)};
  runInNewContext(source,{document,window:{ResizeObserver:true,IntersectionObserver:true},devicePixelRatio:2,matchMedia:()=>({matches:reduced}),
    ResizeObserver:class{observe(){}},IntersectionObserver:class{observe(){}},
    performance:{now:()=>clock},requestAnimationFrame:fn=>{frames.set(++next,fn);return next;},
    cancelAnimationFrame:id=>frames.delete(id)});
  const step = ms=>{clock+=ms;const work=[...frames];frames.clear();work.forEach(([,fn])=>fn(clock));};
  return {step, frames, live:()=>live, points:()=>JSON.stringify(rects),
    pointer(x,y){handlers.get("pointermove")?.({clientX:x,clientY:y,pointerType:"mouse",type:"pointermove"});},
    pause(){isPaused=true;events.get("portfolio:motion")?.();}};
}

test("the actual particle loop disperses on pointer motion, reforms and cancels on pause", () => {
  const p=simulate();
  assert.ok(p.live());
  for(let i=0;i<130;i++)p.step(17);
  const settled=p.points();
  p.pointer(100,85);p.step(17);p.pointer(155,91);p.step(17);
  assert.notEqual(p.points(),settled);
  assert.ok(p.frames.size);
  p.pause();
  assert.equal(p.frames.size,0);
  const still=p.points();
  p.pointer(205,90);p.step(17);
  assert.equal(p.points(),still);
});

test("reduced motion renders a static identity and lack of canvas leaves the HTML fallback", () => {
  const still=simulate(true);
  assert.ok(still.live());
  assert.equal(still.frames.size,0);
  const basic=simulate(false,false);
  assert.equal(basic.live(),false);
  assert.equal(basic.frames.size,0);
});
