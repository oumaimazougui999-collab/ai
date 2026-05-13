import dotenv from 'dotenv';
import { GoogleGenAI, createPartFromUri, FileState } from "@google/genai";

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || 'placeholder' });

if (!process.env.GEMINI_API_KEY) {
    console.warn('WARNING: GEMINI_API_KEY is not set. AI features will not work.');
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isTransientGeminiError = (error) => {
    const status = error?.status || error?.response?.status;
    return status === 500 || status === 502 || status === 503 || status === 504;
};

const generateContentWithRetry = async (contents, options = {}) => {
    const {
        model = "gemini-2.5-flash-lite",
        maxAttempts = 3,
        baseDelayMs = 1200,
    } = options;

    let lastError;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
            return await ai.models.generateContent({
                model,
                contents,
            });
        } catch (error) {
            lastError = error;

            if (!isTransientGeminiError(error) || attempt === maxAttempts) {
                throw error;
            }

            await sleep(baseDelayMs * attempt);
        }
    }

    throw lastError;
};

const waitForUploadedFile = async (fileName, maxAttempts = 15, delayMs = 2000) => {
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        const file = await ai.files.get({ name: fileName });

        if (file.state === FileState.ACTIVE || file.state === 'ACTIVE') {
            return file;
        }

        if (file.state === FileState.FAILED || file.state === 'FAILED') {
            throw new Error(file.error?.message || 'Gemini failed to process the uploaded file');
        }

        await sleep(delayMs);
    }

    throw new Error('Timed out while waiting for Gemini to process the uploaded file');
};

export const extractTextFromUploadedFile = async (filePath, mimeType, originalName = 'document') => {
    let uploadedFile;

    try {
        uploadedFile = await ai.files.upload({
            file: filePath,
            config: {
                mimeType,
                displayName: originalName,
            },
        });

        const readyFile = uploadedFile.name
            ? await waitForUploadedFile(uploadedFile.name)
            : uploadedFile;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-lite",
            contents: [
                `Extract all readable text from this file.
                Return only the extracted text in natural reading order.
                Preserve headings and line breaks when they help readability.
                If the file contains almost no readable text, return an empty response.`,
                createPartFromUri(readyFile.uri, readyFile.mimeType || mimeType),
            ],
        });

        return {
            text: response.text?.trim() || '',
            numPages: 1,
        };
    } catch (error) {
        console.error('Gemini file extraction error:', error);
        throw new Error('Failed to extract text from the uploaded document');
    } finally {
        if (uploadedFile?.name) {
            await ai.files.delete({ name: uploadedFile.name }).catch(() => {});
        }
    }
};

const normalizeSuggestedQuestion = (value) => {
    if (!value) {
        return '';
    }

    const cleaned = value
        .replace(/^Q:\s*/i, '')
        .replace(/^[-*]\s*/, '')
        .replace(/^\d+[\).\s-]*/, '')
        .trim();

    if (!cleaned) {
        return '';
    }

    return /[?.!]$/.test(cleaned) ? cleaned : `${cleaned}?`;
};

const normalizeQuizCorrectAnswer = (rawCorrectAnswer = '', options = []) => {
    const value = rawCorrectAnswer.trim();

    if (!value) {
        return '';
    }

    const directMatch = options.find((option) => option.trim() === value);
    if (directMatch) {
        return directMatch;
    }

    const optionRefMatch = value.match(/^O?([1-4])$/i);
    if (optionRefMatch) {
        const optionIndex = Number(optionRefMatch[1]) - 1;
        return options[optionIndex] || value;
    }

    const prefixedOptionMatch = options.find((option, index) => {
        const normalizedOptionLabel = `O${index + 1}: ${option}`.trim();
        return normalizedOptionLabel === value;
    });

    return prefixedOptionMatch || value;
};

const normalizeStructuredLine = (line = '') => line
    .trim()
    .replace(/^\*+\s*/, '')
    .replace(/\*+\s*$/, '')
    .replace(/^[-•]\s*/, '')
    .replace(/^(\d+[\).\s-]+)/, '')
    .replace(/\*\*/g, '')
    .trim();

const extractLabeledValue = (line, labels) => {
    const normalizedLine = normalizeStructuredLine(line);

    for (const label of labels) {
        const pattern = new RegExp(`^${label}\\s*[:.)-]\\s*(.+)$`, 'i');
        const match = normalizedLine.match(pattern);
        if (match) {
            return match[1].trim();
        }
    }

    return '';
};

