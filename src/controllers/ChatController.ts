import crypto from "crypto";
import { FastifyReply, FastifyRequest } from "fastify";
import { prisma } from "../lib/db";
import { cifrar, decifrar } from "../lib/chatCrypto";

export const MAX_TEXTO = 2000;
export const HISTORICO_PADRAO = 50;

function friendList(value: unknown): string[] {
  return Array.isArray(value) ? (value as unknown[]).filter((v): v is string => typeof v === "string") : [];
}

function settingsOf(value: unknown): { publicAccount: boolean; requestConfig: string } {
  const s = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  return {
    publicAccount: s.publicAccount === true,
    requestConfig: typeof s.requestConfig === "string" ? s.requestConfig : "default",
  };
}

export async function isParticipant(conversaId: number, usuarioId: number): Promise<boolean> {
  const p = await prisma.participante.findUnique({
    where: { conversa_id_usuario_id: { conversa_id: conversaId, usuario_id: usuarioId } },
  });
  return !!p;
}

export function preview(texto: string, limite = 80): string {
  return texto.length > limite ? texto.slice(0, limite) + "…" : texto;
}

export async function salvarMensagem(conversaId: number, autorId: number, texto: string) {
  const limpo = texto.trim();
  if (limpo.length === 0 || limpo.length > MAX_TEXTO) {
    throw new Error("Mensagem inválida.");
  }
  const msg = await prisma.mensagem.create({
    data: { conversa_id: conversaId, autor_id: autorId, texto: cifrar(limpo) },
    include: { autor: { select: { id: true, nome: true } } },
  });
  return { id: msg.id, conversa_id: msg.conversa_id, autor_id: msg.autor_id, autor_nome: msg.autor.nome, texto: limpo, data: msg.data };
}

function nomeDireta(membros: Array<{ usuario: { id: number; nome: string } }>, eu: number): string {
  const outro = membros.find((m) => m.usuario.id !== eu);
  return outro?.usuario.nome ?? "Conversa";
}

