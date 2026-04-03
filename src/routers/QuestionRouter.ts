import { FastifyInstance } from "fastify";
import Authenticated from "../middlewares";
import { GetQuestions } from "../controllers/QuestionController";

const QuestionRouter = async (app: FastifyInstance) => {
    app.get<{ Params: { aula_id: number }}>("/aulas/:aula_id/perguntas", {
        preHandler: [ Authenticated ]
    }, async (request, reply) => {
        await GetQuestions(request, reply);
    });
}

export default QuestionRouter;