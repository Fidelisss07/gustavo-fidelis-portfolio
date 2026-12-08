/* Graphite wordmark: relief typography with a velocity-driven particle wake. */
(() => {
  "use strict";
  const plate = document.querySelector("#graphite-plate");
  const canvas = document.querySelector("#graphite-canvas");
  const ctx = canvas?.getContext("2d");
  if (!plate || !ctx) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const light = { x: .28, y: .34 };
  const engine = window.gsap;
  const castX = engine?.quickTo(light, "x", { duration: .62, ease: "power3.out" });
  const castY = engine?.quickTo(light, "y", { duration: .62, ease: "power3.out" });
  const ink = Array.from({ length: 14 }, (_, i) => {
    const c = Math.round(62 + i * 14.5);
    return "rgb(" + c + "," + c + "," + c + ")";
  });
  const pointer = { x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, at: -Infinity, active: false };
  let width = 0, height = 0, glow = 0, intro = 0, grains = [], id = 0, last = 0, visible = true, seeded = 4139;
  let shadowInk;
  const clip = (n,l,h) => Math.max(l,Math.min(h,n));
  const random = () => ((seeded = (Math.imul(seeded, 1664525) + 1013904223) >>> 0) / 4294967296);
  const paused = () => reduce.matches || document.body.classList.contains("motion-paused");
  const launch = () => {
    if (!paused() && !document.hidden && visible && !id) id = requestAnimationFrame(tick);
  };

  function build() {
    const { width: w, height: h } = plate.getBoundingClientRect();
    if (w < 12 || h < 12) return;
    if (width === Math.floor(w) && height === Math.floor(h) && grains.length) return;
    width = Math.floor(w); height = Math.floor(h);
    const dpr = Math.min(1.6, devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mask = document.createElement("canvas");
    mask.width = width; mask.height = height;
    const m = mask.getContext("2d", { willReadFrequently: true });
    if (!m) return;
    const size = Math.floor(Math.min(height * .405, width * .189));
    const left = width * .033;
    m.font = "800 " + size + "px Manrope, Arial, sans-serif";
    m.textBaseline = "alphabetic";
    m.fillStyle = "#fff";
    const names = ["GUSTAVO", "FIDELIS."];
    const gap = size * .87;
    names.forEach((name, i) => {
      const full = m.measureText(name).width;
      const stretched = (width * (i ? .815 : .932)) / full;
      const y = height / 2 - gap * .5 + size * .34 + i * gap;
      m.save();
      m.translate(left, y);
      m.scale(stretched, 1);
      m.fillText(name, 0, 0);
      m.restore();
    });
    shadowInk = mask;
    const pixels = m.getImageData(0, 0, width, height).data;
    const at = (x,y) => x>=0 && y>=0 && x<width && y<height ? pixels[(y*width+x)*4+3] : 0;
    const step = width < 520 ? 1.75 : 2.3;
    grains = [];
    seeded = 4139;
    for (let yy = 1; yy < height; yy += step) for (let xx = 1; xx < width; xx += step) {
      const x = Math.floor(xx + random() * step); const y = Math.floor(yy + random() * step);
      if (at(x,y)<130) continue;
      if (grains.length > 16600) break;
      const edge = [at(x-2,y),at(x+2,y),at(x,y-2),at(x,y+2)].some(a=>a<100);
      const z = random();
      grains.push({ bx:x,by:y,x,y,dx:0,dy:0,z, depth:0,dz:0,
        grain:.46+step*(.3+random()*.55),
        shade:edge ? 11.5+random()*1.7 : 8+random()*4.8, anchor:random()<.19 });
    }
    if (grains.length < 200) return;
    plate.classList.add("is-live");
    intro = paused() ? 0 : performance.now();
    if (intro) {
      for (const p of grains) {
        if (p.anchor) continue;
        p.x += (random() - .53) * (width < 520 ? 14 : 36) * (p.z + .38);
        p.y += (random() - .5) * (width < 520 ? 8 : 18);
      }
    }
    render(performance.now());
    launch();
  }

  function render(t) {
    ctx.clearRect(0,0,width,height);
    if (shadowInk) {
      ctx.globalAlpha = .17;
      ctx.drawImage(shadowInk, 1, 3, width, height);
      ctx.globalAlpha = 1;
    }
    const buckets = Array.from({length:ink.length},()=>[]);
    const sweep = intro ? Math.max(0, 1-(t-intro)/1200) : 0;
    for (const p of grains) {
      const ray = Math.max(0,1-Math.hypot((p.bx/width-light.x)*1.9,(p.by/height-light.y)*1.1));
      const gleam = sweep * Math.max(0,1-Math.abs(p.bx/width-(1-sweep))*4.4);
      const sh = Math.floor(clip(p.shade - 2.1 + 2.35*ray + gleam*1.5 + p.depth*.055,0,13));
      buckets[sh].push(p);
    }
    for (let i=0;i<buckets.length;i++) {
      ctx.fillStyle=ink[i];ctx.beginPath();
      for (const p of buckets[i]) {
        const z=1+clip(p.depth,-10,48)*.008;
        const size=p.grain*z;
        const x=p.x+(p.x-width*.5)*(z-1)*.22;
        const y=p.y+(p.y-height*.5)*(z-1)*.23;
        ctx.rect(x,y,size*(1+Math.min(.8,Math.abs(p.dx)*.041)),size);
      }
      ctx.fill();
    }
  }

  function tick(t) {
    id=0;
    if (paused() || document.hidden || !visible) {last=0;return;}
    const dt=last ? clip((t-last)/16.66,.55,1.65) : 1;
    last=t;
    const age=t-pointer.at;
    const wind=age < 190 ? (1-age/190)**2 : 0;
    const rad=clip(width*.154,52,132), rad2=rad*rad;
    const lenX=pointer.x-pointer.px, lenY=pointer.y-pointer.py, len2=lenX**2+lenY**2;
    let energy = 0;
    for (const p of grains) {
      if (wind && !p.anchor) {
        const k=len2>1 ? clip(((p.x-pointer.px)*lenX+(p.y-pointer.py)*lenY)/len2,0,1):1;
        const ix=pointer.px+k*lenX,iy=pointer.py+k*lenY;
        const ax=p.x-ix,ay=p.y-iy,dist2=ax*ax+ay*ay;
        if (dist2<rad2) {
          const dist=Math.sqrt(dist2)||1;
          const f=(1-dist/rad)**2*wind*(.65+p.z*.63);
          p.dx+=(pointer.vx*.68+ax/dist*3.1)*f*dt;
          p.dy+=(pointer.vy*.60+ay/dist*3.1 - 1.05)*f*dt;
          p.dz+=(1.3+Math.abs(pointer.vx)*.12)*f*dt;
        }
      }
      const spring = p.anchor ? .055 : .018 + p.z*.014;
      p.dx=(p.dx+(p.bx-p.x)*spring*dt)*Math.pow(.875,dt);
      p.dy=(p.dy+(p.by-p.y)*spring*dt)*Math.pow(.875,dt);
      p.dz=(p.dz-p.depth*.036*dt)*Math.pow(.846,dt);
      p.x+=p.dx*dt; p.y+=p.dy*dt; p.depth+=p.dz*dt;
      energy=Math.max(energy,Math.abs(p.bx-p.x)+Math.abs(p.by-p.y)+Math.abs(p.depth));
    }
    if (intro && t-intro>1350) intro=0;
    render(t);
    if (wind || energy>.3 || intro || t<glow) launch(); else last=0;
  }

  function move(e) {
    if (paused() || (e.pointerType==="touch" && e.type==="pointermove" && !pointer.active)) return;
    const a=plate.getBoundingClientRect(), now=performance.now();
    const x=e.clientX-a.left,y=e.clientY-a.top;
    const recent=pointer.active && now-pointer.at<120;
    pointer.px=recent?pointer.x:x;pointer.py=recent?pointer.y:y;
    const dt=Math.max(.65,(now-pointer.at)/16.66);
    pointer.vx=recent?clip((x-pointer.x)/dt,-46,46):0;
    pointer.vy=recent?clip((y-pointer.y)/dt,-36,36):0;
    pointer.x=x; pointer.y=y; pointer.at=now;pointer.active=true;
    const nx=clip(x/width,0,1),ny=clip(y/height,0,1);
    if (castX&&castY) {castX(nx);castY(ny);} else {light.x=nx;light.y=ny;}
    glow=now+650;
    launch();
  }

  function sync() {
    if (paused()) {
      if (id) cancelAnimationFrame(id);
      id=0;last=0;intro=0;pointer.at=-Infinity;pointer.active=false;
      castX?.tween?.pause();castY?.tween?.pause();
      light.x=.28;light.y=.34;
      for (const p of grains) {p.x=p.bx;p.y=p.by;p.dx=p.dy=p.depth=p.dz=0;}
      render(performance.now());
    } else launch();
  }
  plate.addEventListener("pointermove",move,{passive:true});
  plate.addEventListener("pointerdown",move,{passive:true});
  for (const type of ["pointerleave","pointerup","pointercancel"]) plate.addEventListener(type,()=>{pointer.active=false;});
  document.addEventListener("portfolio:motion",sync);
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){cancelAnimationFrame(id);id=0;last=0;}else launch();
  });
  if ("ResizeObserver" in window) new ResizeObserver(build).observe(plate);
  else addEventListener("resize",build,{passive:true});
  if ("IntersectionObserver" in window) new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;if(visible)launch();else{cancelAnimationFrame(id);id=0;last=0;}
  }).observe(plate);
  build();
  document.fonts?.ready.then(()=>{width=0;build();});
})();
