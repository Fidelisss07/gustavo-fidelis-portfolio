/* ============================================================
   MOVIMENTO DOS TEMAS ALTERNATIVOS

   Cada tema tem uma linguagem de animacao propria, e nenhuma
   repete a do outro:

     Terminal   texto que se decodifica ao entrar na tela
     Blueprint  a grade de desenho desliza com o ponteiro

   Pixel (grade de LEDs), Brutalista (steps) e Fluido (manchas
   girando) resolvem o movimento deles em goat.js e looks.css.
   Este arquivo so entra quando o tema correspondente esta ativo
   e devolve tudo ao estado original ao sair.
   ============================================================ */
(() => {
  const root = document.documentElement;
  const reduzido = matchMedia("(prefers-reduced-motion: reduce)");
  const parado = () =>
    reduzido.matches || document.body.classList.contains("motion-paused");

  /* ============================================================
     TERMINAL — o texto chega embaralhado e se resolve
     ============================================================ */
  const GLIFOS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&*/<>[]{}=+-";
  const emCurso = new Set();

  function decodificar(alvo) {
    if (emCurso.has(alvo) || alvo.dataset.jaDecodificou === "1") return;
    const nos = [];
    const passeio = document.createTreeWalker(alvo, NodeFilter.SHOW_TEXT);
    for (let no = passeio.nextNode(); no; no = passeio.nextNode())
      if (no.nodeValue.trim()) nos.push([no, no.nodeValue]);
    if (!nos.length) return;

    const total = nos.reduce((soma, [, texto]) => soma + texto.length, 0);
    const duracao = Math.min(900, 240 + total * 14);
    const inicio = performance.now();
    emCurso.add(alvo);
    alvo.dataset.decodificando = "";
    alvo.dataset.jaDecodificou = "1";

    const restaurar = () => {
      for (const [no, texto] of nos) no.nodeValue = texto;
      delete alvo.dataset.decodificando;
      emCurso.delete(alvo);
    };

    let quadro = 0;
    function passo(agora) {
      // se o tema mudou no meio, devolve o texto na hora
      if (root.dataset.look !== "terminal" || parado()) return restaurar();
      const andamento = Math.min(1, (agora - inicio) / duracao);
      // troca os glifos a cada dois quadros: mais legivel e mais barato
      if (quadro++ % 2 === 0 || andamento === 1) {
        const revelado = andamento * total;
        let vistos = 0;
        for (const [no, texto] of nos) {
          let saida = "";
          for (let i = 0; i < texto.length; i++) {
            const letra = texto[i];
            if (!letra.trim() || vistos + i < revelado) saida += letra;
            else saida += GLIFOS[(Math.random() * GLIFOS.length) | 0];
          }
          no.nodeValue = saida;
          vistos += texto.length;
        }
      }
      if (andamento < 1) requestAnimationFrame(passo);
      else restaurar();
    }
    requestAnimationFrame(passo);
  }

  let observador = null;
  function ligarTerminal() {
    if (observador || parado()) return;
    const alvos = document.querySelectorAll("h2, .statement, .section-kicker");
    observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas)
          if (entrada.isIntersecting) {
            decodificar(entrada.target);
            observador.unobserve(entrada.target);
          }
      },
      { rootMargin: "-12% 0px -12% 0px" },
    );
    alvos.forEach((alvo) => observador.observe(alvo));
  }
  function desligarTerminal() {
    observador?.disconnect();
    observador = null;
    // qualquer animacao em curso devolve o texto no proximo quadro
    emCurso.clear();
    document
      .querySelectorAll("[data-ja-decodificou]")
      .forEach((el) => delete el.dataset.jaDecodificou);
  }

  /* ============================================================
     BLUEPRINT — a grade desliza atras do conteudo
     ============================================================ */
  let alvoX = 0,
    alvoY = 0,
    panoX = 0,
    panoY = 0,
    quadroPano = 0,
    ultimo = 0;

  window.addEventListener(
    "pointermove",
    (evento) => {
      alvoX = (evento.clientX / window.innerWidth - 0.5) * 2;
      alvoY = (evento.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true },
  );

  function lacoPano(agora) {
    quadroPano = requestAnimationFrame(lacoPano);
    if (agora - ultimo < 1000 / 30) return;
    ultimo = agora;
    panoX += (alvoX - panoX) * 0.06;
    panoY += (alvoY - panoY) * 0.06;
    root.style.setProperty("--pano-x", panoX.toFixed(3));
    root.style.setProperty("--pano-y", panoY.toFixed(3));
  }
  function ligarBlueprint() {
    if (quadroPano || parado()) return;
    ultimo = 0;
    quadroPano = requestAnimationFrame(lacoPano);
  }
  function desligarBlueprint() {
    cancelAnimationFrame(quadroPano);
    quadroPano = 0;
    root.style.removeProperty("--pano-x");
    root.style.removeProperty("--pano-y");
  }

  /* ============================================================
     liga e desliga conforme o tema ativo
     ============================================================ */
  function sincronizar() {
    const tema = root.dataset.look;
    if (tema === "terminal") ligarTerminal();
    else desligarTerminal();
    if (tema === "blueprint") ligarBlueprint();
    else desligarBlueprint();
  }

  document.addEventListener("portfolio:lookchange", sincronizar);
  document.addEventListener("portfolio:motion", sincronizar);
  reduzido.addEventListener("change", sincronizar);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) desligarBlueprint();
    else sincronizar();
  });
  sincronizar();
})();
