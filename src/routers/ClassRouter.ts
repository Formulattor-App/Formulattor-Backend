import { FastifyInstance } from "fastify";
import Authenticated from "../middlewares";
import { GetClassById, GetClassByUserCourses, GetClasses, GetClassBySubject } from "../controllers/ClassController";

const ClassRouter = async (app: FastifyInstance) => {
    app.get("/aulas", {
        preHandler: [ Authenticated ]
    }, async (request, reply) => {
        await GetClasses(request, reply);
    });

    app.get<{ Params: { id: string }}>("/aulas/:id", {
        preHandler: [ Authenticated ]
    }, async (request, reply) => {
        await GetClassById(request, reply);
    }); 

    app.get<{ Params: { materia_id_ou_nome: string } }>("/aulas/materias/:materia_id_ou_nome", {
        preHandler: [ Authenticated ]
    }, async (request, reply) => {
        await GetClassBySubject(request, reply)
    });

    app.get("/minhas-aulas", {
        preHandler: [ Authenticated ]
    }, async (request, reply) => {
        await GetClassByUserCourses(request, reply);
    });
}

export default ClassRouter;