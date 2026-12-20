import 'dotenv/config';

import app from './src/app.js';
import connectDb from './src/config/connectDb.js';


const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
    await connectDb();
    app.listen(PORT, () => {
        console.log(`Server is running on port`, PORT);
    });
}

startServer();