const buildVariationInstruction = (seedValue, existingItems = [], formatter = (item) => item) => {
    const normalizedSeed = String(seedValue || Date.now());
    const formattedExistingItems = existingItems
        .map(formatter)
        .filter(Boolean)
        .slice(0, 12);

    const existingBlock = formattedExistingItems.length
        ? `Avoid repeating or closely rewording these previous items:
${formattedExistingItems.map((item, index) => `${index + 1}. ${item}`).join('\n')}`
        : 'There are no previous items to avoid, so vary the angle, examples, and wording naturally.';

    return `VARIATION REQUIREMENTS:
- Treat this run as a fresh variation batch with seed: ${normalizedSeed}
- Cover different subtopics, examples, question styles, or phrasings than earlier generations
- Do not reuse nearly identical wording, answer structure, or distractors from prior items
- Prefer fresh perspectives over paraphrasing
${existingBlock}`;
};

/**
 * Generate flashcards from text
 * @param {string} text - Document text
 * @param {number} count - Number of flashcards to generate
 * @returns {Promise<Array<{topic: string, question: string, answer: string}>>}
 */
export const generateFlashcards = async (text, count = 10, options = {}) => {
    const { existingCards = [], variationSeed } = options;

    const variationInstruction = buildVariationInstruction(
        variationSeed,
        existingCards,
        (card) => `Topic: ${card.topic || 'General'} | Q: ${card.question || ''} | A: ${card.answer || ''}`
    );

    const prompt = `Generate exactly ${count} educational flashcards from the following text.
${variationInstruction}
Make this batch feel different from earlier ones by mixing direct recall, definition, comparison, cause-and-effect, and example-based questions.
Each flashcard must belong to exactly one clear topic name.
Use short, stable topic labels such as "Photosynthesis", "React State", or "Cell Division".
Use the same topic wording consistently when multiple cards belong to the same concept.
Keep the set natural and useful for studying, with concise answers and no duplicate ideas.
Format each flashcard as:
T: [Single clear topic name]
Q: [Clear, specific question]
A: [Concise, accurate answer]

Separate each flashcard with "---"

Text:
${text.substring(0, 15000)}`;

    try {
    
    const response = await generateContentWithRetry(prompt);

const generatedText = response.text;

// Parse the response
const flashcards = [];
const cards = generatedText.split('---').filter(c => c.trim());

for (const card of cards) {
    const lines = card.trim().split('\n');
    let topic = '', question = '', answer = '';

    for (const line of lines) {
        if (line.startsWith('T:')) {
            topic = line.substring(2).trim();
        } else if (line.startsWith('Q:')) {
            question = line.substring(2).trim();
        } else if (line.startsWith('A:')) {
            answer = line.substring(2).trim();
        }
    }

 if (question && answer) {
    flashcards.push({ topic: topic || 'General Topic', question, answer });
    }
}

return flashcards.slice(0, count);
} catch (error) {
    console.error('Gemini API error:', error);
    throw new Error('Failed to generate flashcards');
}
};

/**
 * Generate quiz questions
 * @param {string} text - Document text
 * @param {number} numQuestions - Number of questions
 * @returns {Promise<Array<{topic: string, question: string, options: Array, correctAnswer: string, explanation: string}>>}
 */
