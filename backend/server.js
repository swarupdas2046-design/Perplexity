import 'dotenv/config';

import app from './src/app.js';
import connectDb from './src/config/connectDb.js';
import testAi from './src/services/ai.service.js';


const PORT = Number(process.env.PORT) || 3000;

// testAi().catch((error) => {
//     console.error('AI request failed:', error?.message || error);
// });

async function startServer() {
    await connectDb();
    app.listen(PORT, () => {
        console.log(`Server is running on port`, PORT);
    });
}

startServer();
