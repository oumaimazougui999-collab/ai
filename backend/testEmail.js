import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Exam from './models/Exam.js';
import User from './models/User.js';
import transporter from './config/nodemailer.js';
import { getExamReminderEmailTemplate } from './utils/emailTemplates.js';

dotenv.config();

async function runTest() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to database.');

        const allExams = await Exam.find().populate('userId');
        console.log(`Total exams in DB: ${allExams.length}`);
        if (allExams.length > 0) {
            console.log('Exams found:', allExams.map(e => ({ id: e._id, subject: e.subject, date: e.date, isReminderSent: e.isReminderSent, userEmail: e.userId?.email })));
        }

        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const year = tomorrow.getFullYear();
        const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const day = String(tomorrow.getDate()).padStart(2, '0');
        const tomorrowStr = `${year}-${month}-${day}`;

        console.log(`Cron job looking for date exactly matching: "${tomorrowStr}"`);

        const examsToRemind = await Exam.find({
            date: tomorrowStr,
            isReminderSent: false
        }).populate('userId');

        console.log(`Exams matching tomorrow's date & not sent: ${examsToRemind.length}`);

        for (const exam of examsToRemind) {
            if (!exam.userId || !exam.userId.email) continue;

            const { email, username } = exam.userId;
            console.log(`Preparing to send email to ${email}`);
            
            const template = getExamReminderEmailTemplate(
                username,
                exam.subject,
                exam.date,
                exam.time
            );

            const mailOptions = {
                from: `"AI Assistant" <${process.env.SMTP_USER}>`,
                to: email,
                subject: template.subject,
                text: template.text,
                html: template.html,
            };

            try {
                await transporter.sendMail(mailOptions);
                console.log(`SUCCESS: Sent reminder email to ${email} for exam: ${exam.subject}`);
                
                // Keep it false for now so we can test again
                // exam.isReminderSent = true;
                // await exam.save();
            } catch (emailErr) {
                console.error(`FAILED to send email to ${email}:`, emailErr.message);
            }
        }
    } catch (err) {
        console.error('Error in test script:', err);
    } finally {
        process.exit(0);
    }
}

runTest();