export const generateQuiz = async (text, numQuestions = 5, options = {}) => {
    const { existingQuestions = [], variationSeed } = options;

    const variationInstruction = buildVariationInstruction(
        variationSeed,
        existingQuestions,
        (question) => `Topic: ${question.topic || 'General'} | Q: ${question.question || ''} | Correct: ${question.correctAnswer || ''}`
    );

    const prompt = `Generate exactly ${numQuestions} multiple choice questions from the following text.
${variationInstruction}
Make this quiz clearly different from earlier ones by using a fresh mix of factual, conceptual, application, comparison, and example-driven questions.
Each question must belong to exactly one clear topic name.
Use short, stable topic labels and keep them consistent across related questions.
Keep distractors believable, but avoid repeating old option wording or reusing the same question pattern.
Format each question as:
T: [Single clear topic name]
Q: [Question]
O1: [Option 1]
O2: [Option 2]
O3: [Option 3]
O4: [Option 4]
C: [Correct option - exactly as written above]
E: [Brief explanation]

Separate questions with "---"

Text:
${text.substring(0, 15000)}`;

try {
    const response = await generateContentWithRetry(prompt);

    const generatedText = response.text;

    const questions = [];
    const questionBlocks = generatedText.split('---').filter(q => q.trim());

    for (const block of questionBlocks) {
        const lines = block.trim().split('\n');
        let topic = '', question = '', options = [], correctAnswer = '', explanation = '';
        for (const line of lines) {
            const topicValue = extractLabeledValue(line, ['T', 'TOPIC']);
            if (topicValue) {
                topic = topicValue;
                continue;
            }

            const questionValue = extractLabeledValue(line, ['Q', 'QUESTION']);
            if (questionValue) {
                question = questionValue;
                continue;
            }

            const optionValue = extractLabeledValue(line, ['O1', 'OPTION 1', 'A']);
            if (optionValue && options.length === 0) {
                options.push(optionValue);
                continue;
            }

            const option2Value = extractLabeledValue(line, ['O2', 'OPTION 2', 'B']);
            if (option2Value && options.length <= 1) {
                options[1] = option2Value;
                continue;
            }

            const option3Value = extractLabeledValue(line, ['O3', 'OPTION 3', 'C3']);
            if (option3Value && options.length <= 2) {
                options[2] = option3Value;
                continue;
            }

            const option4Value = extractLabeledValue(line, ['O4', 'OPTION 4', 'D']);
            if (option4Value && options.length <= 3) {
                options[3] = option4Value;
                continue;
            }

            const genericOptionMatch = normalizeStructuredLine(line).match(/^(?:O|OPTION)?\s*([1-4])\s*[:.)-]\s*(.+)$/i);
            if (genericOptionMatch) {
                options[Number(genericOptionMatch[1]) - 1] = genericOptionMatch[2].trim();
                continue;
            }

            const answerValue = extractLabeledValue(line, ['C', 'CORRECT ANSWER', 'ANSWER']);
            if (answerValue) {
                correctAnswer = answerValue;
                continue;
            }

            const explanationValue = extractLabeledValue(line, ['E', 'EXPLANATION']);
            if (explanationValue) {
                explanation = explanationValue;
                continue;
            }

        }

 const normalizedOptions = options.filter(Boolean);
 const normalizedCorrectAnswer = normalizeQuizCorrectAnswer(correctAnswer, normalizedOptions);

 if (question && normalizedOptions.length === 4 && normalizedCorrectAnswer) {
    questions.push({
        topic: topic || 'General Topic',
        question,
        options: normalizedOptions,
        correctAnswer: normalizedCorrectAnswer,
        explanation
    });
}
    }
     if (questions.length === 0) {
        throw new Error('Quiz generator returned no valid questions');
     }

     return questions.slice(0, numQuestions);
} catch (error) {
    console.error('Gemini API error:', error);

    if (error.message === 'Quiz generator returned no valid questions') {
        throw error;
    }

    if (error?.status === 429) {
        throw new Error('Quiz generation quota exceeded. Please wait a bit and try again later.');
    }

    if (error?.status === 401 || error?.status === 403) {
        throw new Error('Quiz generation is not authorized. Please check the Gemini API key and project settings.');
    }

    if (isTransientGeminiError(error)) {
        throw new Error('Quiz generation is temporarily unavailable. Please try again in a moment.');
    }

    throw new Error('Failed to generate quiz');
}
};

