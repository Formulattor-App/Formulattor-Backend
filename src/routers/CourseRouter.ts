import { FastifyInstance } from "fastify";
import { JoinCourse, ListCourses } from "../controllers/CourseController";
import Authenticated from "../middlewares";

const CourseRouter = async (app: FastifyInstance) => {
    app.get<{ Params: { user_id: number } }>("/enrollments/:user_id", {
        preHandler: [ Authenticated ]
    }, async (request, reply) => {
        await ListCourses(request, reply);
    });

    app.post<{ Body: MatriculateType }>("/enroll", { 
        preHandler: [ Authenticated ],
        schema: {
            body: {
                type: 'object',
                properties: {
                    subject_id: { type: 'number' },
                    email: { type: 'string' }
                },
                required: ['subject_id', 'email']
            }
        }
    }, async (request, reply) => {
        await JoinCourse(request, reply);
    });
}

export default CourseRouter;