import { FastifyRequest, FastifyReply } from "fastify";

const Authenticated = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
        await request.jwtVerify();
    } catch (error) {
        reply.status(401).send({ message: "Não autorizado." });
    }
}

export default Authenticated;