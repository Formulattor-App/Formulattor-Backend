import { Prisma } from "@prisma/client";
import { FastifyReply, FastifyRequest } from "fastify";
import { prisma } from "../lib/db";

const PONTOS_POR_ACERTO = 10;

type VisaoExercicios = {
  total: number;
  respondidos: number;
  acertos: number;
  pontuacao: number;
  aulasConcluidas: number;
  totalAulas: number;
  respondidasPorAula: Map<number, number>;
  acertosPorAula: Map<number, number>;
  pontosPorAula: Map<number, number>;
};

async function carregarVisao(usuarioId: number): Promise<VisaoExercicios> {
  const [questoes, respostas, acertos, usuario] = await Promise.all([
    prisma.questoes.findMany({ select: { id: true, aula_id: true } }),
    prisma.respostas.findMany({
      where: { usuario_id: usuarioId },
      select: { questao_id: true },
    }),
    prisma.exercicio_acerto.findMany({
      where: { usuario_id: usuarioId },
      select: { questao_id: true, pontos: true },
    }),
    prisma.usuario.findUnique({
      where: { id: usuarioId },
      select: { pontuacao: true },
    }),
  ]);

  const respondidas = new Set(respostas.map((r) => r.questao_id));
  const totalPorAula = new Map<number, number>();
  const respondidasPorAula = new Map<number, number>();
  const acertosPorAula = new Map<number, number>();
  const pontosPorAula = new Map<number, number>();
  const aulaPorQuestao = new Map<number, number>();

  for (const questao of questoes) {
    aulaPorQuestao.set(questao.id, questao.aula_id);
    totalPorAula.set(questao.aula_id, (totalPorAula.get(questao.aula_id) ?? 0) + 1);
    if (respondidas.has(questao.id)) {
      respondidasPorAula.set(
        questao.aula_id,
        (respondidasPorAula.get(questao.aula_id) ?? 0) + 1
      );
    }
  }

  let acertosValidos = 0;
  for (const acerto of acertos) {
    const aulaId = aulaPorQuestao.get(acerto.questao_id);
    if (!aulaId) continue;
    acertosValidos += 1;
    acertosPorAula.set(aulaId, (acertosPorAula.get(aulaId) ?? 0) + 1);
    pontosPorAula.set(aulaId, (pontosPorAula.get(aulaId) ?? 0) + acerto.pontos);
  }

  let aulasConcluidas = 0;
  for (const [aulaId, total] of totalPorAula) {
    if ((acertosPorAula.get(aulaId) ?? 0) === total) aulasConcluidas += 1;
  }

  return {
    total: questoes.length,
    respondidos: questoes.filter((q) => respondidas.has(q.id)).length,
    acertos: acertosValidos,
    pontuacao: usuario?.pontuacao ?? 0,
    aulasConcluidas,
    totalAulas: totalPorAula.size,
    respondidasPorAula,
    acertosPorAula,
    pontosPorAula,
  };
}

export async function GetExercises(request: FastifyRequest, reply: FastifyReply) {
  try {
    const usuarioId = request.user.id;

    const [visao, aulas, matriculas] = await Promise.all([
      carregarVisao(usuarioId),
      prisma.aulas.findMany({
        where: { questoes: { some: {} } },
        select: {
          id: true,
          slug: true,
          nome: true,
          materia_id: true,
          resumo: true,
          _count: { select: { questoes: true } },
        },
        orderBy: [{ materia_id: "asc" }, { nome: "asc" }],
      }),
      prisma.matriculas.findMany({
        where: { usuario_id: usuarioId },
        select: { materia_id: true },
      }),
    ]);

    const matriculadas = new Set(matriculas.map((m) => m.materia_id));

    return reply.status(200).send({
      total: visao.total,
      respondidos: visao.respondidos,
      acertos: visao.acertos,
      pontuacao: visao.pontuacao,
      aulasConcluidas: visao.aulasConcluidas,
      totalAulas: visao.totalAulas,
      aulas: aulas.map((aula) => {
        const total = aula._count.questoes;
        const acertos = visao.acertosPorAula.get(aula.id) ?? 0;
        return {
          id: aula.id,
          slug: aula.slug,
          nome: aula.nome,
          materia_id: aula.materia_id,
          resumo: aula.resumo,
          total,
          respondidas: visao.respondidasPorAula.get(aula.id) ?? 0,
          acertos,
          pontos: visao.pontosPorAula.get(aula.id) ?? 0,
          concluida: total > 0 && acertos === total,
          matriculado: matriculadas.has(aula.materia_id),
        };
      }),
    });
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor" });
  }
}

