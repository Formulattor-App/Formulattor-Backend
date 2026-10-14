import { FastifyInstance } from "fastify";
import Authenticated from "../middlewares";
import { AcceptFriendRequest, DeleteFriendRequest, GetAllRequestsReceivedByUser, GetAllRequestsSentByUser, SendNewRequest } from "../controllers/FriendRequestController";

const FriendRequestRouter = async (app: FastifyInstance) => {

    app.post<{ Body: FriendRequest }>("/friends/send_request",
    { preHandler: [ Authenticated ] },
        async  (request, reply) => {
        await SendNewRequest(request, reply);
    });

    app.post<{ Params: { id: number } }>("/friends/accept/:id",
    { preHandler: [ Authenticated ] },
        async  (request, reply) => {
        await AcceptFriendRequest(request, reply);
    });

    app.get<{ Params: { email: string }}>("/friends/received_requests/:email",
    { preHandler: [ Authenticated ] },
        async (request, reply) => {
        await GetAllRequestsReceivedByUser(request, reply);
    });

    app.get<{ Params: { email: string }}>("/friends/sent_requests/:email",
    { preHandler: [ Authenticated ] },
        async  (request, reply) => {
        
        await GetAllRequestsSentByUser(request, reply);
    });

    app.delete<{Params: { id: number}}>("/friends/requests/delete/:id",
        { preHandler: [ Authenticated ] },
        async (request, reply) => {
            await DeleteFriendRequest(request, reply);
    });

}

export default FriendRequestRouter;