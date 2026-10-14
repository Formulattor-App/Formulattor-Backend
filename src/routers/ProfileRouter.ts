import { FastifyInstance } from "fastify";
import Authenticated from "../middlewares";
import { GetProfile, RegisterView } from "../controllers/ProfileController";

const ProfileRouter = async (app: FastifyInstance) => {
  app.get<{ Params: { id: string } }>("/perfil/:id", {
    preHandler: [Authenticated],
  }, async (request, reply) => {
    await GetProfile(request, reply);
  });

  app.post<{ Params: { id: string } }>("/aulas/:id/vista", {
    preHandler: [Authenticated],
  }, async (request, reply) => {
    await RegisterView(request, reply);
  });
};

export default ProfileRouter;