export async function GetExerciseSummary(request: FastifyRequest, reply: FastifyReply) {
  try {
    const visao = await carregarVisao(request.user.id);
    return reply.status(200).send({
      total: visao.total,
      respondidos: visao.respondidos,
      acertos: visao.acertos,
      pontuacao: visao.pontuacao,
      aulasConcluidas: visao.aulasConcluidas,
      totalAulas: visao.totalAulas,
    });
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor" });
  }
}

export async function GetExercisesByAula(
  request: FastifyRequest<{ Params: { aula_id: string } }>,
  reply: FastifyReply
) {
  try {
    const aulaId = Number(request.params.aula_id);
    if (!Number.isInteger(aulaId) || aulaId <= 0) {
      return reply.status(400).send({ message: "Aula inválida." });
    }

    const usuarioId = request.user.id;
    const aula = await prisma.aulas.findUnique({
      where: { id: aulaId },
      select: {
        id: true,
        slug: true,
        nome: true,
        materia_id: true,
        resumo: true,
        materias: {
          select: {
            nome: true,
            matriculas: {
              where: { usuario_id: usuarioId },
              select: { id: true },
            },
          },
        },
        questoes: {
          orderBy: { id: "asc" },
          select: {
            id: true,
            codigo: true,
            enunciado: true,
            explicacao: true,
            respperg: { select: { id: true, resposta: true, verdadeira: true } },
          },
        },
      },
    });

    if (!aula) {
      return reply.status(404).send({ message: "Aula não encontrada." });
    }

    const matriculado = aula.materias.matriculas.length > 0;
    const total = aula.questoes.length;

    if (!matriculado) {
      return reply.status(200).send({
        aula: {
          id: aula.id,
          slug: aula.slug,
          nome: aula.nome,
          materia_id: aula.materia_id,
          resumo: aula.resumo,
          materia: aula.materias.nome,
          matriculado: false,
        },
        total,
        acertos: 0,
        pontuacao: 0,
        exercicios: [],
      });
    }

    const questaoIds = aula.questoes.map((q) => q.id);
    const [respostas, acertos, usuario] = await Promise.all([
      prisma.respostas.findMany({
        where: { usuario_id: usuarioId, questao_id: { in: questaoIds } },
        select: {
          questao_id: true,
          respperg_id: true,
          respperg: { select: { verdadeira: true } },
        },
        orderBy: [{ dataresposta: "desc" }, { id: "desc" }],
      }),
      prisma.exercicio_acerto.findMany({
        where: { usuario_id: usuarioId, questao_id: { in: questaoIds } },
        select: { questao_id: true, pontos: true },
      }),
      prisma.usuario.findUnique({
        where: { id: usuarioId },
        select: { pontuacao: true },
      }),
    ]);

    const ultimaPorQuestao = new Map<number, (typeof respostas)[number]>();
    for (const resposta of respostas) {
      if (!ultimaPorQuestao.has(resposta.questao_id)) {
        ultimaPorQuestao.set(resposta.questao_id, resposta);
      }
    }
    const acertosSet = new Set(acertos.map((a) => a.questao_id));

    const exercicios = aula.questoes.map((questao) => {
      const alternativaCorreta = questao.respperg.find((a) => a.verdadeira);
      const ultima = ultimaPorQuestao.get(questao.id);
      const jaAcertou = acertosSet.has(questao.id);
      const revelar = Boolean(ultima || jaAcertou);

      return {
        id: questao.id,
        codigo: questao.codigo,
        enunciado: questao.enunciado,
        alternativas: questao.respperg.map((a) => ({ id: a.id, resposta: a.resposta })),
        resposta: ultima
          ? {
              alternativa_id: ultima.respperg_id,
              correta: ultima.respperg.verdadeira,
            }
          : null,
        acertou_alguma_vez: jaAcertou,
        ...(revelar
          ? {
              alternativa_correta_id: alternativaCorreta?.id ?? null,
              explicacao: questao.explicacao,
            }
          : {}),
      };
    });

    return reply.status(200).send({
      aula: {
        id: aula.id,
        slug: aula.slug,
        nome: aula.nome,
        materia_id: aula.materia_id,
        resumo: aula.resumo,
        materia: aula.materias.nome,
        matriculado: true,
      },
      total,
      acertos: acertos.length,
      pontuacao: usuario?.pontuacao ?? 0,
      exercicios,
    });
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor" });
  }
}

