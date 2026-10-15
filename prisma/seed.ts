import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

// Seed de conteúdo real para desenvolvimento local.
// Idempotente: pode rodar quantas vezes quiser.

const MATERIAS = [
  { id: 1, nome: "Física" },
  { id: 2, nome: "Química" },
  { id: 3, nome: "Matemática" },
];

const PASTAS: Array<{ dir: string; materia_id: number }> = [
  { dir: "Fisica", materia_id: 1 },
  { dir: "Quimica", materia_id: 2 },
  { dir: "2-Matematica", materia_id: 3 },
];

const CONQUISTAS = [
  { nome: "primeira-matricula", descricao: "Matriculou-se na primeira matéria", icone: "🎓" },
  { nome: "primeira-amizade", descricao: "Fez a primeira amizade", icone: "🤝" },
  { nome: "primeira-aula", descricao: "Assistiu à primeira aula", icone: "📖" },
  { nome: "maratonista", descricao: "Assistiu a 5 aulas diferentes", icone: "🏃" },
];

function tituloDoArquivo(caminho: string, conteudo: string): string {
  const h1 = conteudo.split("\n").find((l) => l.startsWith("# "));
  if (h1) return h1.replace(/^# /, "").trim();
  return path.basename(caminho, ".md");
}

function resumoDaAula(conteudo: string): string | null {
  const linhas = conteudo.split("\n");
  const idx = linhas.findIndex((l) => l.trim().toLowerCase() === "## o que é");
  if (idx < 0) return null;
  const texto = linhas
    .slice(idx + 1)
    .filter((l) => l.trim().length > 0 && !l.startsWith("#"))
    .slice(0, 3)
    .join(" ");
  const limpo = texto.replace(/\*\*(.+?)\*\*/g, "$1").trim();
  return limpo.length > 0 ? limpo.slice(0, 280) : null;
}

async function main() {
  for (const m of MATERIAS) {
    await prisma.materias.upsert({
      where: { id: m.id },
      update: { nome: m.nome },
      create: m,
    });
  }

  // Troca as aulas de exemplo pelo conteúdo real dos MDs.
  await prisma.respperg.deleteMany({});
  await prisma.questoes.deleteMany({});
  await prisma.aulas.deleteMany({});

  const base = path.join(__dirname, "..", "content");
  let total = 0;
  for (const pasta of PASTAS) {
    const dir = path.join(base, pasta.dir);
    const arquivos = fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort();
    for (const arquivo of arquivos) {
      const caminho = path.join(dir, arquivo);
      const markdown = fs.readFileSync(caminho, "utf8");
      await prisma.aulas.create({
        data: {
          nome: tituloDoArquivo(caminho, markdown),
          materia_id: pasta.materia_id,
          resumo: resumoDaAula(markdown),
          markdown,
        },
      });
      total += 1;
    }
  }
  console.log(`Aulas importadas: ${total}.`);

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
