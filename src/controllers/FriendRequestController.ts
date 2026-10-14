import { FastifyReply, FastifyRequest } from "fastify";
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/db";
import { grantConquista } from "./ProfileController";

function friendList(value: unknown): string[] {
  return Array.isArray(value) ? (value as unknown[]).filter((v): v is string => typeof v === "string") : [];
}

function toJson(value: string[]): Prisma.InputJsonValue {
  return value as unknown as Prisma.InputJsonValue;
}

export async function SendNewRequest(request: FastifyRequest<{ Body: FriendRequest }>, reply: FastifyReply) {
  try {
    const { senderEmail, recipientEmail } = request.body;

    if (!senderEmail || !recipientEmail || senderEmail === recipientEmail) {
      return reply.status(400).send({ message: "Solicitação inválida." });
    }

    const sender = await prisma.usuario.findUnique({ where: { email: senderEmail } });
    const recipient = await prisma.usuario.findUnique({ where: { email: recipientEmail } });
    if (!sender || !recipient) {
      return reply.status(404).send({ message: "Usuário não encontrado." });
    }
    if (friendList(sender.email_amizades).includes(recipientEmail)) {
      return reply.status(400).send({ message: "Vocês já são amigos." });
    }

    const existing = await prisma.pedidoAmizade.findFirst({
      where: {
        OR: [
          { email_destinatario: recipientEmail, email_remetente: senderEmail },
          { email_destinatario: senderEmail, email_remetente: recipientEmail },
        ],
      },
    });
    if (existing) {
      return reply.status(400).send({ message: "Já existe um pedido pendente entre vocês." });
    }

    await prisma.pedidoAmizade.create({
      data: {
        email_remetente: senderEmail,
        email_destinatario: recipientEmail,
      }
    });

    return reply.status(201).send({ message: "Pedido enviado!" });
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}

export async function GetAllRequestsReceivedByUser(request: FastifyRequest<{ Params: { email: string } }>, reply: FastifyReply) {
  try {
    const { email } = request.params;

    const receivedRequests = await prisma.pedidoAmizade.findMany({
      where: {
        email_destinatario: email
      }
    });

    return reply.status(200).send(receivedRequests);
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}

export async function GetAllRequestsSentByUser(request: FastifyRequest<{ Params: { email: string } }>, reply: FastifyReply) {
  try {
    const { email } = request.params;

    const sentRequests = await prisma.pedidoAmizade.findMany({
      where: {
        email_remetente: email
      }
    });

    return reply.status(200).send(sentRequests);
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}

export async function AcceptFriendRequest(request: FastifyRequest<{ Params: { id: number } }>, reply: FastifyReply) {
  try {
    const { id } = request.params;

    const friendReq = await prisma.pedidoAmizade.findUnique({
      where: {
        id: Number(id)
      }
    });
    if (!friendReq) {
      return reply.status(404).send({ message: "Pedido não encontrado." });
    }

    const email_destinatario = friendReq.email_destinatario;
    const email_remetente = friendReq.email_remetente;
    if (!email_destinatario || !email_remetente) {
      return reply.status(400).send({ message: "Pedido inválido." });
    }

    const sender = await prisma.usuario.findUnique({ where: { email: email_remetente } });
    const recipient = await prisma.usuario.findUnique({ where: { email: email_destinatario } });
    if (!sender || !recipient) {
      return reply.status(404).send({ message: "Usuário não encontrado." });
    }

    const otherReq = await prisma.pedidoAmizade.findFirst({
      where: {
        email_destinatario: email_remetente,
        email_remetente: email_destinatario
      }
    });

    const recipientFriends = friendList(recipient.email_amizades);
    const senderFriends = friendList(sender.email_amizades);
    if (!recipientFriends.includes(email_remetente)) recipientFriends.push(email_remetente);
    if (!senderFriends.includes(email_destinatario)) senderFriends.push(email_destinatario);

    const ops: Prisma.PrismaPromise<unknown>[] = [
      prisma.usuario.update({
        where: { id: recipient.id },
        data: { email_amizades: toJson(recipientFriends) },
      }),
      prisma.usuario.update({
        where: { id: sender.id },
        data: { email_amizades: toJson(senderFriends) },
      }),
      prisma.pedidoAmizade.delete({ where: { id: Number(friendReq.id) } }),
    ];
    if (otherReq) {
      ops.push(prisma.pedidoAmizade.delete({ where: { id: Number(otherReq.id) } }));
    }
    await prisma.$transaction(ops);

    await grantConquista(sender.id, "primeira-amizade");
    await grantConquista(recipient.id, "primeira-amizade");

    return reply.status(200).send({ message: "Nova amizade adicionada!" });
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}

export async function DeleteFriendRequest(request: FastifyRequest<{ Params: { id: number } }>, reply: FastifyReply) {
  try {
    const { id } = request.params;

    await prisma.pedidoAmizade.delete({
      where: {
        id: Number(id)
      }
    });

    return reply.status(204).send();
  } catch {
    return reply.status(500).send({ message: "Erro interno no servidor." });
  }
}
