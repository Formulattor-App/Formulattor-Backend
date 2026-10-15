import { FastifyReply, FastifyRequest } from "fastify";
import { prisma } from "../lib/db";
import { ExtractSubject } from "../utils";

type AulaResumo = {
  id: number;
  nome: string | null;
  materia_id: number;
  resumo: string | null;
};

async function comVistos(usuarioId: number, aulas: AulaResumo[]) {
  if (aulas.length === 0) return aulas.map((a) => ({ ...a, vista: false }));
  const vistas = await prisma.aula_vista.findMany({
    where: { usuario_id: usuarioId, aula_id: { in: aulas.map((a) => a.id) } },
    select: { aula_id: true },
  });
  const set = new Set(vistas.map((v) => v.aula_id));
  return aulas.map((a) => ({ ...a, vista: set.has(a.id) }));
}

export async function GetClassById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
        const { id } = request.params;
        const UserJwt = request.user;
    
        const Result = await prisma.aulas.findUnique({
            select: {
                id: true,
                nome: true,
                materia_id: true,
                contexto: true,
                conteudo_1: true,
                conteudo_2: true,
                resumo: true,
                markdown: true,
            },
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
                message: "Não existem matrículas."
            });
        } 
    
        return reply.status(200).send(Result);
    } catch {
        return reply.status(500).send({
            message: "Erro interno no servidor"
        });
    }
}

export async function GetClasses(request: FastifyRequest, reply: FastifyReply) {
     try {
        const Result = await prisma.aulas.findMany({
            select: {
                id: true,
                nome: true,
                materia_id: true,
                resumo: true,
            },
            orderBy: [{ materia_id: "asc" }, { nome: "asc" }],
        });
        reply.status(200).send(await comVistos(request.user.id, Result));
    } catch {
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
                materia_id: true,
                resumo: true,
            },
            orderBy: [{ materia_id: "asc" }, { nome: "asc" }],
        });

        return reply.status(200).send(await comVistos(UserId, Result));
    } catch {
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
                materia_id: true,
                resumo: true,
            },
            where: {
                materia_id: SubjectResult
            },
            orderBy: { nome: "asc" },
        });
        
        reply.status(200).send(await comVistos(request.user.id, Result));
    } catch {
        return reply.status(500).send({
            message: "Erro interno no servidor"
        });
    }
}