export async function AnswerExercise(
  request: FastifyRequest<{ Params: { questao_id: string }; Body: { alternativa_id?: number } }>,
  reply: FastifyReply
) {
  try {
    const questaoId = Number(request.params.questao_id);
    const alternativaId = Number(request.body?.alternativa_id);
    if (!Number.isInteger(questaoId) || questaoId <= 0) {
      return reply.status(400).send({ message: "Questão inválida." });
    }
    if (!Number.isInteger(alternativaId) || alternativaId <= 0) {
      return reply.status(400).send({ message: "Alternativa inválida." });
    }

    const usuarioId = request.user.id;
    const questao = await prisma.questoes.findUnique({
      where: { id: questaoId },
      select: {
        id: true,
        enunciado: true,
        explicacao: true,
        aulas: { select: { materia_id: true } },
        respperg: { select: { id: true, verdadeira: true } },
      },
    });

    if (!questao) {
      return reply.status(404).send({ message: "Questão não encontrada." });
    }

    const alternativa = questao.respperg.find((a) => a.id === alternativaId);
    if (!alternativa) {
      return reply.status(400).send({ message: "Alternativa não pertence a esta questão." });
    }

    const matricula = await prisma.matriculas.findFirst({
      where: { usuario_id: usuarioId, materia_id: questao.aulas.materia_id },
      select: { id: true },
    });
    if (!matricula) {
      return reply.status(400).send({ message: "Não existem matrículas." });
    }

    const alternativaCorreta = questao.respperg.find((a) => a.verdadeira);
    const correta = alternativa.verdadeira;

    if (!correta) {
      await prisma.respostas.create({
        data: {
          usuario_id: usuarioId,
          questao_id: questao.id,
          respperg_id: alternativa.id,
        },
      });
      const usuario = await prisma.usuario.findUnique({
        where: { id: usuarioId },
        select: { pontuacao: true },
      });
      return reply.status(200).send({
        correta: false,
        pontos_ganhos: 0,
        pontuacao: usuario?.pontuacao ?? 0,
        alternativa_correta_id: alternativaCorreta?.id ?? null,
        explicacao: questao.explicacao,
        ja_acertou: false,
      });
    }

    let pontosGanhos = 0;
    let jaAcertou = false;

    try {
      await prisma.$transaction(async (tx) => {
        const acertoExistente = await tx.exercicio_acerto.findUnique({
          where: {
            usuario_id_questao_id: {
              usuario_id: usuarioId,
              questao_id: questao.id,
            },
          },
          select: { usuario_id: true },
        });

        if (acertoExistente) {
          jaAcertou = true;
          await tx.respostas.create({
            data: {
              usuario_id: usuarioId,
              questao_id: questao.id,
              respperg_id: alternativa.id,
            },
          });
          return;
        }

        await tx.exercicio_acerto.create({
          data: {
            usuario_id: usuarioId,
            questao_id: questao.id,
            pontos: PONTOS_POR_ACERTO,
          },
        });
        await tx.$executeRaw`
          UPDATE "usuario"
          SET "pontuacao" = COALESCE("pontuacao", 0) + ${PONTOS_POR_ACERTO}
          WHERE "id" = ${usuarioId}
        `;
        await tx.respostas.create({
          data: {
            usuario_id: usuarioId,
            questao_id: questao.id,
            respperg_id: alternativa.id,
          },
        });
        pontosGanhos = PONTOS_POR_ACERTO;
      });
    } catch (error) {
      // Duas requisições simultâneas podem tentar criar o mesmo acerto.
      // A chave única garante que só a primeira pontua.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        jaAcertou = true;
        await prisma.respostas.create({
          data: {
            usuario_id: usuarioId,
            questao_id: questao.id,
            respperg_id: alternativa.id,
          },
        });
      } else {
        throw error;
      }
    }

    const usuario = await prisma.usuario.findUnique({
      where: { id: usuarioId },
      select: { pontuacao: true },
    });

    return reply.status(200).send({
      correta: true,
      pontos_ganhos: pontosGanhos,
      pontuacao: usuario?.pontuacao ?? 0,
      alternativa_correta_id: alternativaCorreta?.id ?? null,
      explicacao: questao.explicacao,
      ja_acertou: jaAcertou,
    });
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor" });
  }
}
