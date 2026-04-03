import fastify from "fastify";
import fastifyCors from "@fastify/cors";
import UserRouter from "./routers/UserRouter";
import WebSocket from "./websocket";
import fastifyCookie from "@fastify/cookie";
import fastifyJwt from "@fastify/jwt";
import CourseRouter from "./routers/CourseRouter";
import QuestionRouter from "./routers/QuestionRouter";
import dotenv from "dotenv";
import ClassRouter from "./routers/ClassRouter";
import FriendRequestRouter from "./routers/FriendRequestRouter";

dotenv.config()

const app = fastify();
const HOST = "localhost";
const PORT = 5000;

async function init() {
    try {
        app.register(fastifyCors, {
            origin: "http://localhost:3000",
            methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
            credentials: true
        });
    
        app.register(fastifyCookie, {
            secret: process.env.SECRET_COOKIE_JWT,
            parseOptions: {
                secure: false,
                httpOnly: true,
                sameSite: "none",
            }
        });
    
        app.register(fastifyJwt, {
            secret: process.env.SECRET_COOKIE_JWT || "QualquerCoisaAleatóriaSóPraEssaPorcariaPararDeEncherOSaco#EuOdeioVocê"
        });
        
        app.register(UserRouter);
        app.register(CourseRouter);
        app.register(QuestionRouter);
        app.register(ClassRouter);
        app.register(FriendRequestRouter);
        
        app.listen({ port: PORT, host: HOST }, (err) => {
            if (err) throw console.error("Deu ruim: ", err);
            WebSocket(app.server);
            console.log(`http://${HOST}:${PORT}/`);
        })
    } catch (error) {
        console.error("Deu ruim no catch: ", error);
    }
}

init();