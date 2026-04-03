import { WebSocketServer } from 'ws';
import type { Server } from 'http';

const WebSocket = async (server: Server) => {
    const wss = new WebSocketServer({ server });

    wss.on('connection', (stream) => {
        // TTTTTTTTTTTTTTTTTTTTTTTTTTTTT    OOOOOOOOOOOOOOOOOOOO                DDDDDDDDD               OOOOOOOOOOOOOOOOOOOO
        //               T                  O                  O                D       DDDDDD          O                  O
        //               T                  O                  O                D            DDDDD      O                  O
        //               T                  O                  O                D                 D     O                  O
        //               T                  O                  O                D                 D     O                  O
        //               T                  O                  O                D                 D     O                  O
        //               T                  O                  O                D                 D     O                  O
        //               T                  O                  O                D                 D     O                  O
        //               T                  O                  O                D                 D     O                  O
        //               T                  O                  O                D                 D     O                  O
        //               T                  O                  O                D            DDDDD      O                  O
        //               T                  O                  O                D       DDDDDD          O                  O
        //               T                  OOOOOOOOOOOOOOOOOOOO                DDDDDDDDD               OOOOOOOOOOOOOOOOOOOO 
    });

    return wss;
}

export default WebSocket;