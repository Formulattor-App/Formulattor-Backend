import { FastifyInstance } from "fastify";
import Authenticated from "../middlewares";
import {
  CreateDirect,
  CreateGroup,
  GetConversas,
  GetHistory,
  JoinGroup,
  LeaveConversation,
  PublicGroups,
  SendRest,
} from "../controllers/ChatController";

const ChatRouter = async (app: FastifyInstance) => {
  app.get("/chat/conversas", { preHandler: [Authenticated] }, async (request, reply) => {
    await GetConversas(request, reply);
  });

  app.get("/chat/grupos/publicos", { preHandler: [Authenticated] }, async (request, reply) => {
    await PublicGroups(request, reply);
  });

  app.post<{ Body: { usuario_id: number } }>("/chat/direta", {
    preHandler: [Authenticated],
    schema: {
      body: {
        type: "object",
        properties: { usuario_id: { type: "number" } },
        required: ["usuario_id"],
      },
    },
  }, async (request, reply) => {
    await CreateDirect(request, reply);
  });

  app.post<{ Body: { nome?: unknown; publica?: unknown } }>("/chat/grupos", {
    preHandler: [Authenticated],
    schema: {
      body: {
        type: "object",
        properties: { nome: { type: "string" }, publica: { type: "boolean" } },
        required: ["nome"],
      },
    },
  }, async (request, reply) => {
    await CreateGroup(request, reply);
  });

  app.post<{ Body: { conversa_id?: unknown; codigo?: unknown } }>("/chat/grupos/entrar", {
    preHandler: [Authenticated],
  }, async (request, reply) => {
    await JoinGroup(request, reply);
  });

  app.get<{ Params: { id: string }; Querystring: { antes?: string; limite?: string } }>("/chat/:id/mensagens", {
    preHandler: [Authenticated],
  }, async (request, reply) => {
    await GetHistory(request, reply);
  });

  app.post<{ Params: { id: string }; Body: { texto?: unknown } }>("/chat/:id/mensagens", {
    preHandler: [Authenticated],
  }, async (request, reply) => {
    await SendRest(request, reply);
  });

  app.delete<{ Params: { id: string } }>("/chat/:id/sair", {
    preHandler: [Authenticated],
  }, async (request, reply) => {
    await LeaveConversation(request, reply);
  });
};

export default ChatRouter;
