import express from 'express';
import cookieParser from 'cookie-parser';
import authRouter from './routes/auth.route.js';
import errorMiddleware from './middleware/error.middleware.js';

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


app.use('/api/auth', authRouter);



// Health check route
app.get('/', (req, res) => {
    res.status(200).json({ message: 'Server is running' });
});




app.use(errorMiddleware)


export default app;
