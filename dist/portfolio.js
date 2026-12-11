/* The project switch is optional: anchor links still work without JavaScript. */
(() => {
  "use strict";
  const screen = document.querySelector("#project-screen");
  const status = document.querySelector("#showcase-status");
  const motion = document.querySelector("#portfolio-motion");
  if (!screen || !status || !motion) return;
  const picks = Array.from(document.querySelectorAll("[data-case-pick]"));
  const scenes = Array.from(screen.querySelectorAll("[data-scene]"));
  const system = matchMedia("(prefers-reduced-motion: reduce)");
  const gsap = window.gsap;
  const glint = screen.querySelector(".screen-glint");
  let paused = false;
  let active = scenes[0];
  let animation;
  let placeX, placeY;
  const stopped = () => system.matches || paused;
  function sync() {
    const still=stopped();
    document.body.dataset.motion=still?"off":"on";
    motion.textContent=system.matches?"Movimento reduzido":still?"Ativar animação":"Pausar animação";
    motion.setAttribute("aria-pressed",String(still));
    motion.disabled=system.matches;
    if (still) {
      animation?.kill(); gsap?.set(scenes,{clearProps:"clipPath,opacity,transform"});
      placeX?.tween?.pause();placeY?.tween?.pause();
    }
  }
  function show(key) {
    const next=scenes.find(scene=>scene.dataset.scene===key);
    if (!next || next===active) return;
    animation?.kill();
    gsap?.set(scenes,{clearProps:"clipPath,opacity,transform"});
    active.hidden=true; next.hidden=false; active=next;
    for(const pick of picks){
      if(pick.dataset.casePick===key)pick.setAttribute("aria-current","true");else pick.removeAttribute("aria-current");
    }
    status.textContent=next.querySelector("h2")?.textContent+" em foco";
    if(!stopped()&&gsap){
      const art=next.querySelector(".scene-art");
      animation=gsap.timeline({defaults:{duration:.46,ease:"power3.out"}})
        .fromTo(next,{clipPath:"inset(0 28% 0 0)",opacity:.2},{clipPath:"inset(0 0% 0 0)",opacity:1,clearProps:"clipPath,opacity"})
        .fromTo(art,{x:24,scale:1.065},{x:0,scale:1,clearProps:"transform"},0);
    }
  }
  picks.forEach((pick,index)=>{
    pick.addEventListener("click",event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();show(pick.dataset.casePick);
    });
    pick.addEventListener("keydown",event=>{
      if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
      event.preventDefault();
      const next=event.key==="Home"?0:event.key==="End"?picks.length-1:(index+(event.key==="ArrowLeft"?-1:1)+picks.length)%picks.length;
      picks[next].focus();show(picks[next].dataset.casePick);
    });
  });
  if(gsap&&glint){
    placeX=gsap.quickTo(glint,"xPercent",{duration:.55,ease:"power3.out"});
    placeY=gsap.quickTo(glint,"yPercent",{duration:.55,ease:"power3.out"});
    screen.addEventListener("pointermove",event=>{
      if(stopped()||event.pointerType!=="mouse")return;
      const r=screen.getBoundingClientRect();
      placeX(((event.clientX-r.left)/r.width-.5)*96);
      placeY(((event.clientY-r.top)/r.height-.5)*63);
    },{passive:true});
    screen.addEventListener("pointerleave",()=>{if(!stopped()){placeX(0);placeY(0);}});
  }
  motion.hidden=false;
  motion.addEventListener("click",()=>{paused=!paused;sync();});
  system.addEventListener("change",sync);
  sync();
})();
