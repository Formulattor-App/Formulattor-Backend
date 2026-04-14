import { FastifyInstance } from "fastify";
import { RegisterNewUser, LoginUser, GetTopTenUsers, GetUserByEmail, UpdateUser, GetUserFriendships, GetUsersStartingWith, RemoveUserFriendship, FriendlyAddFriend, DeleteUser } from "../controllers/UserController";
import Authenticated from "../middlewares";

const UserRouter = (app: FastifyInstance) => {

    app.get<{ Params: { email: string }}>("/user/:email", async (request, reply) => {
        await GetUserByEmail(request, reply);
    });

    app.get("/users", { 
        preHandler: [Authenticated] 
    }, async (request, reply) => {
        await GetTopTenUsers(reply);
    });

    app.get<{ Params: { email_or_name: string } }>("/users/:email_or_name", { 
        preHandler: [Authenticated] 
    }, async (request, reply) => {
        await GetUsersStartingWith(request, reply);
    });

    app.get<{ Params: { email: string }}>("/user/friends/:email", { 
        preHandler: [Authenticated] 
    }, async (request, reply) => {
        await GetUserFriendships(request, reply);
    });

    app.post<{ Body: NewUser }>("/sign-up", { 
        schema: {
            body: {
                type: 'object',
                properties: {
                    name: { type: 'string' },
                    email: { type: 'string' },
                    password: { type: 'string' }
                },
                required: ['name', 'email', 'password']
            }
        }
    }, async (request, reply) => {
        await RegisterNewUser(request, reply, app);
    });

    app.post<{ Body: NewUser }>("/auth", {
        schema: {
            body: {
                type: 'object',
                properties: {
                    email: { type: 'string' },
                    password: { type: 'string' }
                },
                required: ['email', 'password']
            }
        }
    }, async (request, reply) => {
        await LoginUser(request, reply, app);
    });

    app.patch<{ Body: NewUser }>("/user/update", {
        preHandler: [Authenticated],
        schema: {
            body: {
                type: "object",
                properties: {
                    nome: {
                        type: "string"
                    },
                    settings: {
                        type: "object",
                        properties: {
                            publicAccount: {
                                type: "boolean",
                            },
                            websiteTheme: {
                                type: "string",
                            }
                        }
                    }
                },
            }
        }, handler: async (request, reply) =>{
            const result = await UpdateUser(request);
            return reply.send(result);
        }
    });

    app.delete<{ Params: { id: string }}>("/user/delete/:id", {
        // preHandler: [Authenticated],
        schema: {
            params: {
                type: 'object',
                properties: {
                    id: { type: 'string' }
                },
                required: ['id']
            }
        },
        handler: async (request, reply) =>{
            console.log("CHEGOU NO DELETE");
            await DeleteUser(request, reply);
        }
    });

    app.post< { Body: { user_email: string, friend_email: string } }>("/friends/remove", { 
        preHandler: [Authenticated] 
    },  async (request, reply) => {
            RemoveUserFriendship(request, reply);
        }
    );

    app.post< { Body: { user_email: string, friend_email: string } } >("/friends/add_friendly",{
            preHandler: [Authenticated],
        },  async (request, reply) => {
            FriendlyAddFriend(request, reply);
        }
    );

}

export default UserRouter;