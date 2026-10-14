import { FastifyReply, FastifyRequest } from "fastify";
import { prisma } from "../lib/db";

function Shuffle<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const k = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[k]] = [shuffled[k], shuffled[i]];
    }
    return shuffled;
}

export async function GetQuestions(request: FastifyRequest<{ Params: { aula_id: number } }>, reply: FastifyReply) {
    try {
        const { aula_id } = request.params;

        const Question = await prisma.questoes.findFirst({
            select: {
                id: true,
                enunciado: true
            },
            where: {
                aula_id: Number(aula_id)
            },
            orderBy: {
                id: 'asc'
            }
        });

        if (!Question) {
            return reply.status(400).send({ 
                message: "A questão não foi encontrada."
            });
        }

        const Responses =  await prisma.respperg.findMany({
            select: {
                id: true,
                resposta: true,
                verdadeira: true,
                questao_id: true,
            },
            where: {
                questao_id: Question.id
            }
        });

        // DÉBITO CONHECIDO: `verdadeira` é exposto ao client por compatibilidade
        // com o frontend atual. A correção exige endpoint de correção
        // server-side (fora do escopo desta onda).
        const RandomOrderResponses = Shuffle(Responses);

        const Data = {
            Q: Question,
            A: RandomOrderResponses
        } 

        return reply.status(200).send(Data);

    } catch {
        return reply.status(500).send({
            message: "Erro interno no servidor"
        });
    }
}