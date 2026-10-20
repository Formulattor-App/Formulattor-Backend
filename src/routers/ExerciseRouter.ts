import { FastifyInstance } from "fastify";
import Authenticated from "../middlewares";
import {
  AnswerExercise,
  GetExerciseSummary,
  GetExercises,
  GetExercisesByAula,
} from "../controllers/ExerciseController";

const ExerciseRouter = async (app: FastifyInstance) => {
  app.get("/exercicios", { preHandler: [Authenticated] }, GetExercises);

  app.get("/exercicios/resumo", { preHandler: [Authenticated] }, GetExerciseSummary);

  app.get<{ Params: { aula_id: string } }>(
    "/exercicios/aula/:aula_id",
    { preHandler: [Authenticated] },
    GetExercisesByAula
  );

  app.post<{ Params: { questao_id: string }; Body: { alternativa_id?: number } }>(
    "/exercicios/:questao_id/responder",
    { preHandler: [Authenticated] },
    AnswerExercise
  );
};

export default ExerciseRouter;
