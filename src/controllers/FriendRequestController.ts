import { FastifyReply, FastifyRequest } from "fastify";
import { prisma } from "../lib/db";

export async function SendNewRequest(request: FastifyRequest< { Body: FriendRequest } >, reply: FastifyReply){
    
    try{

        const {senderEmail, recipientEmail} = request.body;
    
        const possiblyRepeatedReq = await prisma.pedidoAmizade.findFirst({
            where:{
                email_destinatario: recipientEmail,
                email_remetente: senderEmail
            }
        });
        
        if(!possiblyRepeatedReq){
            await prisma.pedidoAmizade.create({
                data: {
                    email_remetente: senderEmail,
                    email_destinatario: recipientEmail,
                }
            });
    
            return reply.status(201).send("Pedido enviado!");
        }
        return reply.status(400).send("Você já enviou um pedido... paciência!"); 
    }
    catch(error){
        console.error(error);
    }
}

export async function GetAllRequestsReceivedByUser(request: FastifyRequest< { Params: { email: string } } >, reply: FastifyReply){
    try{
        
        const { email } = request.params;
        
        const receivedRequests = await prisma.pedidoAmizade.findMany({
            where: {
                email_destinatario: email
            }
        });

        if(receivedRequests.length > 0){
            return reply.status(200).send(receivedRequests);
        }

        if(receivedRequests.length === 0){
            return reply.status(200).send("Ops, parece que você não recebeu pedidos no momento...");
        }
    }
    catch(error){
        console.error(error);
    }

}

export async function GetAllRequestsSentByUser(request: FastifyRequest< { Params: { email: string } } >, reply: FastifyReply){
    
    try{
        const { email } = request.params;

        const sentRequests = await prisma.pedidoAmizade.findMany({
            where: {
                email_remetente: email
            }
        });

        if(sentRequests.length > 0){
            return reply.status(200).send(sentRequests);
        }

        if(sentRequests.length === 0){
            return reply.status(200).send("Ops, parece que você não enviou pedidos ainda...");
        }    
    }
    catch(error){
        console.error(error);
    }
}

export async function AcceptFriendRequest(request: FastifyRequest< { Params: { id: number } } >, reply: FastifyReply){

    try {
        const { id } = request.params;
    
        const friendReq = await prisma.pedidoAmizade.findUnique({
            where: {
                id: Number(id)
            }
        });
    
        
        if(friendReq){
    
            const email_destinatario = friendReq.email_destinatario;
            const email_remetente = friendReq.email_remetente;
        
            const otherReq = await prisma.pedidoAmizade.findFirst({
                where: {
                    email_destinatario: email_remetente,
                    email_remetente: email_destinatario
                }
            });
    
            const sender = await prisma.usuario.findUnique({
                where: {
                    email: email_remetente
                }
            });
    
            const recipient = await prisma.usuario.findUnique({
                where: {
                    email: email_destinatario
                }
            });
    
            if(recipient && sender){
                recipient.email_amizades.push(email_remetente);
                sender.email_amizades.push(email_destinatario);
    
                await prisma.usuario.update({
                    where: {
                        id: recipient.id
                    },
                    data: {
                        email_amizades: {
                            push: email_remetente
                        }
                    }
                });
    
                await prisma.usuario.update({
                    where: {
                        id: sender.id
                    },
                    data: {
                        email_amizades: {
                            push: email_destinatario
                        }
                    }
                });
            }

            await prisma.pedidoAmizade.delete({
                where: {
                    id: Number(friendReq.id)
                }
            });
    
            if(otherReq)
                await prisma.pedidoAmizade.delete({
                    where: {
                        id: Number(otherReq.id)
                    }
                });
    
            return reply.status(200).send("Nova amizade adicionada!");
    
        }
    }
    catch (error) {
        console.error(error);
    }

}

export async function DeleteFriendRequest(request: FastifyRequest< { Params: { id: number } } >, reply: FastifyReply){

    try{
        const { id } = request.params;
    
        await prisma.pedidoAmizade.delete({
            where: {
                id: Number(id)
            }
        });
    
        return reply.status(204).send("Solicitação de amizade recusada com sucesso");
    }
    catch(error){
        console.error(error);
    }

}