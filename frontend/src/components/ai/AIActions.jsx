import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import {
  BookOpen,
  Download,
  Lightbulb,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import toast from "react-hot-toast";
import aiService from "../../services/aiService";
import MarkdownRenderer from "../common/MarkdownRenderer";
import Modal from "../common/Modal";

const AIActions = ({ onLearningProgressChange, compact = false }) => {
    const { id: documentId } = useParams();
    const [loadingAction, setLoadingAction] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalContent, setModalContent] = useState("");
    const [modalTitle, setModalTitle] = useState("");
    const [concept, setConcept] = useState("");
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isPreparingAudio, setIsPreparingAudio] = useState(false);
    const [audioScript, setAudioScript] = useState("");
    const speechQueueRef = useRef([]);
    const activeSpeechTokenRef = useRef(0);

    const toPdfSafeText = (value = "") =>
        value
            .normalize("NFKD")
            .replace(/[^\x20-\x7E\n]/g, "")
            .replace(/\\/g, "\\\\")
            .replace(/\(/g, "\\(")
            .replace(/\)/g, "\\)");

    const toSummaryPlainText = (value = "") =>
        value
            .replace(/\r/g, "")
            .replace(/^#{1,6}\s*/gm, "")
            .replace(/\*\*(.*?)\*\*/g, "$1")
            .replace(/\*(.*?)\*/g, "$1")
            .replace(/`(.*?)`/g, "$1")
            .replace(/\[(.*?)\]\((.*?)\)/g, "$1")
            .replace(/^\s*[-*+]\s+/gm, "* ")
            .replace(/^\s*\d+\.\s+/gm, (match) => match.trim())
            .replace(/\n{3,}/g, "\n\n")
            .trim();

    const normalizeSpeechText = (text) =>
        text
            .replace(/[#*_`>-]/g, " ")
            .replace(/\[(.*?)\]\((.*?)\)/g, "$1")
            .replace(/\s+/g, " ")
            .trim();

    const splitIntoSpeechChunks = (text, maxLength = 220) => {
        const cleanedText = normalizeSpeechText(text);

        if (!cleanedText) {
            return [];
        }

        const sentences = cleanedText.match(/[^.!?]+[.!?]?/g) || [cleanedText];
        const chunks = [];
        let currentChunk = "";

        sentences.forEach((sentence) => {
            const nextSentence = sentence.trim();
            if (!nextSentence) {
                return;
            }

            if (`${currentChunk} ${nextSentence}`.trim().length <= maxLength) {
                currentChunk = `${currentChunk} ${nextSentence}`.trim();
                return;
            }

            if (currentChunk) {
                chunks.push(currentChunk);
            }

            if (nextSentence.length <= maxLength) {
                currentChunk = nextSentence;
                return;
            }

            const words = nextSentence.split(" ");
            let wordChunk = "";

            words.forEach((word) => {
                if (`${wordChunk} ${word}`.trim().length <= maxLength) {
                    wordChunk = `${wordChunk} ${word}`.trim();
                    return;
                }

                if (wordChunk) {
                    chunks.push(wordChunk);
                }

                wordChunk = word;
            });

            currentChunk = wordChunk;
        });

        if (currentChunk) {
            chunks.push(currentChunk);
        }

        return chunks;
    };

    const buildPdfBlob = (title, text) => {
        const pageWidth = 612;
        const pageHeight = 792;
        const left = 56;
        const right = 56;
        const top = 730;
        const bottom = 60;
        const contentTop = top - 70;
        const bodyFontSize = 12;
        const bodyLineHeight = 18;
        const titleFontSize = 22;
        const subtitleFontSize = 10;
        const usableWidth = pageWidth - left - right;
        const averageCharWidth = bodyFontSize * 0.52;
        const maxCharsPerLine = Math.max(40, Math.floor(usableWidth / averageCharWidth));

        const wrapLine = (line) => {
            if (!line.trim()) return [""];

            const words = line.split(/\s+/);
            const wrapped = [];
            let current = "";

            words.forEach((word) => {
                const candidate = current ? `${current} ${word}` : word;
                if (candidate.length <= maxCharsPerLine) {
                    current = candidate;
                } else {
                    if (current) wrapped.push(current);
                    current = word;
                }
            });

            if (current) wrapped.push(current);
            return wrapped;
        };

        const paragraphs = text
            .split(/\n{2,}/)
            .map((paragraph) => paragraph.trim())
            .filter(Boolean);

        const contentLines = paragraphs.flatMap((paragraph, paragraphIndex) => {
            const wrappedParagraph = paragraph
                .split(/\n/)
                .flatMap((line) => wrapLine(line.trim()));

            if (paragraphIndex === paragraphs.length - 1) {
                return wrappedParagraph;
            }

            return [...wrappedParagraph, ""];
        });

        const pages = [];
        let currentPage = [];
        let currentY = contentTop;

        contentLines.forEach((line) => {
            if (currentY < bottom) {
                pages.push(currentPage);
                currentPage = [];
                currentY = contentTop;
            }

            currentPage.push({ text: line, y: currentY });
            currentY -= line ? bodyLineHeight : bodyLineHeight * 0.7;
        });

        if (currentPage.length) pages.push(currentPage);

        const objects = [];
        const addObject = (content) => {
            objects.push(content);
            return objects.length;
        };

        const fontObjectId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
        const fontBoldObjectId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
        const pageObjectIds = [];

        pages.forEach((pageLines, pageIndex) => {
            const titleText = toPdfSafeText(title || "Summary");
            const dateText = toPdfSafeText(`Generated from REVEZLI.AI - ${new Date().toLocaleDateString()}`);
            const pageText = toPdfSafeText(`Page ${pageIndex + 1} of ${pages.length}`);
            const isFirstPage = pageIndex === 0;

            const textCommands = [
                ...(isFirstPage
                    ? [
                        "0.10 0.15 0.22 rg",
                        `BT /F2 ${titleFontSize} Tf 1 0 0 1 ${left} ${top} Tm (${titleText}) Tj ET`,
                        "0.45 0.50 0.58 rg",
                        `BT /F1 ${subtitleFontSize} Tf 1 0 0 1 ${left} ${top - 20} Tm (${dateText}) Tj ET`,
                    ]
                    : []),
                "0.88 0.92 0.96 RG",
                `${left} ${isFirstPage ? top - 30 : top + 6} m ${pageWidth - right} ${isFirstPage ? top - 30 : top + 6} l S`,
                "0.18 0.22 0.28 rg",
                ...pageLines.map((line) => {
                    const safeLine = toPdfSafeText(line.text);
                    return `BT /F1 ${bodyFontSize} Tf 1 0 0 1 ${left} ${line.y} Tm (${safeLine}) Tj ET`;
                }),
                "0.55 0.60 0.68 rg",
                `BT /F1 10 Tf 1 0 0 1 ${pageWidth - right - 70} 28 Tm (${pageText}) Tj ET`,
            ].join("\n");

            const streamObjectId = addObject(`<< /Length ${textCommands.length} >>\nstream\n${textCommands}\nendstream`);

            pageObjectIds.push(
                addObject(
                    `<< /Type /Page /Parent PAGES_ID 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontObjectId} 0 R /F2 ${fontBoldObjectId} 0 R >> >> /Contents ${streamObjectId} 0 R >>`
                )
            );
        });

        const pagesObjectId = addObject(
            `<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageObjectIds.length} >>`
        );

        pageObjectIds.forEach((pageObjectId) => {
            objects[pageObjectId - 1] = objects[pageObjectId - 1].replace("PAGES_ID", String(pagesObjectId));
        });

        const catalogObjectId = addObject(`<< /Type /Catalog /Pages ${pagesObjectId} 0 R >>`);

        let pdf = "%PDF-1.4\n";
        const offsets = [0];

        objects.forEach((objectContent, index) => {
            offsets.push(pdf.length);
            pdf += `${index + 1} 0 obj\n${objectContent}\nendobj\n`;
        });

        const xrefOffset = pdf.length;
        pdf += `xref\n0 ${objects.length + 1}\n`;
        pdf += "0000000000 65535 f \n";
        for (let index = 1; index < offsets.length; index += 1) {
            pdf += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
        }
        pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogObjectId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

        return new Blob([pdf], { type: "application/pdf" });
    };

    const handleDownloadSummary = () => {
        if (!modalContent.trim()) {
            toast.error("There is no summary to download.");
            return;
        }

        try {
            const blob = buildPdfBlob("Generated Summary", toSummaryPlainText(modalContent));
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "summary.pdf";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch {
            toast.error("Failed to generate the PDF.");
        }
    };

    useEffect(() => {
        return () => {
            if (typeof window !== "undefined" && window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

    const stopSpeaking = () => {
        if (typeof window === "undefined" || !window.speechSynthesis) return;

        activeSpeechTokenRef.current += 1;
        speechQueueRef.current = [];
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
    };

    const handleModalClose = () => {
        stopSpeaking();
        setIsModalOpen(false);
    };

    const handleReadSummary = async () => {
        if (typeof window === "undefined" || !window.speechSynthesis) {
            toast.error("Text to speech is not supported in this browser.");
            return;
        }

        if (!modalContent.trim()) {
            toast.error("There is no summary to read.");
            return;
        }

        let scriptToRead = audioScript;

        if (!scriptToRead) {
            setIsPreparingAudio(true);

            try {
                const response = await aiService.generateAudioSummary(modalContent);
                scriptToRead = response?.audioScript || "";
                setAudioScript(scriptToRead);
            } catch {
                toast.error("Failed to prepare the audio script.");
                setIsPreparingAudio(false);
                return;
            }
        }

        setIsPreparingAudio(false);

        const chunks = splitIntoSpeechChunks(scriptToRead);
        if (!chunks.length) {
            toast.error("There is no readable summary content.");
            return;
        }

        const speechToken = activeSpeechTokenRef.current + 1;
        activeSpeechTokenRef.current = speechToken;
        speechQueueRef.current = [...chunks];
        window.speechSynthesis.cancel();

        const availableVoices = window.speechSynthesis.getVoices();
        const preferredVoice =
            availableVoices.find((voice) => voice.lang?.toLowerCase().startsWith("en")) ||
            availableVoices.find((voice) => voice.default) ||
            availableVoices[0];

        const speakNextChunk = () => {
            if (activeSpeechTokenRef.current !== speechToken) return;

            const nextChunk = speechQueueRef.current.shift();

            if (!nextChunk) {
                setIsSpeaking(false);
                return;
            }

            const utterance = new SpeechSynthesisUtterance(nextChunk);
            utterance.rate = 0.96;
            utterance.pitch = 1.05;
            utterance.lang = preferredVoice?.lang || "en-US";

            if (preferredVoice) {
                utterance.voice = preferredVoice;
            }

            utterance.onend = () => {
                window.setTimeout(speakNextChunk, 120);
            };

            utterance.onerror = () => {
                setIsSpeaking(false);
                speechQueueRef.current = [];
                toast.error("Failed to read the summary aloud.");
            };

            window.speechSynthesis.speak(utterance);
        };

        setIsSpeaking(true);
        speakNextChunk();
    };

    const handleGenerateSummary = async () => {
        setLoadingAction("summary");
        try {
            const response = await aiService.generateSummary(documentId);
            const { summary, learningProgress: updatedProgress } = response;
            setModalTitle("Generated Summary");
            setModalContent(summary);
            setAudioScript("");
            setIsModalOpen(true);

            if (updatedProgress && onLearningProgressChange) {
                onLearningProgressChange(updatedProgress);
            }
        } catch {
            toast.error("Failed to generate summary.");
        } finally {
            setLoadingAction(null);
        }
    };

    const handleExplainConcept = async (event) => {
        event.preventDefault();
        if (!concept.trim()) {
            toast.error("Please enter a concept to explain.");
            return;
        }

        setLoadingAction("explain");
        try {
            const { explanation } = await aiService.explainConcept(documentId, concept);
            setModalTitle(`Explanation of "${concept}"`);
            setModalContent(explanation);
            setIsModalOpen(true);
            setConcept("");
        } catch {
            toast.error("Failed to explain concept.");
        } finally {
            setLoadingAction(null);
        }
    };

    const containerClassName = compact
        ? "surface-card overflow-hidden"
        : "surface-card overflow-hidden";

    return (
        <>
            <div className={containerClassName}>
                <div className="border-b border-slate-200 px-5 py-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-500/20">
                            <Sparkles className="h-5 w-5" strokeWidth={2} />
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold text-indigo-700">AI Assistant</h3>
                            <p className="text-sm text-slate-500">How can I help with this document?</p>
                        </div>
                    </div>
                </div>

                <div className="space-y-4 p-5">
                    <button
                        type="button"
                        onClick={handleGenerateSummary}
                        disabled={loadingAction === "summary"}
                        className="flex w-full items-center justify-between rounded-[22px] border border-slate-200 bg-white px-4 py-4 text-left transition hover:border-indigo-200 hover:bg-slate-50 disabled:opacity-60"
                    >
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                                <BookOpen className="h-4 w-4" strokeWidth={2.2} />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-slate-900">Summarize this document</p>
                                <p className="text-xs text-slate-500">Get the main ideas in a clean overview.</p>
                            </div>
                        </div>
                        <span className="text-sm font-semibold text-indigo-600">
                            {loadingAction === "summary" ? "Loading..." : "Open"}
                        </span>
                    </button>

                    <form onSubmit={handleExplainConcept} className="rounded-[22px] border border-slate-200 bg-white p-4">
                        <div className="mb-3 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                                <Lightbulb className="h-4 w-4" strokeWidth={2.2} />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-slate-900">Explain key concept</p>
                                <p className="text-xs text-slate-500">Ask about a term or topic from the file.</p>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={concept}
                                onChange={(event) => setConcept(event.target.value)}
                                placeholder="e.g. Network layer"
                                className="soft-input flex-1"
                                disabled={loadingAction === "explain"}
                            />
                            <button
                                type="submit"
                                disabled={loadingAction === "explain" || !concept.trim()}
                                className="rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:from-indigo-700 hover:to-blue-700 disabled:opacity-60"
                            >
                                {loadingAction === "explain" ? "Loading..." : "Explain"}
                            </button>
                        </div>
                    </form>

                    {compact && (
                        <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4">
                            <p className="text-sm font-medium text-slate-500">Ask anything about this document...</p>
                        </div>
                    )}
                </div>
            </div>

            <Modal isOpen={isModalOpen} onClose={handleModalClose} title={modalTitle}>
                {modalTitle.startsWith("Generated Summary") ? (
                    <div className="mb-4 flex items-center justify-end gap-2">
                        <button
                            type="button"
                            onClick={handleDownloadSummary}
                            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                        >
                            <Download className="h-4 w-4" />
                            Download PDF
                        </button>
                        {isSpeaking ? (
                            <button
                                type="button"
                                onClick={stopSpeaking}
                                className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
                            >
                                <Square className="h-4 w-4" />
                                Stop
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={handleReadSummary}
                                disabled={isPreparingAudio}
                                className="inline-flex items-center gap-2 rounded-2xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                            >
                                <Volume2 className="h-4 w-4" />
                                {isPreparingAudio ? "Preparing..." : "Listen"}
                            </button>
                        )}
                    </div>
                ) : null}

                <div className="prose prose-sm max-h-[60vh] max-w-none overflow-y-auto prose-slate">
                    <MarkdownRenderer content={modalContent} />
                </div>
            </Modal>
        </>
    );
};

export default AIActions;
