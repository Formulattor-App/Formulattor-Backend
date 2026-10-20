import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import fs from "fs";
import path from "path";
import { CONTEUDO } from "./conteudo";
import { EXERCICIOS, validarExercicios } from "./exercicios";

const prisma = new PrismaClient();

// Seed de conteúdo real para desenvolvimento local.
// Idempotente por slug/código: não apaga aulas, tentativas nem pontos.

const MATERIAS = [
  { id: 1, nome: "Física" },
  { id: 2, nome: "Química" },
  { id: 3, nome: "Matemática" },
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
  if (!limpo) return null;
  if (limpo.length <= 240) return limpo;
  const corte = limpo.slice(0, 240);
  const ultimoEspaco = corte.lastIndexOf(" ");
  return `${(ultimoEspaco > 160 ? corte.slice(0, ultimoEspaco) : corte).trim()}…`;
}

async function garantirMatriculasDoAdmin(usuarioId: number) {
  for (const materia_id of [1, 2, 3]) {
    const existente = await prisma.matriculas.findFirst({
      where: { usuario_id: usuarioId, materia_id },
      select: { id: true },
    });
    if (!existente) {
      await prisma.matriculas.create({ data: { usuario_id: usuarioId, materia_id } });
    }
  }
}

async function main() {
  validarExercicios();

  for (const m of MATERIAS) {
    await prisma.materias.upsert({
      where: { id: m.id },
      update: { nome: m.nome },
      create: m,
    });
  }

  const base = path.join(__dirname, "..", "content");
  const aulasPorSlug = new Map<string, number>();
  let aulasNovas = 0;
  let aulasAtualizadas = 0;

  for (const item of CONTEUDO) {
    const caminho = path.join(base, item.dir, item.arquivo);
    const markdown = fs.readFileSync(caminho, "utf8");
    const nome = tituloDoArquivo(caminho, markdown);
    const resumo = resumoDaAula(markdown);

    // Antes do slug, a aula era identificada por nome + matéria. O findFirst
    // com OR faz o backfill sem duplicar as 43 aulas já existentes.
    const existente = await prisma.aulas.findFirst({
      where: {
        OR: [{ slug: item.slug }, { nome, materia_id: item.materia_id }],
      },
      select: { id: true },
    });

    const data = {
      slug: item.slug,
      nome,
      materia_id: item.materia_id,
      resumo,
      markdown,
    };

    if (existente) {
      await prisma.aulas.update({ where: { id: existente.id }, data });
      aulasPorSlug.set(item.slug, existente.id);
      aulasAtualizadas += 1;
    } else {
      const criada = await prisma.aulas.create({ data });
      aulasPorSlug.set(item.slug, criada.id);
      aulasNovas += 1;
    }
  }

  // Aulas de exemplo de versões antigas do seed não fazem parte do conteúdo.
  const exemplos = await prisma.aulas.deleteMany({
    where: { nome: { contains: "exemplo" } },
  });

  // Questões antigas não tinham código; as novas são todas versionadas.
  const legadas = await prisma.questoes.deleteMany({ where: { codigo: null } });

  let exerciciosNovos = 0;
  let exerciciosExistentes = 0;

  for (const exercicio of EXERCICIOS) {
    const aulaId = aulasPorSlug.get(exercicio.aulaSlug);
    if (!aulaId) {
      throw new Error(`Aula não encontrada para o exercício ${exercicio.codigo}.`);
    }

    const existente = await prisma.questoes.findUnique({
      where: { codigo: exercicio.codigo },
      select: { id: true },
    });

    if (existente) {
      // Mantém o texto em sincronia com o arquivo, mas preserva alternativas,
      // tentativas e acertos já gravados.
      await prisma.questoes.update({
        where: { id: existente.id },
        data: {
          aula_id: aulaId,
          materia_id: CONTEUDO.find((c) => c.slug === exercicio.aulaSlug)!.materia_id,
          enunciado: exercicio.enunciado,
          explicacao: exercicio.explicacao,
        },
      });
      exerciciosExistentes += 1;
      continue;
    }

    await prisma.questoes.create({
      data: {
        codigo: exercicio.codigo,
        aula_id: aulaId,
        materia_id: CONTEUDO.find((c) => c.slug === exercicio.aulaSlug)!.materia_id,
        enunciado: exercicio.enunciado,
        explicacao: exercicio.explicacao,
        respperg: {
          create: exercicio.alternativas.map((resposta, indice) => ({
            resposta,
            verdadeira: indice === exercicio.correta,
          })),
        },
      },
    });
    exerciciosNovos += 1;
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
    const admin = await prisma.usuario.create({
      data: {
        nome: "Admin",
        email: adminEmail,
        senha: await bcrypt.hash("AdminDoFormulattorReceba", 10),
        admin: true,
        settings: { publicAccount: false, requestConfig: "default", foto: 1 },
        email_amizades: [],
      },
    });
    await garantirMatriculasDoAdmin(admin.id);
  } else {
    if (!adminExiste.admin) {
      await prisma.usuario.update({ where: { email: adminEmail }, data: { admin: true } });
    }
    await garantirMatriculasDoAdmin(adminExiste.id);
  }

  console.log(
    [
      `Aulas: ${CONTEUDO.length} (${aulasNovas} novas, ${aulasAtualizadas} atualizadas).`,
      `Exercícios: ${EXERCICIOS.length} (${exerciciosNovos} novos, ${exerciciosExistentes} existentes).`,
      `Exemplos removidos: ${exemplos.count}. Questões legadas removidas: ${legadas.count}.`,
      "Seed de conteúdo aplicado.",
    ].join("\n")
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