const buildBalancedSummaryContext = (text = '', chunks = [], maxChars = 28000) => {
    const normalizedChunks = Array.isArray(chunks)
        ? chunks
            .map((chunk) => chunk?.content?.trim())
            .filter(Boolean)
        : [];

    if (normalizedChunks.length > 0) {
        const maxChunks = Math.min(normalizedChunks.length, 12);
        const selectedIndices = new Set();

        for (let i = 0; i < maxChunks; i += 1) {
            const ratio = maxChunks === 1 ? 0 : i / (maxChunks - 1);
            const index = Math.min(
                normalizedChunks.length - 1,
                Math.round(ratio * (normalizedChunks.length - 1))
            );
            selectedIndices.add(index);
        }

        const orderedIndices = [...selectedIndices].sort((a, b) => a - b);
        const selectedChunks = orderedIndices.map((index) => normalizedChunks[index]);
        const sections = [];
        let currentLength = 0;

        for (let i = 0; i < selectedChunks.length; i += 1) {
            const labeledChunk = `[Section ${i + 1} of ${selectedChunks.length}]\n${selectedChunks[i]}`;
            const additionLength = labeledChunk.length + 2;

            if (sections.length > 0 && currentLength + additionLength > maxChars) {
                break;
            }

            sections.push(labeledChunk);
            currentLength += additionLength;
        }

        if (sections.length > 0) {
            return sections.join('\n\n');
        }
    }

    const cleanedText = text.trim();

    if (!cleanedText) {
        return '';
    }

    if (cleanedText.length <= maxChars) {
        return cleanedText;
    }

    const sliceSize = Math.floor(maxChars / 3);
    const middleStart = Math.max(0, Math.floor((cleanedText.length - sliceSize) / 2));
    const endStart = Math.max(0, cleanedText.length - sliceSize);

    return [
        `[Beginning]\n${cleanedText.slice(0, sliceSize)}`,
        `[Middle]\n${cleanedText.slice(middleStart, middleStart + sliceSize)}`,
        `[End]\n${cleanedText.slice(endStart)}`,
    ].join('\n\n');
};

/**
 * Generate document summary
 * @param {Object} input
 * @param {string} input.title - Document title
 * @param {string} input.text - Document text
 * @param {Array<Object>} input.chunks - Document chunks
 * @returns {Promise<string>}
 */
export const generateSummary = async ({ title = 'Untitled document', text = '', chunks = [], level = 'easy' } = {}) => {
    const summaryContext = buildBalancedSummaryContext(text, chunks);
    const levelInstruction = level === 'hard'
        ? 'Use a more advanced explanation style, highlight nuance, and include deeper takeaways.'
        : level === 'medium'
            ? 'Use an intermediate explanation style with a balance of clarity and depth.'
            : 'Use very simple language and explain things gently for a beginner.';
    const prompt = `Provide a concise, warm, and easy-to-follow summary of this study document for the ${level} level.
Document title: ${title}

Important instructions:
- Base the summary on the full document coverage provided below, not just the opening section
- Give balanced attention to the beginning, middle, and end when relevant
- Highlight the key concepts, main ideas, and important points
- Keep the summary clear, structured, and supportive in tone, as if helping a learner feel calm and confident
- Use simple, natural wording
- Avoid sounding robotic, overly formal, or too technical unless the source requires it
- If the document is organized by chapters or sections, reflect the real topics that appear across those sections
- ${levelInstruction}

Document coverage:
${summaryContext}`;

    try {
        const response = await generateContentWithRetry(prompt);
        const generatedText = response.text;
        return generatedText;
    } catch (error) {
        console.error('Gemini API error:', error);

        if (error?.status === 429) {
            throw new Error('Summary generation quota exceeded. Please wait a bit and try again later.');
        }

        if (error?.status === 401 || error?.status === 403) {
            throw new Error('Summary generation is not authorized. Please check the Gemini API key and project settings.');
        }

        if (isTransientGeminiError(error)) {
            throw new Error('Summary generation is temporarily unavailable. Please try again in a moment.');
        }

        throw new Error('Failed to generate summary');
    }
};

/**
 * Generate a short, warm audio script from a summary
 * @param {string} summaryText - Existing summary text
 * @returns {Promise<string>}
 */
export const generateAudioSummaryScript = async (summaryText) => {
    const prompt = `Rewrite the following study summary as a warm, friendly, reassuring voice script for a learner.
The script must:
- start exactly with: "Hey! Here is what you need to remember from this document..."
- sound natural, kind, and pleasant when read aloud
- be about 1 minute long, roughly 130 to 170 words
- keep the main ideas accurate
- use short, clear sentences with smooth transitions
- feel like a supportive tutor speaking gently to a student
- avoid markdown, bullet points, headings, and quotation marks unless necessary
- end with one short encouraging closing sentence

Summary:
${summaryText.substring(0, 12000)}`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-lite",
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error('Gemini API error:', error);
        throw new Error('Failed to generate audio summary script');
    }
};

/**
 * Generate short suggested questions for document chat
 * @param {string} title - Document title
 * @param {string} text - Document text
 * @param {number} count - Number of suggested questions
 * @returns {Promise<string[]>}
 */
