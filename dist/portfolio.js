(() => {
  const motion = document.querySelector("#portfolio-motion");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let allowed = !reduced.matches;
  const setMotion = () => {
    document.body.dataset.motion = allowed ? "on" : "off";
    motion.textContent = allowed ? "Pausar animação" : "Ativar animação";
    motion.setAttribute("aria-pressed", String(!allowed));
  };
  motion.hidden = false;
  motion.addEventListener("click", () => { allowed = !allowed; setMotion(); });
  reduced.addEventListener("change", e => { allowed = !e.matches; setMotion(); });
  setMotion();
  const button = document.querySelector("#fix-example");
  const artifact = button.closest(".debug-art");
  const line = document.querySelector("#example-line");
  const output = document.querySelector("#example-value");
  const status = document.querySelector("#example-state");
  const announcement = document.querySelector("#example-announcement");
  const subtotal = 40, discount = 50, expected = 0;
  let fixed = false;
  const render = () => {
    const result = fixed ? Math.max(0, subtotal - discount) : subtotal - discount;
    const pass = result === expected;
    artifact.dataset.example = fixed ? "fix" : "bug";
    line.textContent = fixed ? "Math.max(0, subtotal - desconto)" : "subtotal - desconto";
    output.textContent = String(result).replace("-", "−");
    status.textContent = pass ? "Passou" : "Falhou";
    button.textContent = fixed ? "Ver erro de novo" : "Aplicar correção";
    button.setAttribute("aria-pressed", String(fixed));
    announcement.textContent = `Teste: ${pass ? "passou" : "falhou"}. Esperado ${expected}; recebido ${result}.`;
  };
  button.hidden = false;
  button.addEventListener("click", () => {
    fixed = !fixed;
    artifact.classList.remove("is-changing");
    render();
    void artifact.offsetWidth;
    artifact.classList.add("is-changing");
  });
})();
