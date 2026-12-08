import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const sandbox = { window: {} };
vm.runInNewContext(readFileSync("dist/content.js", "utf8"), sandbox);
const { projects, certificates } = sandbox.window.portfolioContent;
const esc = value => String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[c]);
const spotlight = {
  debugarena: ["Plataforma de estudo", "Investigue bugs e valide correções com testes.", "debugarena-scene.jpg", "Testar demo"],
  amx: ["E-commerce", "Checkout, catálogo e cálculo de frete em tempo real para uma loja de relógios.", "amxwatch-scene.webp", "Visitar loja"],
  balu: ["Freelance", "Loja de impressão 3D com checkout no PIX e cartão e painel de pedidos.", "balu3d-logo.webp", "Visitar loja"],
  acf: ["Redesign automotivo", "Site com catálogo filtrável e orçamento pelo WhatsApp.", "acf-scene.webp", "Ver site"],
  milecar: ["Vitrine automotiva", "Vitrine digital de carros com foco na apresentação do estoque.", "milecar-scene.webp", "Ver site"],
  tcar: ["Redesign automotivo", "Redesign com catálogo e uma navegação clara por veículos.", "tcar-logo.webp", "Ver site"],
  inclub: ["Produto em sociedade", "Descoberta de eventos, listas VIP e reservas na vida noturna de São Paulo.", "inclub-logo.png", "Ver site"],
  goat: ["Aplicativo Windows", "Ajuste de intensidade de cores com perfis por jogo e restauração das configurações ao sair.", null, "Ver site"],
};
const extras = {
  inclub: {id:"inclub", name:"INCLUB", url:"https://inclubs.com.br/", tags:["Next.js","Supabase"], blocks:[
    {title:"O produto",text:"Projeto desenvolvido com meus sócios para conectar pessoas à vida noturna de São Paulo."},
    {title:"Experiência",text:"A proposta reúne descoberta de eventos, listas VIP, reservas de camarotes e um sistema de comissão para promoters."},
  ]},
  goat: {id:"goat", name:"Goat Filter", url:"https://www.goatfilter.xyz/", repo:"https://github.com/Fidelisss07/GOAT-FILTER-", tags:["Windows","Perfis de cor"], blocks:[
    {title:"O que construí",text:"Permite definir intensidade de cor por jogo e restaura as configurações originais quando você fecha o app."},
  ]},
};
function project(p,i) {
  const [category, summary, image, label] = spotlight[p.id];
  const title = esc(p.name);
  const thumb = image ? `<img src="assets/${esc(image)}" alt="" loading="lazy" width="280" height="176">` : `<svg viewBox="0 0 280 176" aria-hidden="true"><path d="M33 123c38-73 57-73 94-11 30 51 72-75 119-62M33 131c38-66 61-75 99-11 34 54 72-79 114-58M33 138c38-59 65-77 104-11 37 57 70-83 109-53" fill="none" stroke="#ddd" stroke-width="2"/></svg>`;
  const blocks=p.blocks.map(b=>`<section><h4>${esc(b.title)}</h4><p>${esc(b.text)}</p></section>`).join("");
  return `<article class="case" id="caso-${p.id}">
    <div class="case-top"><div class="case-index mono">${String(i+1).padStart(2,"0")}</div>
    <div class="case-thumb${p.id==="inclub"?" thumb-club":""}" aria-hidden="true">${thumb}</div>
    <div class="case-info"><p class="mono case-category">${esc(category)}</p><h3>${title}</h3><p>${esc(summary)}</p><ul class="case-taglist">${p.tags.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>
    <div class="case-links"><a class="text-link" href="${esc(p.url)}">${esc(label)}</a>${p.repo?`<a class="text-link" href="${esc(p.repo)}">Código</a>`:""}</div></div>
    <details class="case-details"><summary>Estudo de caso: ${title}</summary><div class="case-detail-grid">${blocks}</div>${p.status?`<p class="case-state"><strong>Situação:</strong> ${esc(p.status)}</p>`:""}</details>
  </article>`;
}
const listed = ["debugarena","amx","inclub","goat","balu","acf","milecar","tcar"].map(id=>extras[id]??projects.find(p=>p.id===id));
const cases=listed.map(project).join("\n");
const credentials=["FIAP","DEV CLUB"].map(issuer=>{
  const group=certificates.filter(c=>c.meta.includes(issuer));
  return `<section><h3>${issuer}</h3><ul>${group.map(c=>`<li><a href="assets/${esc(c.image)}"><span>${esc(c.name)}</span><small>${esc(c.meta)}</small></a></li>`).join("")}</ul></section>`;
}).join("");
const file="dist/index.html";
const html=readFileSync(file,"utf8").replace(/<!-- PROJECTS:START -->[\s\S]*?<!-- PROJECTS:END -->/, `<!-- PROJECTS:START -->\n${cases}\n<!-- PROJECTS:END -->`)
  .replace(/<!-- CERTIFICATES:START -->[\s\S]*?<!-- CERTIFICATES:END -->/,`<!-- CERTIFICATES:START -->${credentials}<!-- CERTIFICATES:END -->`)
  .replace(/<!-- CERTIFICATE-COUNT -->\d+ CERTIFICADOS/,`<!-- CERTIFICATE-COUNT -->${certificates.length} CERTIFICADOS`);
writeFileSync(file,html);
console.log(`Rendered ${listed.length} projects and ${certificates.length} certificates.`);
