import { FastifyReply, FastifyRequest } from "fastify";
import { prisma } from "../lib/db";
import { grantConquista } from "./ProfileController";

export async function JoinCourse(request: FastifyRequest<{ Body: MatriculateType }>, reply: FastifyReply) {
    try {
        const { subject_id, email } = request.body;

        if (!email) {
            return reply.status(401).send('Usuário não autenticado');
        }

        if (![1, 2, 3].includes(subject_id)) {
            return reply.status(400).send('Matéria inválida');
        }

        const User = await prisma.usuario.findUnique({
            where: {
                email: email
            }
        });
        
        if(!User) {
            return reply.status(404).send('Usuário não encontrado');
        }

        const ExistingResult = await prisma.matriculas.findFirst({
            select: {
                id: true
            },
            where: {
                usuario_id: User.id,
                materia_id: subject_id
            }
        });

        if (ExistingResult) {
            return reply.status(400).send('Você já está matriculado nesta matéria');
        }

        const CurrentDate = new Date();

        await prisma.matriculas.create({
            data: {
                usuario_id: User.id,
                materia_id: subject_id,
                data_matricula: CurrentDate
            }
        });

        await grantConquista(User.id, "primeira-matricula");

        return reply.status(201).send({ message: "Matrícula realizada" });

    } catch {
        return reply.status(500).send({
            message: "Erro interno no servidor"
        });
    }
}

export async function ListCourses(request: FastifyRequest<{ Params: { user_id: number } }>, reply: FastifyReply) {
    try {
        const { user_id } = request.params;

        const Courses = await prisma.matriculas.findMany({
            where: {
                usuario_id: Number(user_id)
            }
        });
    
        return reply.status(200).send(Courses);
    } catch {
        return reply.status(500).send({
            message: "Erro interno no servidor"
        });
    }
}