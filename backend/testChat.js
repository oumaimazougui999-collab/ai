import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Document from './models/Document.js';
import User from './models/User.js';
import { chat } from './controllers/aiController.js';

dotenv.config();

const testChat = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        const user = await User.findOne({});
        if (!user) {
            console.log('No user found');
            process.exit(0);
        }

        const document = await Document.findOne({ userId: user._id, status: 'ready' });
        if (!document) {
            console.log('No ready document found for user');
            process.exit(0);
        }

        const req = {
            user: { _id: user._id },
            body: {
                documentId: document._id.toString(),
                question: 'What is this document about?'
            }
        };

        const res = {
            status: (code) => ({
                json: (data) => console.log(`Response ${code}:`, data)
            })
        };

        const next = (err) => {
            console.error('Error passed to next():', err);
        };

        console.log('Testing chat function...');
        await chat(req, res, next);
        console.log('Test complete');
        
    } catch (err) {
        console.error('Fatal test error:', err);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
};

testChat();
