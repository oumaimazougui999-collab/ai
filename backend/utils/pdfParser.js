import fs from 'fs/promises';
import { PDFParse } from 'pdf-parse';

export const extractTextFromPDF = async (filePath) => {
    let parser;
    try {
        const dataBuffer = await fs.readFile(filePath);
        parser = new PDFParse({ data: dataBuffer });
        
        const infoResult = await parser.getInfo();
        const textResult = await parser.getText();

        return {
            text: textResult.text,
            numPages: infoResult.total,
            info: infoResult.info,
        };
    } catch (error) {
        console.error('PDF parsing error:', error);
        throw new Error('Failed to extract text from PDF');
    } finally {
        if (parser) {
            await parser.destroy();
        }
    }
};
