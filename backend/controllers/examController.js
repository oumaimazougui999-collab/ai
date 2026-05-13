import Exam from '../models/Exam.js';

export const addExam = async (req, res) => {
    try {
        const { subject, date, time } = req.body;
        
        if (!subject || !date) {
            return res.status(400).json({ message: 'Subject and date are required' });
        }

        const newExam = await Exam.create({
            userId: req.user._id,
            subject,
            date,
            time: time || '',
        });

        res.status(201).json(newExam);
    } catch (error) {
        console.error('Add exam error:', error);
        res.status(500).json({ message: 'Server error adding exam' });
    }
};

export const getExams = async (req, res) => {
    try {
        const exams = await Exam.find({ userId: req.user._id }).sort({ date: 1, time: 1 });
        
        // Return matching frontend structure: { id, subject, date, time }
        const formattedExams = exams.map(exam => ({
            id: exam._id,
            subject: exam.subject,
            date: exam.date,
            time: exam.time,
        }));

        res.status(200).json(formattedExams);
    } catch (error) {
        console.error('Get exams error:', error);
        res.status(500).json({ message: 'Server error retrieving exams' });
    }
};

export const deleteExam = async (req, res) => {
    try {
        const { id } = req.params;
        const exam = await Exam.findOneAndDelete({ _id: id, userId: req.user._id });

        if (!exam) {
            return res.status(404).json({ message: 'Exam not found' });
        }

        res.status(200).json({ message: 'Exam deleted successfully' });
    } catch (error) {
        console.error('Delete exam error:', error);
        res.status(500).json({ message: 'Server error deleting exam' });
    }
};
