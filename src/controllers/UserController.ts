import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { prisma } from "../lib/db";
import bcrypt from "bcrypt";

export async function RegisterNewUser(request: FastifyRequest<{ Body: NewUser }>, reply: FastifyReply, app: FastifyInstance) {
    try {
        const { name, email, password } = request.body;
    
        if (!name || !email || !password) {
            return reply.status(400).send('Todos os campos são obrigatórios');
        }
    
        const ExistingUser = await prisma.usuario.findUnique({
            where: {
                email: email
            }
        });
    
        if (ExistingUser) {
            return reply.status(400).send('E-mail já cadastrado');
        }
    
        const HashedPassword = await bcrypt.hash(password, 10);
    
        const User = await prisma.usuario.create({
            data: {
                nome: name,
                email: email,
                senha: HashedPassword
            }
        });
    
        const token = app.jwt.sign(
            {
                id: User.id,
                email: User.email,
                name: User.nome,
            },
            {
                expiresIn: "24h"
            }
        );
        
        // Eu passava o User nessa função também !!!
        return reply.status(201).send({ token: token, email: User.email });
    } catch (error) {
        // console.log("Erro: ", error);
        return reply.status(500).send({
            message: "Erro interno no servidor"
        });
    }
}

export async function LoginUser(request: FastifyRequest<{ Body: NewUser }>, reply: FastifyReply, app: FastifyInstance) {
    try {
        const { email, password } = request.body;
    
        if(!email || !password) {
            return reply.status(400).send('Todos os campos são obrigatórios');
        }

        const User = await prisma.usuario.findUnique({
            where: {
                email: email
            }
        });

        if (!User) {
            return reply.status(400).send('E-mail ou senha incorretos');
        }

        const match = await bcrypt.compare(password, User.senha);

        if (!match) {
            return reply.status(400).send('E-mail ou senha incorretos');
        }

        const token = app.jwt.sign(
            {
                id: User.id,
                email: User.email,
                name: User.nome,
            },
            {
                expiresIn: "24h"
            }
        );
    
        return reply.status(200).send({ token: token, email: User.email });
    } catch (error) {
        console.log("Erro: ", error);
        return reply.status(500).send({
            message: "Erro interno no servidor"
        });
    }
}

export async function GetTopTenUsers(reply: FastifyReply) {
    try {
        const Users = await prisma.usuario.findMany({
            select: {
                nome: true,
                pontuacao: true
            },
            orderBy: {
                pontuacao: 'desc'
            },
            take: 10
        });

        return reply.status(200).send(JSON.stringify(Users));
    } catch (error) {
        // console.log("Erro: ", error);
        return reply.status(500).send({
            message: "Erro interno no servidor"
        });
    }
}

function NormalizeAtributes(user: TemporaryUser): TemporaryUser {
    let normalizedUser = user;
    normalizedUser.senha = null;

    return normalizedUser;
}

export async function GetUserByEmail(request: FastifyRequest<{ Params: { email: string } }>, reply: FastifyReply){
    const { email } = request.params;
    const User: TemporaryUser | null = await prisma.usuario.findUnique({
        where: {
            email: email
        }
    });

    if (User) return reply.status(200).send(NormalizeAtributes(User));
    return reply.status(404).send("Usuário não encontrado");
}

export async function UpdateUser(request: FastifyRequest<{ Body: NewUser }>){
    const { id } = request.body;

    const User = await prisma.usuario.update({
        where: {id},
        data: request.body
    });

    return User;
}

export async function GetUserFriendships(request: FastifyRequest< { Params: { email: string } } >, reply: FastifyReply){
    try{
        const { email } =  request.params;
            
        const User = await prisma.usuario.findUnique({
            where: {
                email: email
            }
        });

        // console.log(User);

        if(User){
            if(User.email_amizades.length > 0){
                return reply.status(200).send(User.email_amizades);
            }
            
            if(User.email_amizades.length === 0){
                return reply.status(200).send("Você ainda não tem amigos... não se preocupe, você vai encontrar amigos logo!");
            }
        }
    }
    catch(error){
        console.error(error);
    }

}

export async function RemoveUserFriendship(request: FastifyRequest< { Body: { user_email: string, friend_email: string } } >, reply: FastifyReply){

    try{
        const { user_email, friend_email } = request.body;

        const User = await prisma.usuario.findUnique({
            where: {
                email: user_email
            }
        });

        const Friend = await prisma.usuario.findUnique({
            where: {
                email: friend_email
            }
        });

        if(User && Friend){

            const indexOfFriendEmail = User.email_amizades.findIndex((email: string) => email === Friend.email);
            User.email_amizades.splice(indexOfFriendEmail, 1);

            const indexOfUserEmail = Friend.email_amizades.findIndex((email: string) => email === User.email);
            Friend.email_amizades.splice(indexOfUserEmail, 1);
        
            await prisma.usuario.update({
                where: {
                    id: User.id
                },
                data: {
                    email_amizades: User.email_amizades
                }
            });

            await prisma.usuario.update({
                where: {
                    id: Friend.id
                },
                data: {
                    email_amizades: Friend.email_amizades
                }
            });
        
        
        }
    }
    catch(error){
        console.error(error);
    }

}

export async function FriendlyAddFriend(request: FastifyRequest < { Body: { user_email: string, friend_email: string } } >, reply: FastifyReply){

        const { user_email, friend_email } = request.body;

        const User = await prisma.usuario.findUnique({
            where: {
                email: user_email
            }
        });

        const Friend = await prisma.usuario.findUnique({
            where: {
                email: friend_email
            }
        });

        // console.log(`antes: {\n\tUser:{${JSON.stringify(User)}}\n\tFriend:{${JSON.stringify(Friend)}\n}`);

        if(User && Friend){

            if(!User.email_amizades.includes(friend_email))
                User.email_amizades.push(friend_email);
            if(!Friend.email_amizades.includes(user_email))
                Friend.email_amizades.push(user_email);

            await prisma.usuario.update({
                where: {
                    id: User.id
                },
                data: {
                    email_amizades: User.email_amizades
                }
            });

            await prisma.usuario.update({
                where: {
                    id: Friend.id
                },
                data: {
                    email_amizades: Friend.email_amizades
                }
            });
        }

        // console.log(`antes: {\n\tUser:{${JSON.stringify(User)}}\n\tFriend:{${JSON.stringify(Friend)}\n}`);

}

export async function GetUsersStartingWith(request: FastifyRequest< { Params: { email_or_name: string } } >, reply: FastifyReply){

    try{
        
        const { email_or_name } = request.params;

        const Users = await prisma.usuario.findMany({
            where: {
                OR:[
                    {
                        nome: {
                            startsWith: email_or_name,
                            mode: "insensitive"
                        },
                    },
                    {
                        email: {
                            startsWith: email_or_name,
                            mode: "insensitive"
                        }
                    }
                ]
            }
        });
        
        return reply.status(200).send(Users);
    }
    catch(error){
        console.error(error);
    }

}

export async function DeleteUser(request: FastifyRequest< { Params: { id: string } } >, reply: FastifyReply) {
    try {
        const { id } = request.params;
        const userId = Number(id);

        await prisma.matriculas.deleteMany({
            where: { usuario_id: userId }
        });

        await prisma.respostas.deleteMany({
            where: { usuario_id: userId }
        });

        const deletedUser = await prisma.usuario.delete({
            where: { id: userId }
        });

        return reply.send(deletedUser);
    } catch (error: any) {
        console.error("ERRO COMPLETO:", error);
        return reply.status(500).send(error);
    }
}