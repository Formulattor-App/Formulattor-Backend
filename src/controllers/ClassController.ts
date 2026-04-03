import { FastifyReply, FastifyRequest } from "fastify";
import { prisma } from "../lib/db";
import { ExtractSubject } from "../utils";

export async function GetClassById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
        const { id } = request.params;
        const UserJwt = request.user;
    
        const Result = await prisma.aulas.findUnique({
            where: {
                id: Number(id)
            }
        });
    
        if (!Result) {
            return reply.status(400).send({
                message: "Aula não encontrada."
            });
        }
    
        const User = await prisma.usuario.findUnique({
            select: {
                id: true,
                nome: true,
                email: true,
                pontuacao: true,
                datanascimento: true,
            },
            where: {
                id: UserJwt.id
            }
        });
    
        if (!User) {
            return reply.status(400).send({
                message: "Usuário não existe."
            });
        }
        
        const Enrollments = await prisma.matriculas.findMany({
            where: {
                usuario_id: User.id,
                materia_id: Result.materia_id
            }
        });
    
        if (Enrollments.length === 0) {
            return reply.status(400).send({
                message: "Não existem matrículas.",
                User
            });
        } 
    
        return reply.status(200).send(Result);
    } catch (error) {
        console.error('Erro:', error);
        return reply.status(500).send({
            message: "Erro interno no servidor"
        });
    }
}

export async function GetClasses(reply: FastifyReply) {
     try {
        const Result = await prisma.aulas.findMany({
            select: {
                id: true,
                nome: true,
                contexto: true
            }
        });
        reply.status(200).send(Result);
    } catch (error) {
        console.error('Erro:', error);
        return reply.status(500).send({
            message: "Erro interno no servidor"
        });
    }
}

export async function GetClassByUserCourses(request: FastifyRequest, reply: FastifyReply) {
    try {
        const UserId = request.user.id;

        const Result = await prisma.aulas.findMany({
            where: {
                materias: {
                    matriculas: {
                        some: {
                            usuario_id: UserId
                        }
                    }
                }
            },
            select: {
                id: true,
                nome: true,
                contexto: true
            }
        });

        return reply.status(200).send(Result);
    } catch (error) {
        console.error('Erro:', error);
        return reply.status(500).send({
            message: "Erro interno no servidor"
        });
    }
}

export async function GetClassBySubject(request: FastifyRequest<{ Params: { materia_id_ou_nome: string } }>, reply: FastifyReply) {
    try {
        const { materia_id_ou_nome } = request.params;

        const SubjectResult = ExtractSubject(materia_id_ou_nome);

        const Result = await prisma.aulas.findMany({
            select: {
                id: true, 
                nome: true,
                contexto: true
            },
            where: {
                materia_id: SubjectResult
            }
        });
        
        reply.status(200).send(Result);
    } catch (error) {
        console.error('Erro:', error);
        return reply.status(500).send({
            message: "Erro interno no servidor"
        });
    }
}