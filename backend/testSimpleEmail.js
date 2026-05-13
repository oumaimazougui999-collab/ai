import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import transporter from './config/nodemailer.js';

dotenv.config();

async function runTest() {
    console.log("SMTP_USER:", process.env.SMTP_USER);
    console.log("Attempting to send a plain test email to oumaimazougui999@gmail.com...");
    
    try {
        const info = await transporter.sendMail({
            from: process.env.SMTP_USER || '"Test" <test@example.com>',
            to: 'oumaimazougui999@gmail.com',
            subject: 'Test Email from NodeMailer',
            text: 'This is a simple test email to see if Brevo is working.',
        });
        console.log("SUCCESS! Info:", info);
    } catch (err) {
        console.error("FAILED! Error:", err);
    }
}

runTest();