export const generateSuggestedQuestions = async (title, text, count = 4, level = 'easy') => {
    const levelInstruction = level === 'hard'
        ? 'The questions should push deeper reasoning and synthesis.'
        : level === 'medium'
            ? 'The questions should require some understanding beyond the basics.'
            : 'The questions should be simple and beginner friendly.';
    const prompt = `You are helping a student start a chat about a study document titled "${title}" at the ${level} level.
Generate exactly ${count} short, useful questions that can be answered from the document.
Requirements:
- each question should focus on a different important idea
- keep each question concise enough to fit on a button
- write plain natural student questions
- do not include answers
- do not include any intro or explanation
- ${levelInstruction}

Format exactly like this:
Q: [question 1]
Q: [question 2]
Q: [question 3]
Q: [question 4]

Document text:
${text.substring(0, 15000)}`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-lite",
            contents: prompt,
        });

        const questions = response.text
            .split('\n')
            .map((line) => line.trim())
            .filter((line) => line && (
                /^Q:\s*/i.test(line)
                || /^[-*]\s*/.test(line)
                || /^\d+[\).\s-]*/.test(line)
                || /[?]$/.test(line)
            ))
            .map((line) => normalizeSuggestedQuestion(line))
            .filter(Boolean);

        return [...new Set(questions)].slice(0, count);
    } catch (error) {
        console.error('Gemini API error:', error);
        throw new Error('Failed to generate suggested questions');
    }
};

/**
 * Chat with document context
 * @param {string} question - User question
 * @param {Array<Object>} chunks - Relevant document chunks
 * @returns {Promise<string>}
 */
export const chatWithContext = async (question, chunks, level = 'easy') => {
    const context = chunks.map((c, i) => `[Chunk ${i + 1}]\n${c.content}`).join('\n\n');
    const levelInstruction = level === 'hard'
        ? 'Answer at an advanced level with nuance, deeper analysis, and stronger terminology.'
        : level === 'medium'
            ? 'Answer at an intermediate level with clear reasoning and moderate detail.'
            : 'Answer at a beginner-friendly level using very clear and simple language.';

    

 const prompt = `Based on the following context from a document, analyse the context and answer the user's question for the ${level} level learner.
If the answer is not in the context, say so.
${levelInstruction}

Context:
${context}

Question: ${question}

Answer: `;
try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-lite",
            contents: prompt,
        });

        const generatedText = response.text;
        return generatedText;
    } catch (error) {
        console.error('Gemini API error details:', error.message, error.status);
        throw new Error('Failed to process chat request');
    }
};

/**
 * Explain a specific concept
 * @param {string} concept - Concept to explain
 * @param {string} context - Relevant context
 * @returns {Promise<string>}
 */
export const explainConcept = async (concept, context, level = 'easy') => {
    const levelInstruction = level === 'hard'
        ? 'Use advanced terminology and deeper nuance.'
        : level === 'medium'
            ? 'Use an intermediate explanation style.'
            : 'Use very simple beginner-friendly language.';
    const prompt = `Explain the concept of "${concept}" based on the following context for a ${level} level learner.
Provide a clear, educational explanation that's easy to understand.
Include examples if relevant.
${levelInstruction}

Context:
${context.substring(0, 10000)}`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-lite",
        contents: prompt,
    });

    const generatedText = response.text;
    return generatedText;
} catch (error) {
    console.error('Gemini API error:', error);
    throw new Error('Failed to explain concept');
}
};

/**
 * Generate study notes from text
 * @param {string} prompt - The full prompt for note generation
 * @returns {Promise<Array<{title: string, content: string}>>}
 */
export const generateNotes = async (prompt) => {
    try {
        const response = await generateContentWithRetry(prompt);
        const generatedText = response.text;

        const notes = [];
        const blocks = generatedText.split('---').filter(b => b.trim());

        for (const block of blocks) {
            const titleMatch = block.match(/TITLE:\s*(.+?)(?:\n|$)/i);
            const contentMatch = block.match(/CONTENT:\s*([\s\S]+)/i);

            if (titleMatch && contentMatch) {
                notes.push({
                    title: titleMatch[1].trim(),
                    content: contentMatch[1].trim(),
                });
            }
        }

        return notes;
    } catch (error) {
        console.error('Gemini API error:', error);
        throw new Error('Failed to generate notes');
    }
};

/**
 * General-purpose assistant chat
 * @param {string} message - User message
 * @param {Array<{role: string, content: string}>} history - Recent conversation history
 * @returns {Promise<string>}
 */
