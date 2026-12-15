// As informacoes profissionais do Gustavo como DADO, nao como HTML.
//
// Ate aqui o texto escrito a mao vivia dentro de dist/index.html, misturado
// com a estrutura. Isso prendia todo tema ao mesmo arranjo: dava para trocar
// cor e mover caixa, mas nao para montar um portfolio diferente.
//
// Daqui para a frente cada tema le estes dados e monta a propria pagina.
// Projetos e certificados continuam vindo de dist/content.js, que ja era a
// fonte unica deles.

import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = dirname(fileURLToPath(import.meta.url));

/** Le projetos e certificados de dist/content.js, a fonte que ja existia. */
export function lerProjetosECertificados() {
  const ctx = createContext({ window: {} });
  runInContext(readFileSync(join(raiz, "dist", "content.js"), "utf8"), ctx);
  const { projects, certificates } = ctx.window.portfolioContent;
  return { projetos: projects, certificados: certificates };
}

export const pessoa = {
  nome: "Gustavo Fidelis",
  usuario: "gustavo",
  maquina: "fidelis",
  papel: "Desenvolvimento web & experiencias digitais",
  frase: "Olhar de quem cria. Precisão de quem desenvolve.",
  local: "São Paulo, BR",
  formacao: "FIAP / Ciência da Computação",
  email: "gufidelis116@gmail.com",
  telefone: "+5511970684205",
  linkedin: "https://www.linkedin.com/in/gustavo-fidelis-b17051387/",
  github: "https://github.com/Fidelisss07",
  curriculo: "assets/curriculo_gustavo_fidelis_final.pdf",
  foto: "assets/foto-gustavo.webp",
};

export const sobre = {
  titulo: "Curioso por natureza. Desenvolvedor por escolha.",
  paragrafos: [
    "Sou estudante de Ciência da Computação na FIAP. Gosto de entender como as coisas funcionam e transformar esse entendimento em algo que as pessoas possam usar.",
    "Já desenvolvi duas lojas virtuais completas, incluindo um freelance para uma cliente externa. Minha experiência também passa pela montagem e manutenção de computadores de alta performance para eventos — onde cuidado e prazo precisam andar juntos.",
  ],
};

export const manifesto = {
  kicker: "Pensado. Desenvolvido. Entregue.",
  linhas: [
    "Uma boa experiência",
    "parece simples.",
    "O cuidado está em tudo.",
  ],
  rodape:
    "Da interface à lógica que ninguém vê. Construo para conectar as duas.",
};

export const metodo = {
  kicker: "Um bom produto não acontece por acaso",
  titulo: "Da primeira pergunta ao último detalhe.",
  intro:
    "Um jeito de trabalhar que conecta intenção, decisões técnicas e a experiência que chega às pessoas.",
  passos: [
    {
      nome: "Entender",
      resumo: "Contexto antes do código",
      detalhe:
        "Começo entendendo para quem a experiência existe e qual problema precisa desaparecer — antes de escolher a ferramenta.",
    },
    {
      nome: "Construir",
      resumo: "Forma com intenção",
      detalhe:
        "Desenho um caminho que une interface e lógica. Cada tecnologia entra com propósito, e cada estado da experiência tem uma razão para existir.",
    },
    {
      nome: "Refinar",
      resumo: "Pronto para pessoas",
      detalhe:
        "Reviso os detalhes que fazem diferença no uso real: acessibilidade, desempenho, respostas a erros e a sensação de que tudo simplesmente funciona.",
    },
  ],
};

export const engenharia = {
  kicker: "Debaixo da superfície",
  titulo: "O que você vê. O que faz funcionar.",
  intro: "Interface, dados e integrações. Cada camada tem uma razão para existir.",
  colunas: [
    {
      nome: "Escolher",
      titulo: "Tecnologia com motivo.",
      texto:
        "Firebase para reunir serviços na BaLu 3D. PostgreSQL no Supabase quando catálogo e pedidos precisam de relações, como na AMXWatch.",
    },
    {
      nome: "Cuidar",
      titulo: "O detalhe é parte do produto.",
      texto:
        "Memória, carregamento e movimento reduzido no DebugArena. Estados de erro, cache e validação no T-CAR. A experiência vai além da primeira tela.",
    },
    {
      nome: "Evoluir",
      titulo: "IA. Critério. Autoria.",
      texto:
        "Claude Code participa do meu fluxo de implementação e revisão. Eu organizo o contexto, avalio as propostas e assumo as decisões técnicas.",
    },
  ],
  stack: ["React", "Next.js", "TypeScript", "Node.js", "Supabase", "Firebase"],
};

export const inclub = {
  kicker: "INCLUB / Projeto em sociedade",
  selo: "Tecnologia encontra vida noturna",
  titulo: "A próxima noite começa aqui.",
  intro:
    "Um produto que desenvolvo com meus sócios para conectar pessoas à vida noturna de São Paulo.",
  descricao:
    "A proposta reúne descoberta, listas VIP, reservas de camarotes e um sistema de promoters com comissão por venda. Uma experiência pensada para quem sai, quem organiza e quem faz a noite acontecer.",
  url: "https://inclubs.com.br",
  logo: "assets/inclub-logo.png",
  tech: ["Next.js", "Supabase", "Site + aplicativo"],
  pilares: [
    {
      nome: "Experiência",
      titulo: "Encontre sua noite.",
      texto:
        "Listas VIP e reservas de camarotes reunidas na proposta de um só produto.",
    },
    {
      nome: "Conexões",
      titulo: "Quem conecta também participa.",
      texto: "Um sistema pensado para promoters, com comissão por venda.",
    },
    {
      nome: "Construção",
      titulo: "Desenvolver em sociedade.",
      texto:
        "Meu trabalho no INCLUB conecta desenvolvimento de software e construção de produto com meus sócios.",
    },
  ],
};

export const trajetoria = [
  {
    periodo: "2026 — 2030",
    cargo: "Ciência da Computação",
    onde: "FIAP · Graduação em andamento",
    texto: "Início em agosto de 2026. Conclusão prevista para julho de 2030.",
  },
  {
    periodo: "2026 — 2027",
    cargo: "Jovem Aprendiz",
    onde: "Associação de Ensino Social Profissionalizante",
    texto:
      "Gestão, qualidade, atendimento e serviços. Contrato de abril de 2026 a agosto de 2027.",
  },
  {
    periodo: "2025",
    cargo: "Técnico de Informática",
    onde: "SNE Eventos · Agosto a outubro",
    texto:
      "Configuração e manutenção de computadores de alta performance para eventos.",
  },
];

export const contato = {
  kicker: "Aberto a oportunidades e colaborações",
  selo: "São Paulo ↗ mundo",
  titulo: "Vamos criar o próximo",
  formspree: "https://formspree.io/f/mwvzoyro",
};

/** Tudo junto, do jeito que um tema consome. */
export function carregar() {
  const { projetos, certificados } = lerProjetosECertificados();
  return {
    pessoa,
    sobre,
    manifesto,
    metodo,
    engenharia,
    inclub,
    trajetoria,
    contato,
    projetos,
    certificados,
  };
}
