import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/db";
import bcrypt from "bcrypt";
import { grantConquista } from "./ProfileController";

const DEFAULT_SETTINGS = {
  publicAccount: false,
  requestConfig: "default",
  foto: 1,
};

function friendList(value: unknown): string[] {
  return Array.isArray(value) ? (value as unknown[]).filter((v): v is string => typeof v === "string") : [];
}

function toJson(value: string[]): Prisma.InputJsonValue {
  return value as unknown as Prisma.InputJsonValue;
}

export async function RegisterNewUser(request: FastifyRequest<{ Body: NewUser }>, reply: FastifyReply, app: FastifyInstance) {
  try {
    const { name, email, password } = request.body;

    if (!name || !email || !password) {
      return reply.status(400).send('Todos os campos são obrigatórios');
    }

    const ExistingUser = await prisma.usuario.findUnique({
      where: {
        email: email
      }
    });

    if (ExistingUser) {
      return reply.status(400).send('E-mail já cadastrado');
    }

    const HashedPassword = await bcrypt.hash(password, 10);

    const User = await prisma.usuario.create({
      data: {
        nome: name,
        email: email,
        senha: HashedPassword,
        settings: DEFAULT_SETTINGS as unknown as Prisma.InputJsonValue,
        email_amizades: toJson([]),
      }
    });

    const token = app.jwt.sign(
      {
        id: User.id,
        email: User.email,
        name: User.nome,
      },
      {
        expiresIn: "24h"
      }
    );

    return reply.status(201).send({ token: token, email: User.email });
  } catch {
    return reply.status(500).send({
      message: "Erro interno no servidor"
    });
  }
}

export async function LoginUser(request: FastifyRequest<{ Body: NewUser }>, reply: FastifyReply, app: FastifyInstance) {
  try {
    const { email, password } = request.body;

    if (!email || !password) {
      return reply.status(400).send('Todos os campos são obrigatórios');
    }

    const User = await prisma.usuario.findUnique({
      where: {
        email: email
      }
    });

    if (!User) {
      return reply.status(400).send('E-mail ou senha incorretos');
    }

    const match = await bcrypt.compare(password, User.senha);

    if (!match) {
      return reply.status(400).send('E-mail ou senha incorretos');
    }

    const token = app.jwt.sign(
      {
        id: User.id,
        email: User.email,
        name: User.nome,
      },
      {
        expiresIn: "24h"
      }
    );

    return reply.status(200).send({ token: token, email: User.email });
  } catch {
    return reply.status(500).send({
      message: "Erro interno no servidor"
    });
  }
}

export async function GetTopTenUsers(reply: FastifyReply) {
  try {
    const Users = await prisma.usuario.findMany({
      select: {
        id: true,
        nome: true,
        pontuacao: true,
        email: true,
      },
      orderBy: {
        pontuacao: 'desc'
      },
      take: 10
    });

    return reply.status(200).send(Users);
  } catch {
    return reply.status(500).send({
      message: "Erro interno no servidor"
    });
  }
}

export async function GetUserByEmail(request: FastifyRequest<{ Params: { email: string } }>, reply: FastifyReply) {
  try {
    const { email } = request.params;
    const User = await prisma.usuario.findUnique({
      where: {
        email: email
      }
    });

    if (!User) return reply.status(404).send("Usuário não encontrado");
    // Rota pública por compatibilidade com o frontend: nunca expõe a senha.
    const { senha: _omitted, ...safe } = User;
    return reply.status(200).send(safe);
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor" });
  }
}

type UpdateBody = {
  nome?: unknown;
  datanascimento?: unknown;
  descricao?: unknown;
  settings?: unknown;
};

function sanitizeSettings(input: unknown, isAdmin: boolean): Record<string, unknown> | undefined {
  if (typeof input !== "object" || input === null) return undefined;
  const s = input as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  if (typeof s.publicAccount === "boolean") out.publicAccount = s.publicAccount;
  if (typeof s.requestConfig === "string" && ["default", "isolate", "friendly"].includes(s.requestConfig)) {
    out.requestConfig = s.requestConfig;
  }
  if (typeof s.foto === "number" && Number.isInteger(s.foto) && s.foto >= 1 && s.foto <= 8) {
    out.foto = s.foto;
  }
  // Foto personalizada por URL: só admin.
  if (isAdmin && typeof s.custom === "object" && s.custom !== null) {
    const c = s.custom as Record<string, unknown>;
    const enabled = c.enabled === true;
    const url = typeof c.url === "string" ? c.url.trim().slice(0, 500) : "";
    if (enabled && /^https:\/\/.+\..+/.test(url)) {
      out.custom = { enabled: true, url };
    } else {
      out.custom = { enabled: false, url: "" };
    }
  }
  return out;
}

