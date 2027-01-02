import 'dotenv/config';
import http from 'http'
import app from './src/app.js';
import connectDb from './src/config/connectDb.js';
import testAi from './src/services/ai.service.js';
import { initSocket } from './src/sockets/server.socket.js';


const PORT = Number(process.env.PORT) || 3000;

const httpServer = http.createServer(app)

initSocket(httpServer)

// testAi().catch((error) => {
//     console.error('AI request failed:', error?.message || error);
// });

async function startServer() {
    await connectDb();
    httpServer.listen(PORT, () => {
        console.log(`Server is running on port`, PORT);
    });
}

startServer();