export async function GetConversas(request: FastifyRequest, reply: FastifyReply) {
  try {
    const eu = request.user.id;
    const parts = await prisma.participante.findMany({
      where: { usuario_id: eu },
      select: {
        conversa: {
          select: {
            id: true,
            nome: true,
            tipo: true,
            publica: true,
            codigo_convite: true,
            data: true,
            participantes: { select: { usuario: { select: { id: true, nome: true } } } },
            mensagens: { select: { texto: true, data: true }, orderBy: { id: "desc" }, take: 1 },
          },
        },
      },
      orderBy: { conversa: { id: "desc" } },
    });

    const conversas = parts.map((p) => {
      const c = p.conversa;
      let ultima = null;
      if (c.mensagens[0]) {
        try {
          ultima = { texto: preview(decifrar(c.mensagens[0].texto)), data: c.mensagens[0].data };
        } catch {
          ultima = { texto: "[mensagem indisponível]", data: c.mensagens[0].data };
        }
      }
      return {
        id: c.id,
        nome: c.tipo === "direta" ? nomeDireta(c.participantes, eu) : (c.nome ?? "Grupo"),
        tipo: c.tipo,
        publica: c.publica,
        codigo_convite: c.codigo_convite,
        membros: c.participantes.length,
        ultima,
      };
    });

    return reply.status(200).send(conversas);
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}

async function podeConversar(euId: number, alvoId: number): Promise<{ ok: boolean; status: number; message: string }> {
  if (euId === alvoId) return { ok: false, status: 400, message: "Solicitação inválida." };
  const [eu, alvo] = await Promise.all([
    prisma.usuario.findUnique({ where: { id: euId } }),
    prisma.usuario.findUnique({ where: { id: alvoId } }),
  ]);
  if (!alvo) return { ok: false, status: 404, message: "Usuário não encontrado." };
  if (!eu) return { ok: false, status: 401, message: "Não autorizado." };
  if (friendList(eu.email_amizades).includes(alvo.email)) return { ok: true, status: 200, message: "" };
  const cfg = settingsOf(alvo.settings);
  if (cfg.requestConfig === "isolate") {
    return { ok: false, status: 403, message: "Esta pessoa não recebe conversas de desconhecidos." };
  }
  if (!cfg.publicAccount) {
    return { ok: false, status: 403, message: "Esta conta é privada. Adicione como amigo para conversar." };
  }
  return { ok: true, status: 200, message: "" };
}

async function diretaExistente(euId: number, alvoId: number) {
  const minhas = await prisma.participante.findMany({
    where: { usuario_id: euId },
    select: { conversa_id: true },
  });
  const ids = minhas.map((m) => m.conversa_id);
  if (ids.length === 0) return null;
  const cand = await prisma.participante.findFirst({
    where: {
      conversa_id: { in: ids },
      usuario_id: alvoId,
      conversa: { tipo: "direta" },
    },
    select: { conversa_id: true },
  });
  if (!cand) return null;
  const total = await prisma.participante.count({ where: { conversa_id: cand.conversa_id } });
  return total === 2 ? cand.conversa_id : null;
}

export async function CreateDirect(request: FastifyRequest<{ Body: { usuario_id: number } }>, reply: FastifyReply) {
  try {
    const alvoId = Number(request.body?.usuario_id);
    if (!Number.isInteger(alvoId)) {
      return reply.status(400).send({ message: "Usuário inválido." });
    }
    const regra = await podeConversar(request.user.id, alvoId);
    if (!regra.ok) return reply.status(regra.status).send({ message: regra.message });

    const existente = await diretaExistente(request.user.id, alvoId);
    if (existente) return reply.status(200).send({ conversa_id: existente });

    const conversa = await prisma.conversa.create({
      data: {
        tipo: "direta",
        participantes: { create: [{ usuario_id: request.user.id }, { usuario_id: alvoId }] },
      },
    });
    return reply.status(201).send({ conversa_id: conversa.id });
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}

function gerarCodigo(): string {
  return crypto.randomBytes(4).toString("hex").toUpperCase();
}

export async function CreateGroup(request: FastifyRequest<{ Body: { nome?: unknown; publica?: unknown } }>, reply: FastifyReply) {
  try {
    const nome = typeof request.body?.nome === "string" ? request.body.nome.trim().slice(0, 60) : "";
    if (!nome) return reply.status(400).send({ message: "O grupo precisa de um nome." });
    const publica = request.body?.publica === true;

    let codigo: string | null = null;
    if (!publica) {
      for (let i = 0; i < 5; i += 1) {
        const tentativa = gerarCodigo();
        const existe = await prisma.conversa.findUnique({ where: { codigo_convite: tentativa } });
        if (!existe) {
          codigo = tentativa;
          break;
        }
      }
      if (!codigo) return reply.status(500).send({ message: "Erro interno no servidor." });
    }

    const conversa = await prisma.conversa.create({
      data: {
        nome,
        tipo: "grupo",
        publica,
        codigo_convite: codigo,
        criador_id: request.user.id,
        participantes: { create: [{ usuario_id: request.user.id }] },
      },
    });
    return reply.status(201).send({ conversa_id: conversa.id, codigo_convite: codigo });
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}

export async function JoinGroup(
  request: FastifyRequest<{ Body: { conversa_id?: unknown; codigo?: unknown } }>,
  reply: FastifyReply
) {
  try {
    const id = Number(request.body?.conversa_id);
    const codigo = typeof request.body?.codigo === "string" ? request.body.codigo.trim().toUpperCase() : "";

    let conversa = null;
    if (codigo) {
      conversa = await prisma.conversa.findUnique({ where: { codigo_convite: codigo } });
      if (!conversa || conversa.tipo !== "grupo") {
        return reply.status(404).send({ message: "Código inválido." });
      }
    } else if (Number.isInteger(id)) {
      conversa = await prisma.conversa.findUnique({ where: { id } });
      if (!conversa || conversa.tipo !== "grupo") {
        return reply.status(404).send({ message: "Grupo não encontrado." });
      }
      if (!conversa.publica) {
        return reply.status(403).send({ message: "Grupo privado: use o código de convite." });
      }
    } else {
      return reply.status(400).send({ message: "Informe o grupo ou o código." });
    }

    try {
      await prisma.participante.create({
        data: { conversa_id: conversa.id, usuario_id: request.user.id },
      });
    } catch {
      // Já participa — idempotente.
    }
    return reply.status(200).send({ conversa_id: conversa.id });
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}

export async function PublicGroups(_request: FastifyRequest, reply: FastifyReply) {
  try {
    const grupos = await prisma.conversa.findMany({
      where: { tipo: "grupo", publica: true },
      select: {
        id: true,
        nome: true,
        data: true,
        _count: { select: { participantes: true } },
      },
      orderBy: { id: "desc" },
      take: 30,
    });
    return reply.status(200).send(
      grupos.map((g) => ({ id: g.id, nome: g.nome, membros: g._count.participantes, data: g.data }))
    );
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}

export async function GetHistory(
  request: FastifyRequest<{ Params: { id: string }; Querystring: { antes?: string; limite?: string } }>,
  reply: FastifyReply
) {
  try {
    const conversaId = Number(request.params.id);
    if (!Number.isInteger(conversaId)) {
      return reply.status(400).send({ message: "Conversa inválida." });
    }
    if (!(await isParticipant(conversaId, request.user.id))) {
      return reply.status(403).send({ message: "Operação não permitida." });
    }
    const limite = Math.min(Math.max(Number(request.query?.limite) || HISTORICO_PADRAO, 1), 100);
    const antes = Number(request.query?.antes);

    const msgs = await prisma.mensagem.findMany({
      where: {
        conversa_id: conversaId,
        ...(Number.isInteger(antes) ? { id: { lt: antes } } : {}),
      },
      select: {
        id: true,
        autor_id: true,
        texto: true,
        data: true,
        autor: { select: { nome: true } },
      },
      orderBy: { id: "desc" },
      take: limite,
    });

    const lista = msgs.reverse().map((m) => {
      let texto = "[mensagem indisponível]";
      try {
        texto = decifrar(m.texto);
      } catch {
        // mantém o placeholder
      }
      return { id: m.id, autor_id: m.autor_id, autor_nome: m.autor.nome, texto, data: m.data };
    });
    return reply.status(200).send(lista);
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}

export async function SendRest(
  request: FastifyRequest<{ Params: { id: string }; Body: { texto?: unknown } }>,
  reply: FastifyReply
) {
  try {
    const conversaId = Number(request.params.id);
    if (!Number.isInteger(conversaId)) {
      return reply.status(400).send({ message: "Conversa inválida." });
    }
    if (!(await isParticipant(conversaId, request.user.id))) {
      return reply.status(403).send({ message: "Operação não permitida." });
    }
    const texto = typeof request.body?.texto === "string" ? request.body.texto : "";
    try {
      const msg = await salvarMensagem(conversaId, request.user.id, texto);
      const autor = await prisma.usuario.findUnique({ where: { id: request.user.id }, select: { nome: true } });
      return reply.status(201).send({ ...msg, autor_nome: autor?.nome ?? "Você" });
    } catch {
      return reply.status(400).send({ message: "Mensagem inválida." });
    }
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}

export async function LeaveConversation(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) {
  try {
    const conversaId = Number(request.params.id);
    if (!Number.isInteger(conversaId)) {
      return reply.status(400).send({ message: "Conversa inválida." });
    }
    if (!(await isParticipant(conversaId, request.user.id))) {
      return reply.status(403).send({ message: "Operação não permitida." });
    }

    await prisma.participante.delete({
      where: { conversa_id_usuario_id: { conversa_id: conversaId, usuario_id: request.user.id } },
    });

    const restantes = await prisma.participante.count({ where: { conversa_id: conversaId } });
    if (restantes === 0) {
      await prisma.conversa.delete({ where: { id: conversaId } });
    }

    return reply.status(200).send({ saiu: true });
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}
