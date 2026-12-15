/* ============================================================
   TEMAS — cinco temas principais, cada um com as mesmas sete
   variacoes de cor.

   Dois atributos na raiz, e so isso:
     data-look  = tema principal (ausente = Claro, o original)
     data-skin  = variacao de cor

   Nada aqui roda com o tema Claro ativo, fora o proprio menu.
   O arquivo nao toca em app.js nem em sculpture.js: conversa com
   eles so por eventos e classes que o projeto ja usa
   (portfolio:motion, .motion-paused).
   ============================================================ */
(() => {
  const root = document.documentElement;
  const LOOK_STORE = "gustavo-portfolio-look";
  const COLOR_STORE = "gustavo-portfolio-skin";
  const LOOKS = ["claro", "pixel", "terminal", "blueprint", "brutal", "fluido"];
  const COLORS = ["gelo", "roxo", "rosa", "ciano", "verde", "vermelho", "amarelo"];
  const DEFAULT_COLOR = "gelo";
  // cada tema chega na cor que melhor o apresenta; assim que o
  // visitante escolhe uma cor, a escolha dele passa a mandar
  const COR_DA_CASA = {
    pixel: "gelo",
    terminal: "verde",
    blueprint: "ciano",
    brutal: "amarelo",
    fluido: "roxo",
  };

  const picker = document.querySelector("#look-picker");
  const lookButtons = [...document.querySelectorAll("[data-look-select]")];
  const lookName = document.querySelector("#look-current-name");
  const lookStatus = document.querySelector("#look-status");
  const dots = [...document.querySelectorAll(".ice-dot")];
  if (!picker || !lookButtons.length || !dots.length) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let look = "claro";
  let color = DEFAULT_COLOR;
  let corEscolhida = false;
  try {
    const l = localStorage.getItem(LOOK_STORE);
    const c = localStorage.getItem(COLOR_STORE);
    if (LOOKS.includes(l)) look = l;
    if (COLORS.includes(c)) {
      color = c;
      corEscolhida = true;
    }
  } catch {}

  function apply({ look: nextLook = look, color: nextColor, cordoVisitante = false } = {}) {
    look = LOOKS.includes(nextLook) ? nextLook : "claro";
    if (cordoVisitante) corEscolhida = true;
    if (COLORS.includes(nextColor)) color = nextColor;
    else if (!corEscolhida) color = COR_DA_CASA[look] ?? DEFAULT_COLOR;
    const alt = look !== "claro";
    if (alt) {
      root.dataset.look = look;
      root.dataset.skin = color;
    } else {
      delete root.dataset.look;
      delete root.dataset.skin;
    }
    const button = lookButtons.find((b) => b.dataset.lookSelect === look);
    lookButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    if (lookName) lookName.textContent = button?.dataset.lookName ?? "Claro";
    if (lookStatus)
      lookStatus.textContent = `${button?.dataset.lookName ?? "Claro"} · ${button?.dataset.lookNote ?? ""}`;
    dots.forEach((dot) => {
      const on = alt && dot.dataset.ice === color;
      dot.setAttribute("aria-checked", String(on));
      dot.tabIndex = dot.dataset.ice === color ? 0 : -1;
    });
    try {
      localStorage.setItem(LOOK_STORE, look);
      // so guarda a cor depois que o visitante escolher uma: antes
      // disso cada tema abre na cor da casa dele
      if (corEscolhida) localStorage.setItem(COLOR_STORE, color);
    } catch {}
    document.dispatchEvent(
      new CustomEvent("portfolio:lookchange", { detail: { look: alt ? look : null, color } }),
    );
  }

  lookButtons.forEach((button) => {
    button.addEventListener("click", () => {
      apply({ look: button.dataset.lookSelect });
      picker.open = false;
      picker.querySelector("summary").focus();
    });
  });
  document.addEventListener("click", (event) => {
    if (picker.open && !picker.contains(event.target)) picker.open = false;
  });
  picker.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && picker.open) {
      picker.open = false;
      picker.querySelector("summary").focus();
    }
  });

  /* as bolinhas trocam a cor; se o visitante ainda estiver no Claro,
     escolher uma cor entra no ultimo tema usado (ou no Pixel) */
  dots.forEach((dot) => {
    dot.addEventListener("click", () =>
      apply({ color: dot.dataset.ice, look: look === "claro" ? "pixel" : look, cordoVisitante: true }),
    );
  });
  document.querySelector("#ice-dots")?.addEventListener("keydown", (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    let next = null;
    if (step) {
      const here = dots.findIndex((d) => d === document.activeElement);
      next = dots[(here + step + dots.length) % dots.length];
    } else if (event.key === "Home") next = dots[0];
    else if (event.key === "End") next = dots[dots.length - 1];
    if (!next) return;
    event.preventDefault();
    apply({ color: next.dataset.ice, look: look === "claro" ? "pixel" : look, cordoVisitante: true });
    next.focus();
  });

  /* o atributo ja foi escrito antes da pintura pelo script do <head>;
     aqui so sincronizamos os controles com o que esta na tela. */
  apply();

  /* ---------- paleta: lida das variaveis CSS, nunca fixada aqui ---------- */
  const palette = { g1: [255, 255, 255], g2: [215, 220, 255], g3: [169, 184, 255], frost: 1 };
  function hex(value) {
    const s = value.trim().replace("#", "");
    const full = s.length === 3 ? s.replace(/./g, (c) => c + c) : s;
    const n = parseInt(full, 16);
    return Number.isNaN(n) ? [255, 255, 255] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function readPalette() {
    const cs = getComputedStyle(root);
    palette.g1 = hex(cs.getPropertyValue("--g1"));
    palette.g2 = hex(cs.getPropertyValue("--g2"));
    palette.g3 = hex(cs.getPropertyValue("--g3"));
    palette.frost = parseFloat(cs.getPropertyValue("--g-frost")) || 0;
  }

  /* ============================================================
     CAMPO DE PIXELS
     A malha estatica (a grande maioria das celulas) e desenhada
     uma vez num canvas fora da tela e so reaproveitada; por cima
     ficam as celulas "de frente", que recebem parallax maior, e
     os piscas. Assim o quadro custa 1 blit + poucas centenas de
     retangulos, em vez de milhares.
     ============================================================ */
  const canvas = document.querySelector("#pixel-field");
  const ctx = canvas?.getContext("2d", { alpha: false });
  if (!canvas || !ctx) return;

  const CELL = 36;
  const SQUARE = 26;
  const BG = "#07060a";

  const far = document.createElement("canvas");
  const farCtx = far.getContext("2d");

  let cols = 0,
    rows = 0,
    dpr = 1,
    width = 0,
    height = 0;
  let amp = new Float32Array(0); // brilho estatico por celula
  let near = []; // indices das celulas da camada da frente
  let energy = new Float32Array(0); // pisca: brilho atual
  let peak = new Float32Array(0); // alvo de cada pisca
  let phase = new Uint8Array(0); // 1 subindo, 2 apagando
  let active = []; // celulas com energia > 0 neste quadro
  let colors = null; // Uint8ClampedArray rgb por celula

  const smooth = (edge0, edge1, x) => {
    const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  };
  function noise(x, y) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function layout() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    canvas.width = far.width = Math.round(width * dpr);
    canvas.height = far.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    farCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cols = Math.ceil(width / CELL) + 1;
    rows = Math.ceil(height / CELL) + 1;
    const total = cols * rows;
    amp = new Float32Array(total);
    energy = new Float32Array(total);
    peak = new Float32Array(total);
    phase = new Uint8Array(total);
    active.length = 0;
    colors = new Uint8ClampedArray(total * 3);
    near = [];

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        const u = (x * CELL + SQUARE / 2) / width;
        const v = (y * CELL + SQUARE / 2) / height;
        // vinheta: queda horizontal e vertical somadas. as laterais
        // acendem antes do topo, como na referencia; o centro zera.
        const fx = smooth(0.34, 1.0, Math.abs(u - 0.5) * 2);
        const fy = smooth(0.52, 1.0, Math.abs(v - 0.5) * 2);
        let glow = Math.min(1.22, fx * 0.95 + fy * 0.38);
        glow = Math.pow(glow, 1.55);
        // variacao fixa por celula: e o que da o aspecto de LED solto
        const speckle = 0.26 + 0.98 * noise(x, y);
        amp[i] = glow * speckle;
        if (noise(x + 7919, y + 104729) > 0.945) near.push(i);
      }
    }
    recolor();
  }

  function recolor() {
    if (!colors) return;
    // o gelo e quase branco: sem conter o campo, o fundo inteiro clareia
    const scale = palette.frost ? 0.47 : 0.66;
    const [r1, g1b, b1] = palette.g1.map((c) => c * scale);
    const [r2, g2b, b2] = palette.g2.map((c) => c * scale);
    const [r3, g3b, b3] = palette.g3.map((c) => c * scale);
    for (let y = 0; y < rows; y++) {
      const v = Math.min(1, (y * CELL) / Math.max(1, height));
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        const u = Math.min(1, (x * CELL) / Math.max(1, width));
        // esquerda puxa g1, direita puxa g2, e g3 entra pela vertical
        let r = r1 + (r2 - r1) * u;
        let g = g1b + (g2b - g1b) * u;
        let b = b1 + (b2 - b1) * u;
        const k = v * (palette.frost ? 0.62 : 0.4);
        colors[i * 3] = r + (r3 - r) * k;
        colors[i * 3 + 1] = g + (g3b - g) * k;
        colors[i * 3 + 2] = b + (b3 - b) * k;
      }
    }
    paintFar();
  }

  /* a malha de fundo, desenhada uma vez por tema/redimensionamento */
  function paintFar() {
    farCtx.clearRect(0, 0, width, height);
    const nearSet = new Set(near);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        if (nearSet.has(i) || amp[i] < 0.025) continue;
        farCtx.fillStyle = `rgb(${colors[i * 3] * amp[i] | 0},${(colors[i * 3 + 1] * amp[i]) | 0},${(colors[i * 3 + 2] * amp[i]) | 0})`;
        farCtx.fillRect(x * CELL, y * CELL, SQUARE, SQUARE);
      }
    }
  }

  /* ---------- ponteiro e estado de movimento ---------- */
  let aimX = 0,
    aimY = 0,
    panX = 0,
    panY = 0;
  let raf = 0,
    last = 0;
  const FRAME = 1000 / 30; // o teto de 30 fps pedido

  const still = () => reduced.matches || document.body.classList.contains("motion-paused");

  window.addEventListener(
    "pointermove",
    (event) => {
      aimX = (event.clientX / window.innerWidth - 0.5) * 2;
      aimY = (event.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true },
  );

  function render() {
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, width, height);

    // camada de tras: a malha inteira, deslocada de leve
    ctx.drawImage(far, panX * 3.5, panY * 3, width, height);

    // camada da frente: quadrados maiores e parallax maior -> profundidade
    const ox = panX * 11,
      oy = panY * 9;
    for (let k = 0; k < near.length; k++) {
      const i = near[k];
      const a = amp[i];
      if (a < 0.025) continue;
      const x = (i % cols) * CELL + ox;
      const y = ((i / cols) | 0) * CELL + oy;
      ctx.fillStyle = `rgb(${(colors[i * 3] * a) | 0},${(colors[i * 3 + 1] * a) | 0},${(colors[i * 3 + 2] * a) | 0})`;
      ctx.fillRect(x, y, SQUARE + 2, SQUARE + 2);
    }

    // piscas, por cima de tudo
    const white = palette.frost ? 0.5 : 0.2;
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      const e = energy[i];
      const lit = amp[i] + e;
      const flash = Math.min(1, e) * 255 * white;
      const r = Math.min(255, colors[i * 3] * lit + flash) | 0;
      const g = Math.min(255, colors[i * 3 + 1] * lit + flash) | 0;
      const b = Math.min(255, colors[i * 3 + 2] * lit + flash) | 0;
      const x = (i % cols) * CELL + panX * 6;
      const y = ((i / cols) | 0) * CELL + panY * 5;
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.globalAlpha = Math.min(0.42, e * 0.28);
      ctx.fillRect(x - 5, y - 5, SQUARE + 10, SQUARE + 10);
      ctx.globalAlpha = 1;
      ctx.fillRect(x, y, SQUARE, SQUARE);
    }
  }

  function tick() {
    // gelo: flashes brancos rapidos e raros. os outros: pisca mais solto.
    // gelo: faisca rapida e rara, como luz batendo numa faceta.
    // os outros: pisca mais frequente e mais solto.
    const decay = palette.frost ? 0.78 : 0.88;
    for (let k = active.length - 1; k >= 0; k--) {
      const i = active[k];
      if (phase[i] === 1) {
        energy[i] = Math.min(peak[i], energy[i] * 2.4);
        if (energy[i] >= peak[i]) phase[i] = 2;
      } else {
        energy[i] *= decay;
        if (energy[i] < 0.012) {
          energy[i] = 0;
          phase[i] = 0;
          active.splice(k, 1);
        }
      }
    }
    const total = cols * rows;
    const births = palette.frost ? 2 : 6;
    for (let n = 0; n < births; n++) {
      const i = (Math.random() * total) | 0;
      if (amp[i] < 0.05 || phase[i]) continue;
      peak[i] = palette.frost ? 1.1 + Math.random() * 0.7 : 0.6 + Math.random() * 0.7;
      energy[i] = 0.12;
      phase[i] = 1;
      active.push(i);
    }
    panX += (aimX - panX) * 0.055;
    panY += (aimY - panY) * 0.055;
    render();
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (now - last < FRAME) return;
    last = now;
    tick();
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  function start() {
    if (raf || root.dataset.look !== "pixel") return;
    if (still()) {
      // sem movimento: um quadro parado, nada de pisca
      active.length = 0;
      energy.fill(0);
      phase.fill(0);
      panX = panY = 0;
      render();
      return;
    }
    last = 0;
    raf = requestAnimationFrame(loop);
  }
  function restart() {
    stop();
    start();
  }

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (root.dataset.look !== "pixel") return;
      layout();
      restart();
    }, 140);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });
  document.addEventListener("portfolio:motion", restart);
  reduced.addEventListener("change", restart);

  document.addEventListener("portfolio:lookchange", (event) => {
    readPalette();
    if (event.detail.look !== "pixel") {
      stop();
      return;
    }
    layout();
    restart();
  });

  readPalette();
  if (root.dataset.look === "pixel") {
    layout();
    start();
  }

  /* ============================================================
     CRISTAL DE GELO — WebGL cru, como a escultura original do
     site. Um icosaedro subdividido, com o raio deformado por uma
     funcao suave: vira um lasca de cristal, nunca uma bola.
     Facetas planas, franja de Fresnel e um falso interior visto
     pelo raio refratado.
     ============================================================ */
  const shard = document.querySelector("#ice-crystal");
  if (!shard) return;
  let gl = null,
    program = null,
    bufSolido = null,
    bufArame = null,
    contaArame = 0,
    count = 0,
    uni = {},
    crystalRaf = 0,
    born = 0;

  function buildGeometry() {
    const t = (1 + Math.sqrt(5)) / 2;
    const unit = (v) => {
      const l = Math.hypot(v[0], v[1], v[2]);
      return [v[0] / l, v[1] / l, v[2] / l];
    };
    let points = [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
    ].map(unit);
    let faces = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
    ];
    // sem subdividir: 20 facetas largas leem como pedra lapidada.
    // a deformacao depende so da direcao, entao a malha segue fechada,
    // e o achatamento em x/z alonga a peca numa lasca em vez de bola.
    points = points.map(([x, y, z]) => {
      const r =
        1 +
        0.22 * Math.sin(2.9 * x + 0.6) * Math.cos(2.4 * y) +
        0.16 * Math.sin(2.1 * z + 1.4);
      return [x * r * 0.82, y * r * 1.28, z * r * 0.82];
    });
    // normais planas: cada triangulo ganha seus proprios vertices
    const data = [];
    const linhas = [];
    for (const [a, b, c] of faces) {
      const A = points[a], B = points[b], C = points[c];
      const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      n = unit(n);
      for (const P of [A, B, C]) data.push(P[0], P[1], P[2], n[0], n[1], n[2]);
      // as tres arestas do triangulo, para desenhar em linhas
      for (const [P, Q] of [[A, B], [B, C], [C, A]])
        linhas.push(P[0], P[1], P[2], n[0], n[1], n[2], Q[0], Q[1], Q[2], n[0], n[1], n[2]);
    }
    return { solido: new Float32Array(data), arame: new Float32Array(linhas) };
  }

  const VERT = `
    precision mediump float;
    attribute vec3 position; attribute vec3 normal;
    uniform mat4 model; uniform mat4 projection;
    uniform float morph; uniform float time;
    varying vec3 vPos; varying vec3 vNormal;
    void main(){
      vec3 base = position;
      // no Fluido a peca respira: os vertices andam pela propria normal
      if (morph > 0.) {
        float onda = sin(base.x * 2.3 + time * .9) * cos(base.y * 1.9 - time * .7)
                   + sin(base.z * 2.7 + time * 1.1);
        base += normal * onda * morph * .22;
      }
      vec4 p = model * vec4(base, 1.);
      vPos = p.xyz; vNormal = mat3(model) * normal;
      gl_Position = projection * vec4(p.xyz - vec3(0., 0., 5.8), 1.);
    }`;
  const FRAG = `
    precision mediump float;
    varying vec3 vPos; varying vec3 vNormal;
    uniform vec3 c1; uniform vec3 c2; uniform vec3 c3;
    uniform vec2 pointer; uniform float time; uniform float frost; uniform float gain;
    uniform float wire; uniform float chapado;
    void main(){
      // arame (Terminal, Blueprint) e silhueta chapada (Brutalista)
      // nao precisam de iluminacao nenhuma
      if (wire > .5) { gl_FragColor = vec4(mix(c1, vec3(1.), .2) * gain, 1.); return; }
      if (chapado > .5) { gl_FragColor = vec4(vec3(.043), 1.); return; }
      vec3 n = normalize(vNormal);
      vec3 view = normalize(vec3(0., 0., 5.8) - vPos);
      float fres = pow(1. - max(0., dot(n, view)), 2.6);
      vec3 key = normalize(vec3(pointer.x * 1.5 + .45, pointer.y * 1.2 + .9, 1.15));
      float diff = max(0., dot(n, key));
      vec3 refl = reflect(-key, n);
      float broad = pow(max(0., dot(refl, view)), 16.);
      float glintHot = pow(max(0., dot(refl, view)), 110.);
      // luz de recorte vinda de tras: separa a peca do fundo escuro
      float rim = pow(1. - max(0., dot(n, normalize(vec3(-.85, .25, .35)))), 3.2);
      // o raio refratado percorre o degrade do tema: faz as vezes de interior
      vec3 refr = refract(-view, n, .72);
      vec3 inner = mix(c1, c2, clamp(refr.y * .5 + .5, 0., 1.));
      inner = mix(inner, c3, clamp(refr.x * .5 + .5, 0., 1.) * .62);
      // cada faceta recebe um desvio proprio: sem isso a peca
      // le como plastico liso, nao como pedra lapidada
      float facet = fract(sin(dot(n, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
      // gelo de verdade tem sombra azul e realce branco: a face
      // apagada puxa c3, a iluminada vai para c1
      vec3 body = mix(c2 * .5, c1 * .95, diff);
      vec3 col = body * (.2 + 2.15 * diff) * (.72 + .62 * facet);
      col = mix(col, inner * 1.1, .16);
      col += mix(c1, c3, .34) * fres * 1.25;
      col += c2 * rim * .75;
      // os realces carregam a cor do tema: branco puro apagaria a paleta
      col += mix(vec3(1.), c1, .45) * broad * .3;
      col += mix(vec3(1.), c2, .25) * glintHot * (1.5 + 1.5 * frost);
      // cintilancia de cristal: so no gelo
      float glint = pow(fres, 3.) * (.5 + .5 * sin(time * 2.1 + vPos.y * 9. + vPos.x * 6.));
      col += vec3(.86, .93, 1.) * glint * frost * .85;
      col = col / (col + vec3(1.15));
      col = pow(col, vec3(.76)) * gain;
      // cristal nao e pedra: o corpo deixa passar e as quinas fecham.
      // somando as facetas, o interior acende sozinho.
      float a = clamp(.15 + .72 * fres, 0., 1.);
      gl_FragColor = vec4(col * a, a);
    }`;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  function initCrystal() {
    if (gl) return true;
    gl = shard.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!gl) return false;
    try {
      program = gl.createProgram();
      gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("link");
    } catch {
      gl = null;
      shard.style.display = "none";
      return false;
    }
    gl.useProgram(program);
    const geo = buildGeometry();
    count = geo.solido.length / 6;
    contaArame = geo.arame.length / 6;
    bufSolido = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bufSolido);
    gl.bufferData(gl.ARRAY_BUFFER, geo.solido, gl.STATIC_DRAW);
    bufArame = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bufArame);
    gl.bufferData(gl.ARRAY_BUFFER, geo.arame, gl.STATIC_DRAW);
    for (const name of ["model", "projection", "c1", "c2", "c3", "pointer", "time", "frost",
                        "gain", "wire", "chapado", "morph"])
      uni[name] = gl.getUniformLocation(program, name);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
    born = performance.now();
    return true;
  }

  function sizeCrystal() {
    const r = shard.getBoundingClientRect();
    if (!r.width || !r.height) return 1;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    shard.width = Math.round(r.width * ratio);
    shard.height = Math.round(r.height * ratio);
    gl.viewport(0, 0, shard.width, shard.height);
    return r.width / r.height;
  }

  /* cada tema desenha o mesmo cristal de um jeito proprio */
  const MODOS = {
    pixel:     { solido: 1, arame: 0, soma: 1, profundidade: 0, nucleo: 1, morph: 0, escala: 0.90, passos: 0 },
    terminal:  { solido: 0, arame: 1, soma: 1, profundidade: 0, nucleo: 1, morph: 0, escala: 0.92, passos: 0 },
    blueprint: { solido: 0, arame: 1, soma: 1, profundidade: 0, nucleo: 0, morph: 0, escala: 0.96, passos: 0, desenha: 1 },
    brutal:    { solido: 1, arame: 1, soma: 0, profundidade: 1, nucleo: 0, morph: 0, escala: 0.88, passos: 12, chapado: 1 },
    fluido:    { solido: 1, arame: 0, soma: 1, profundidade: 0, nucleo: 1, morph: 1, escala: 0.98, passos: 0 },
  };

  function aponta(buffer) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const [name, offset] of [["position", 0], ["normal", 12]]) {
      const loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, offset);
    }
  }

  function drawCrystal(now) {
    const m = MODOS[root.dataset.look] || MODOS.pixel;
    const aspect = sizeCrystal();
    const f = 1 / Math.tan(0.62 / 2);
    gl.uniformMatrix4fv(uni.projection, false, new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, -1.002, -1,
      0, 0, -0.2002, 0,
    ]));
    let t = still() ? 2.4 : (now - born) / 1000;
    let rx = 0.32 + Math.sin(t * 0.17) * 0.24 + panY * 0.3;
    let ry = t * 0.21 + panX * 0.45;
    // Brutalista nao suaviza nada: a rotacao anda aos saltos
    if (m.passos) {
      const salto = (2 * Math.PI) / m.passos;
      rx = Math.round(rx / salto) * salto;
      ry = Math.round(ry / salto) * salto;
    }
    const model = (ax, ay, sc) => {
      const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
      return new Float32Array([
        cy * sc, 0, -sy * sc, 0,
        sy * sx * sc, cx * sc, cy * sx * sc, 0,
        sy * cx * sc, -sx * sc, cy * cx * sc, 0,
        0, 0, 0, 1,
      ]);
    };
    const norm = (c) => [c[0] / 255, c[1] / 255, c[2] / 255];
    gl.uniform3fv(uni.c1, norm(palette.g1));
    gl.uniform3fv(uni.c2, norm(palette.g2));
    gl.uniform3fv(uni.c3, norm(palette.g3));
    gl.uniform2f(uni.pointer, panX, -panY);
    gl.uniform1f(uni.time, t);
    gl.uniform1f(uni.frost, palette.frost);
    gl.uniform1f(uni.morph, m.morph);

    if (m.soma) gl.blendFunc(gl.ONE, gl.ONE);
    else gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    if (m.profundidade) gl.enable(gl.DEPTH_TEST);
    else gl.disable(gl.DEPTH_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    if (m.solido) {
      aponta(bufSolido);
      gl.uniform1f(uni.wire, 0);
      gl.uniform1f(uni.chapado, m.chapado || 0);
      gl.uniformMatrix4fv(uni.model, false, model(rx, ry, m.escala));
      gl.uniform1f(uni.gain, 0.82);
      gl.drawArrays(gl.TRIANGLES, 0, count);
      if (m.nucleo) {
        // nucleo girando ao contrario: da volume ao que esta "dentro"
        gl.uniformMatrix4fv(uni.model, false, model(-rx * 0.8, -ry * 0.65, m.escala * 0.51));
        gl.uniform1f(uni.gain, 0.4);
        gl.drawArrays(gl.TRIANGLES, 0, count);
      }
    }
    if (m.arame) {
      aponta(bufArame);
      gl.uniform1f(uni.wire, 1);
      gl.uniform1f(uni.chapado, 0);
      gl.uniformMatrix4fv(uni.model, false, model(rx, ry, m.escala));
      gl.uniform1f(uni.gain, m.solido ? 0.9 : m.desenha ? 0.55 : 0.8);
      // Blueprint se desenha sozinho: so um prefixo das arestas aparece,
      // e o prefixo cresce em laco, como um traco sendo puxado
      let ate = contaArame;
      if (m.desenha && !still()) {
        const volta = (t % 7) / 7;
        ate = Math.max(2, Math.round(contaArame * Math.min(1, volta * 1.9)) & ~1);
      }
      gl.drawArrays(gl.LINES, 0, ate);
      if (m.nucleo) {
        gl.uniformMatrix4fv(uni.model, false, model(-rx * 0.8, -ry * 0.65, m.escala * 0.51));
        gl.uniform1f(uni.gain, 0.42);
        gl.drawArrays(gl.LINES, 0, contaArame);
      }
    }
  }

  function crystalLoop(now) {
    crystalRaf = requestAnimationFrame(crystalLoop);
    drawCrystal(now);
  }
  function startCrystal() {
    if (!root.dataset.look || crystalRaf) return;
    if (!initCrystal()) return;
    if (still()) {
      drawCrystal(performance.now());
      return;
    }
    crystalRaf = requestAnimationFrame(crystalLoop);
  }
  function stopCrystal() {
    cancelAnimationFrame(crystalRaf);
    crystalRaf = 0;
  }

  document.addEventListener("portfolio:lookchange", (event) => {
    if (!event.detail.look) return stopCrystal();
    startCrystal();
    if (gl && still()) drawCrystal(performance.now());
  });
  document.addEventListener("portfolio:motion", () => {
    stopCrystal();
    startCrystal();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopCrystal();
    else startCrystal();
  });
  window.addEventListener("resize", () => {
    if (gl && root.dataset.look && still()) drawCrystal(performance.now());
  });
  if (root.dataset.look) startCrystal();
})();
