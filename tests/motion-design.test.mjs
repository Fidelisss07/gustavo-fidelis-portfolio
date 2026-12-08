import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const graphite = readFileSync(new URL("../dist/graphite.js", import.meta.url), "utf8");
const styles = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");

test("the new three-stage method route is navigable and accessible", () => {
  assert.match(html, /<section class="method section-shell" id="metodo"/);
  assert.equal((html.match(/data-method-step="\d"/g) || []).length, 3);
  assert.match(html, /aria-live="polite"[^>]*aria-atomic="true"/);
  assert.match(app, /aria-pressed.*String\(active\)/);
  assert.match(app, /methodDetail\.querySelector\("p"\)\.textContent = copy/);
});

test("the graphite wordmark uses pointer velocity and a smoothed light", () => {
  assert.match(graphite, /quickTo\(light, "x"/);
  assert.match(graphite, /pointer\.vx\*\.68/);
  assert.match(graphite, /portfolio:motion/);
  assert.match(graphite, /IntersectionObserver/);
});

test("scroll progress and reduced-motion-aware visual refinements exist", () => {
  assert.match(html, /class="page-progress"/);
  assert.match(app, /pageProgress\.style\.transform =[\s\S]{0,35}"scaleX\(/);
  assert.match(styles, /\.project-surface \{ transform: none !important; \}/);
  assert.match(styles, /stroke-dasharray: 200%;[\s\S]*stroke-dashoffset: calc\(\(1 - var\(--route-progress\)\) \* 200%\)/);
});
