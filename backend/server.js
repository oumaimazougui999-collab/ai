import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import cookieParser from 'cookie-parser';
import errorHandler from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import documentRoutes from './routes/documentRoutes.js';
import flashcardRoutes from './routes/flashcardRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import quizRoutes from './routes/quizRoutes.js';
import progressRoutes from './routes/progressRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import ensureDefaultAdmin from './utils/ensureDefaultAdmin.js';
import userRouter from './routes/userRoutes.js';
import examRoutes from './routes/examRoutes.js';
import noteRoutes from './routes/noteRoutes.js';
import communityRoutes from './routes/communityRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import startExamReminderCron from './utils/examReminderCron.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 8000;

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174'
];
app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }));
app.use(express.json());
app.use(cookieParser())
app.use(express.urlencoded({extended:true}));
app.use('/uploads',express.static(path.join(__dirname,'uploads')));
app.use('/uploads/community',express.static(path.join(__dirname,'uploads/community')));
app.use('/api/auth',authRoutes);
app.use('/api/user',userRouter);
app.use('/api/documents',documentRoutes);
app.use('/api/flashcards',flashcardRoutes);
app.use('/api/ai',aiRoutes);
app.use('/api/quizzes',quizRoutes);
app.use('/api/progress',progressRoutes);
app.use('/api/admin',adminRoutes);
app.use('/api/exams',examRoutes);
app.use('/api/notes',noteRoutes);
app.use('/api/community',communityRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/messages', messageRoutes);

app.use(errorHandler);
app.use((req,res) => {
    res.status(404).json({
        success: false,
        error: "Route not found",
        statusCode: 404,
    });
});
const startServer = async () => {
    await connectDB();
    await ensureDefaultAdmin();

    // Start background jobs
    startExamReminderCron();

    app.listen(PORT,() => 
        {console.log(`Server running on port ${PORT}`);});
};

startServer();
process.on('unhandledRejection',(err) => {
    console.error(`Error: ${err.message}`);
    process.exit(1);
});