export async function UpdateUser(request: FastifyRequest<{ Body: UpdateBody }>) {
  // O usuário só edita o próprio perfil: id vem do JWT, nunca do body.
  const userId = request.user.id;
  const data: { nome?: string; datanascimento?: Date; descricao?: string | null; settings?: Prisma.InputJsonValue } = {};

  if (typeof request.body.nome === "string" && request.body.nome.trim().length > 0) {
    data.nome = request.body.nome.trim().slice(0, 50);
  }
  if (typeof request.body.descricao === "string") {
    const desc = request.body.descricao.trim().slice(0, 300);
    data.descricao = desc.length > 0 ? desc : null;
  }
  if (typeof request.body.datanascimento === "string") {
    const d = new Date(request.body.datanascimento);
    if (!Number.isNaN(d.getTime())) data.datanascimento = d;
  }
  const requester = await prisma.usuario.findUnique({ where: { id: userId }, select: { admin: true, settings: true } });
  const settings = sanitizeSettings(request.body.settings, requester?.admin === true);
  if (settings) {
    const current = (requester?.settings ?? {}) as Record<string, unknown>;
    const merged = { ...(typeof current === "object" && current !== null ? current : {}), ...settings };
    data.settings = merged as unknown as Prisma.InputJsonValue;
  }

  const User = await prisma.usuario.update({
    where: { id: userId },
    data,
  });
  const { senha: _omitted, ...safe } = User;
  return safe;
}

export async function GetUserFriendships(request: FastifyRequest<{ Params: { email: string } }>, reply: FastifyReply) {
  try {
    const { email } = request.params;

    const User = await prisma.usuario.findUnique({
      where: {
        email: email
      }
    });

    if (!User) return reply.status(404).send({ message: "Usuário não encontrado." });
    return reply.status(200).send(friendList(User.email_amizades));
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}

export async function RemoveUserFriendship(request: FastifyRequest<{ Body: { user_email: string, friend_email: string } }>, reply: FastifyReply) {
  try {
    const { user_email, friend_email } = request.body;

    const User = await prisma.usuario.findUnique({ where: { email: user_email } });
    const Friend = await prisma.usuario.findUnique({ where: { email: friend_email } });

    if (!User || !Friend) {
      return reply.status(404).send({ message: "Usuário não encontrado." });
    }

    const userFriends = friendList(User.email_amizades).filter((email) => email !== Friend.email);
    const friendFriends = friendList(Friend.email_amizades).filter((email) => email !== User.email);

    await prisma.$transaction([
      prisma.usuario.update({ where: { id: User.id }, data: { email_amizades: toJson(userFriends) } }),
      prisma.usuario.update({ where: { id: Friend.id }, data: { email_amizades: toJson(friendFriends) } }),
    ]);

    return reply.status(200).send({ message: "Amizade removida." });
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}

export async function FriendlyAddFriend(request: FastifyRequest<{ Body: { user_email: string, friend_email: string } }>, reply: FastifyReply) {
  try {
    const { user_email, friend_email } = request.body;

    if (!user_email || !friend_email || user_email === friend_email) {
      return reply.status(400).send({ message: "Solicitação inválida." });
    }

    const User = await prisma.usuario.findUnique({ where: { email: user_email } });
    const Friend = await prisma.usuario.findUnique({ where: { email: friend_email } });

    if (!User || !Friend) {
      return reply.status(404).send({ message: "Usuário não encontrado." });
    }

    const userFriends = friendList(User.email_amizades);
    const friendFriends = friendList(Friend.email_amizades);
    if (!userFriends.includes(friend_email)) userFriends.push(friend_email);
    if (!friendFriends.includes(user_email)) friendFriends.push(user_email);

    await prisma.$transaction([
      prisma.usuario.update({ where: { id: User.id }, data: { email_amizades: toJson(userFriends) } }),
      prisma.usuario.update({ where: { id: Friend.id }, data: { email_amizades: toJson(friendFriends) } }),
    ]);

    await grantConquista(User.id, "primeira-amizade");
    await grantConquista(Friend.id, "primeira-amizade");

    return reply.status(200).send({ message: "Amizade adicionada." });
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}

const MAX_SEARCH_RESULTS = 20;

export async function GetUsersStartingWith(request: FastifyRequest<{ Params: { email_or_name: string } }>, reply: FastifyReply) {
  try {
    const { email_or_name } = request.params;
    const term = (email_or_name ?? "").trim().toLowerCase();
    if (term.length === 0) return reply.status(200).send([]);

    // SQLite não suporta `mode: insensitive`: filtra em memória sobre seleção sem senha.
    const Users = await prisma.usuario.findMany({
      select: {
        id: true,
        nome: true,
        email: true,
        pontuacao: true,
        settings: true,
        email_amizades: true,
        admin: true,
      },
      take: 100,
    });

    const filtered = Users.filter(
      (u) => u.nome.toLowerCase().startsWith(term) || u.email.toLowerCase().startsWith(term)
    ).slice(0, MAX_SEARCH_RESULTS);

    return reply.status(200).send(filtered);
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}

export async function DeleteUser(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
  try {
    const { id } = request.params;
    const userId = Number(id);
    if (!Number.isInteger(userId)) {
      return reply.status(400).send({ message: "Id inválido." });
    }

    const target = await prisma.usuario.findUnique({ where: { id: userId } });
    if (!target) return reply.status(404).send({ message: "Usuário não encontrado." });

    const requester = await prisma.usuario.findUnique({ where: { id: request.user.id } });
    if (request.user.id !== userId && !requester?.admin) {
      return reply.status(403).send({ message: "Operação não permitida." });
    }

    await prisma.$transaction([
      prisma.pedidoAmizade.deleteMany({
        where: { OR: [{ email_remetente: target.email }, { email_destinatario: target.email }] },
      }),
      prisma.matriculas.deleteMany({ where: { usuario_id: userId } }),
      prisma.respostas.deleteMany({ where: { usuario_id: userId } }),
      prisma.usuario.delete({ where: { id: userId } }),
    ]);

    return reply.status(200).send({ message: "Usuário removido." });
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}
