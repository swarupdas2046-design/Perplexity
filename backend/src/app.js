import express from 'express';
import cookieParser from 'cookie-parser';
import authRouter from './routes/auth.route.js';
import errorMiddleware from './middleware/error.middleware.js';
import cors from 'cors'
import morgan from 'morgan'
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(morgan("dev"))

app.use(cors({
    origin: 'http://localhost:5173', // Replace 
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
}))


app.use('/api/auth', authRouter);



// Health check route
app.get('/', (req, res) => {
    res.status(200).json({ message: 'Server is running' });
});




app.use(errorMiddleware)


export default app;
