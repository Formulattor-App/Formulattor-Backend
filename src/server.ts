import fastify from "fastify";
import fastifyCors from "@fastify/cors";
import UserRouter from "./routers/UserRouter";
import ChatSocket from "./websocket";
import fastifyCookie from "@fastify/cookie";
import fastifyJwt from "@fastify/jwt";
import CourseRouter from "./routers/CourseRouter";
import ExerciseRouter from "./routers/ExerciseRouter";
import ClassRouter from "./routers/ClassRouter";
import FriendRequestRouter from "./routers/FriendRequestRouter";
import ProfileRouter from "./routers/ProfileRouter";
import ChatRouter from "./routers/ChatRouter";
import { env, resolveJwtSecret } from "./lib/env";

const app = fastify();

async function init() {
  try {
    const jwtSecret = resolveJwtSecret();

    await app.register(fastifyCors, {
      origin: env.corsOrigins,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      credentials: true,
    });

    await app.register(fastifyCookie, {
      secret: jwtSecret,
      parseOptions: {
        secure: false,
        httpOnly: true,
        sameSite: "lax",
      },
    });

    await app.register(fastifyJwt, { secret: jwtSecret });

    await app.register(UserRouter);
    await app.register(CourseRouter);
    await app.register(ExerciseRouter);
    await app.register(ClassRouter);
    await app.register(FriendRequestRouter);
    await app.register(ProfileRouter);
    await app.register(ChatRouter);

    await app.listen({ port: env.port, host: env.host });
    if (env.enableWs) ChatSocket(app.server, app);
    console.log(`Formulattor API ouvindo em http://${env.host}:${env.port}/`);
  } catch (error) {
    console.error("Falha ao iniciar o servidor:", error);
    process.exit(1);
  }
}

init();
