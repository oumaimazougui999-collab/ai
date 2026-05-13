import cron from 'node-cron';
import Exam from '../models/Exam.js';
import User from '../models/User.js';
import transporter from '../config/nodemailer.js';
import { getExamReminderEmailTemplate } from './emailTemplates.js';

const startExamReminderCron = () => {
    // Run every day at 12:00 PM (Noon)
    cron.schedule('0 12 * * *', async () => {
        try {
            // Get tomorrow's date string in YYYY-MM-DD format
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            
            const year = tomorrow.getFullYear();
            const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
            const day = String(tomorrow.getDate()).padStart(2, '0');
            const tomorrowStr = `${year}-${month}-${day}`;

            // Find all exams scheduled for tomorrow where a reminder hasn't been sent
            const examsToRemind = await Exam.find({
                date: tomorrowStr,
                isReminderSent: false
            }).populate('userId', 'email username');

            for (const exam of examsToRemind) {
                if (!exam.userId || !exam.userId.email) continue;

                const { email, username } = exam.userId;
                
                const template = getExamReminderEmailTemplate(
                    username,
                    exam.subject,
                    exam.date,
                    exam.time
                );

                const mailOptions = {
                    from: `"AI Assistant" <${process.env.SENDER_EMAIL}>`,
                    to: email,
                    subject: template.subject,
                    text: template.text,
                    html: template.html,
                };

                try {
                    await transporter.sendMail(mailOptions);
                    
                    // Mark reminder as sent
                    exam.isReminderSent = true;
                    await exam.save();
                    
                    console.log(`Sent reminder email to ${email} for exam: ${exam.subject}`);
                } catch (emailErr) {
                    console.error(`Failed to send email to ${email}:`, emailErr);
                }
            }
        } catch (error) {
            console.error('Error in exam reminder cron job:', error);
        }
    });
    
    console.log('Exam reminder cron job scheduled.');
};

export default startExamReminderCron;
