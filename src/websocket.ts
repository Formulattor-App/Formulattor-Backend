import { FastifyInstance } from "fastify";
import { WebSocket, WebSocketServer } from "ws";
import type { Server } from "http";
import { prisma } from "./lib/db";
import { isParticipant, salvarMensagem } from "./controllers/ChatController";

type ClientMsg = {
  tipo?: string;
  token?: unknown;
  conversaId?: unknown;
  texto?: unknown;
  eco?: unknown;
};

const ChatSocket = (server: Server, app: FastifyInstance) => {
  const wss = new WebSocketServer({ server });
  const salas = new Map<number, Set<WebSocket>>();

  const sairDasSalas = (socket: WebSocket) => {
    for (const [id, membros] of salas) {
      membros.delete(socket);
      if (membros.size === 0) salas.delete(id);
    }
  };

  const difundir = (conversaId: number, payload: string) => {
    const membros = salas.get(conversaId);
    if (!membros) return;
    for (const socket of membros) {
      if (socket.readyState === WebSocket.OPEN) socket.send(payload);
    }
  };

  wss.on("connection", (socket: WebSocket) => {
    let usuarioId: number | null = null;

    socket.on("message", async (raw) => {
      let msg: ClientMsg;
      try {
        msg = JSON.parse(raw.toString()) as ClientMsg;
      } catch {
        return;
      }

      if (usuarioId === null) {
        if (msg.tipo === "auth" && typeof msg.token === "string") {
          try {
            const payload = app.jwt.verify<{ id: number }>(msg.token);
            usuarioId = payload.id;
            socket.send(JSON.stringify({ tipo: "pronto" }));
          } catch {
            socket.close(4401, "Não autorizado.");
          }
        } else {
          socket.close(4401, "Não autorizado.");
        }
        return;
      }

      const conversaId = Number(msg.conversaId);
      if (!Number.isInteger(conversaId)) return;

      if (msg.tipo === "entrar") {
        if (await isParticipant(conversaId, usuarioId)) {
          let membros = salas.get(conversaId);
          if (!membros) {
            membros = new Set();
            salas.set(conversaId, membros);
          }
          membros.add(socket);
          socket.send(JSON.stringify({ tipo: "entrou", conversaId }));
        } else {
          socket.send(JSON.stringify({ tipo: "erro", conversaId, message: "Operação não permitida." }));
        }
        return;
      }

      if (msg.tipo === "mensagem" && typeof msg.texto === "string") {
        if (!(await isParticipant(conversaId, usuarioId))) {
          socket.send(JSON.stringify({ tipo: "erro", conversaId, message: "Operação não permitida." }));
          return;
        }
        try {
          const salva = await salvarMensagem(conversaId, usuarioId, msg.texto);
          const autor = await prisma.usuario.findUnique({
            where: { id: usuarioId },
            select: { nome: true },
          });
          difundir(
            conversaId,
            JSON.stringify({
              tipo: "mensagem",
              conversaId,
              eco: typeof msg.eco === "string" ? msg.eco : null,
              mensagem: { ...salva, autor_nome: autor?.nome ?? "Você" },
            })
          );
        } catch {
          socket.send(JSON.stringify({ tipo: "erro", conversaId, message: "Mensagem inválida." }));
        }
      }
    });

    socket.on("close", () => sairDasSalas(socket));
    socket.on("error", () => sairDasSalas(socket));
  });

  return wss;
};

export default ChatSocket;
