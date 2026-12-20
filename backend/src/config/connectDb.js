import mongoose from 'mongoose';

async function connectDb() {
    const mongoUrl = process.env.MONGO_URL;

    if (!mongoUrl) {
        console.warn('Warning: MONGO_URL is not set in .env. Skipping database connection.');
        return;
    }

    try {
        await mongoose.connect(mongoUrl);
        console.log('Database connected successfully 🚀');
    } catch (error) {
        console.error('Database connection failed:', error.message);
        process.exit(1);
    }
}

export default connectDb;
