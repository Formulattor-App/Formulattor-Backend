import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

// Seed mínimo de exemplo para desenvolvimento local.
// Idempotente: pode rodar quantas vezes quiser (usa upsert por id).

const MATERIAS = [
  { id: 1, nome: "Física" },
  { id: 2, nome: "Química" },
  { id: 3, nome: "Matemática" },
];

const AULAS = [
  {
    id: 1,
    nome: "Cinemática — exemplo",
    materia_id: 1,
    contexto: "Aula de exemplo para desenvolvimento local.",
    conteudo_1: "Conceitos de posição, velocidade e aceleração.",
    conteudo_2: "Exemplo de movimento uniforme.",
  },
  {
    id: 2,
    nome: "Estequiometria — exemplo",
    materia_id: 2,
    contexto: "Aula de exemplo para desenvolvimento local.",
    conteudo_1: "Conceito de mol e massa molar.",
    conteudo_2: "Exemplo de balanceamento simples.",
  },
  {
    id: 3,
    nome: "Função afim — exemplo",
    materia_id: 3,
    contexto: "Aula de exemplo para desenvolvimento local.",
    conteudo_1: "Definição de função afim f(x) = ax + b.",
    conteudo_2: "Exemplo com a = 2 e b = 1.",
  },
];

const QUESTOES = [
  { id: 1, materia_id: 1, aula_id: 1, enunciado: "Exemplo: o que é velocidade média?" },
  { id: 2, materia_id: 2, aula_id: 2, enunciado: "Exemplo: o que é 1 mol?" },
  { id: 3, materia_id: 3, aula_id: 3, enunciado: "Exemplo: quanto vale f(1) em f(x) = 2x + 1?" },
];

const ALTERNATIVAS = [
  { questao_id: 1, resposta: "Distância dividida pelo tempo", verdadeira: true },
  { questao_id: 1, resposta: "Massa dividida pelo volume", verdadeira: false },
  { questao_id: 1, resposta: "Força vezes deslocamento", verdadeira: false },
  { questao_id: 1, resposta: "Energia dividida pela carga", verdadeira: false },
  { questao_id: 2, resposta: "6,02 x 10^23 entidades", verdadeira: true },
  { questao_id: 2, resposta: "1 grama de qualquer substância", verdadeira: false },
  { questao_id: 2, resposta: "1 litro de qualquer gás", verdadeira: false },
  { questao_id: 2, resposta: "A massa do próton", verdadeira: false },
  { questao_id: 3, resposta: "3", verdadeira: true },
  { questao_id: 3, resposta: "2", verdadeira: false },
  { questao_id: 3, resposta: "1", verdadeira: false },
  { questao_id: 3, resposta: "4", verdadeira: false },
];

const CONQUISTAS = [
  { nome: "primeira-matricula", descricao: "Matriculou-se na primeira matéria", icone: "🎓" },
  { nome: "primeira-amizade", descricao: "Fez a primeira amizade", icone: "🤝" },
  { nome: "primeira-aula", descricao: "Assistiu à primeira aula", icone: "📖" },
  { nome: "maratonista", descricao: "Assistiu a 5 aulas diferentes", icone: "🏃" },
];

async function main() {
  for (const m of MATERIAS) {
    await prisma.materias.upsert({
      where: { id: m.id },
      update: { nome: m.nome },
      create: m,
    });
  }
  for (const a of AULAS) {
    await prisma.aulas.upsert({
      where: { id: a.id },
      update: { ...a },
      create: a,
    });
  }
  for (const q of QUESTOES) {
    await prisma.questoes.upsert({
      where: { id: q.id },
      update: { ...q },
      create: q,
    });
  }
  for (const alt of ALTERNATIVAS) {
    const existing = await prisma.respperg.findFirst({
      where: { questao_id: alt.questao_id, resposta: alt.resposta },
    });
    if (!existing) await prisma.respperg.create({ data: alt });
  }
  for (const c of CONQUISTAS) {
    await prisma.conquista.upsert({
      where: { nome: c.nome },
      update: { descricao: c.descricao, icone: c.icone },
      create: c,
    });
  }

  const adminEmail = "admin@admin";
  const adminExiste = await prisma.usuario.findUnique({ where: { email: adminEmail } });
  if (!adminExiste) {
    await prisma.usuario.create({
      data: {
        nome: "Admin",
        email: adminEmail,
        senha: await bcrypt.hash("AdminDoFormulattorReceba", 10),
        admin: true,
        settings: { publicAccount: false, requestConfig: "default", foto: 1 },
        email_amizades: [],
      },
    });
  } else if (!adminExiste.admin) {
    await prisma.usuario.update({ where: { email: adminEmail }, data: { admin: true } });
  }
  console.log("Seed de exemplo aplicado.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
