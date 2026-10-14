import { FastifyReply, FastifyRequest } from "fastify";
import { prisma } from "../lib/db";

function friendList(value: unknown): string[] {
  return Array.isArray(value) ? (value as unknown[]).filter((v): v is string => typeof v === "string") : [];
}

function fotoOf(settings: unknown): number {
  if (typeof settings === "object" && settings !== null) {
    const foto = (settings as Record<string, unknown>).foto;
    if (typeof foto === "number" && Number.isInteger(foto) && foto >= 1 && foto <= 8) return foto;
  }
  return 1;
}

function isPublic(settings: unknown): boolean {
  return typeof settings === "object" && settings !== null
    && (settings as Record<string, unknown>).publicAccount === true;
}

export async function grantConquista(usuarioId: number, nome: string) {
  const conquista = await prisma.conquista.findUnique({ where: { nome } });
  if (!conquista) return;
  try {
    await prisma.conquista_usuario.create({
      data: { usuario_id: usuarioId, conquista_id: conquista.id },
    });
  } catch {
    // Já possui a conquista (chave composta) — idempotente.
  }
}

export async function GetProfile(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
  try {
    const targetId = Number(request.params.id);
    if (!Number.isInteger(targetId)) {
      return reply.status(400).send({ message: "Id inválido." });
    }

    const target = await prisma.usuario.findUnique({ where: { id: targetId } });
    if (!target) return reply.status(404).send({ message: "Usuário não encontrado." });

    const isSelf = request.user.id === targetId;
    let isFriend = false;
    if (!isSelf) {
      const requester = await prisma.usuario.findUnique({
        where: { id: request.user.id },
        select: { email_amizades: true },
      });
      isFriend = friendList(requester?.email_amizades).includes(target.email);
    }

    const base = {
      id: target.id,
      nome: target.nome,
      pontuacao: target.pontuacao ?? 0,
      foto: fotoOf(target.settings),
    };

    if (!isSelf && !isFriend && !isPublic(target.settings)) {
      return reply.status(200).send({ ...base, private: true });
    }

    const [friends, enrollments, views, awards] = await Promise.all([
      prisma.usuario.findMany({
        where: { email: { in: friendList(target.email_amizades) } },
        select: { id: true, nome: true },
      }),
      prisma.matriculas.findMany({
        where: { usuario_id: targetId },
        select: {
          materia_id: true,
          data_matricula: true,
          materias: { select: { nome: true } },
        },
      }),
      prisma.aula_vista.findMany({
        where: { usuario_id: targetId },
        select: {
          aula_id: true,
          data: true,
          aula: { select: { nome: true } },
        },
        orderBy: { data: "desc" },
      }),
      prisma.conquista_usuario.findMany({
        where: { usuario_id: targetId },
        select: {
          data: true,
          conquista: { select: { nome: true, descricao: true, icone: true } },
        },
        orderBy: { data: "desc" },
      }),
    ]);

    return reply.status(200).send({
      ...base,
      private: false,
      isSelf,
      isFriend,
      email: isSelf || isFriend ? target.email : undefined,
      descricao: target.descricao ?? null,
      publicAccount: isPublic(target.settings),
      amigos: friends,
      matriculas: enrollments.map((m) => ({
        materia_id: m.materia_id,
        materia: m.materias.nome,
        data_matricula: m.data_matricula,
      })),
      vistas: views.map((v) => ({ aula_id: v.aula_id, nome: v.aula?.nome ?? null, data: v.data })),
      conquistas: awards.map((a) => ({ ...a.conquista, data: a.data })),
    });
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}

export async function RegisterView(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
  try {
    const aulaId = Number(request.params.id);
    if (!Number.isInteger(aulaId)) {
      return reply.status(400).send({ message: "Id inválido." });
    }

    const aula = await prisma.aulas.findUnique({ where: { id: aulaId }, select: { id: true } });
    if (!aula) return reply.status(404).send({ message: "Aula não encontrada." });

    try {
      await prisma.aula_vista.create({
        data: { usuario_id: request.user.id, aula_id: aulaId },
      });
    } catch {
      // Vista já registrada — idempotente.
    }

    await grantConquista(request.user.id, "primeira-aula");
    const total = await prisma.aula_vista.count({ where: { usuario_id: request.user.id } });
    if (total >= 5) await grantConquista(request.user.id, "maratonista");

    return reply.status(200).send({ vista: true });
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}
