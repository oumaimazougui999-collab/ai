import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams } from "react-router-dom";
import { BookOpen, Download, Lightbulb, Sparkles, Square, Volume2 } from "lucide-react";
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
        value.normalize("NFKD").replace(/[^\x20-\x7E\n]/g, "").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");

    const toSummaryPlainText = (value = "") =>
        value.replace(/\r/g, "").replace(/^#{1,6}\s*/gm, "").replace(/\*\*(.*?)\*\*/g, "$1")
            .replace(/\*(.*?)\*/g, "$1").replace(/`(.*?)`/g, "$1").replace(/\[(.*?)\]\((.*?)\)/g, "$1")
            .replace(/^\s*[-*+]\s+/gm, "* ").replace(/^\s*\d+\.\s+/gm, m => m.trim()).replace(/\n{3,}/g, "\n\n").trim();

    const normalizeSpeechText = (text) =>
        text.replace(/[#*_`>-]/g, " ").replace(/\[(.*?)\]\((.*?)\)/g, "$1").replace(/\s+/g, " ").trim();

    const splitIntoSpeechChunks = (text, maxLength = 220) => {
        const cleanedText = normalizeSpeechText(text);
        if (!cleanedText) return [];
        const sentences = cleanedText.match(/[^.!?]+[.!?]?/g) || [cleanedText];
        const chunks = [];
        let currentChunk = "";
        sentences.forEach(sentence => {
            const nextSentence = sentence.trim();
            if (!nextSentence) return;
            if (`${currentChunk} ${nextSentence}`.trim().length <= maxLength) { currentChunk = `${currentChunk} ${nextSentence}`.trim(); return; }
            if (currentChunk) chunks.push(currentChunk);
            if (nextSentence.length <= maxLength) { currentChunk = nextSentence; return; }
            const words = nextSentence.split(" ");
            let wordChunk = "";
            words.forEach(word => {
                if (`${wordChunk} ${word}`.trim().length <= maxLength) { wordChunk = `${wordChunk} ${word}`.trim(); return; }
                if (wordChunk) chunks.push(wordChunk);
                wordChunk = word;
            });
            currentChunk = wordChunk;
        });
        if (currentChunk) chunks.push(currentChunk);
        return chunks;
    };

    const getSpeechVoices = () => new Promise(resolve => {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) { resolve(voices); return; }
        let timeoutId;
        const handler = () => {
            window.clearTimeout(timeoutId);
            window.speechSynthesis.removeEventListener("voiceschanged", handler);
            resolve(window.speechSynthesis.getVoices());
        };
        window.speechSynthesis.addEventListener("voiceschanged", handler);
        timeoutId = window.setTimeout(handler, 800);
    });

    const buildPdfBlob = (title, text) => {
        const pw = 612, ph = 792, L = 56, R = 56, T = 730, B = 60, cT = T - 70, bFS = 12, bLH = 18, tFS = 22, sFS = 10;
        const uw = pw - L - R, acw = bFS * 0.52, mCpl = Math.max(40, Math.floor(uw / acw));
        const wrapLine = line => {
            if (!line.trim()) return [""];
            const words = line.split(/\s+/), wrapped = []; let cur = "";
            words.forEach(w => { const c = cur ? `${cur} ${w}` : w; if (c.length <= mCpl) { cur = c; } else { if (cur) wrapped.push(cur); cur = w; } });
            if (cur) wrapped.push(cur); return wrapped;
        };
        const paras = text.split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
        const cLines = paras.flatMap((p, i) => {
            const wp = p.split(/\n/).flatMap(l => wrapLine(l.trim()));
            return i === paras.length - 1 ? wp : [...wp, ""];
        });
        const pages = []; let cp = [], cy = cT;
        cLines.forEach(line => {
            if (cy < B) { pages.push(cp); cp = []; cy = cT; }
            cp.push({ text: line, y: cy }); cy -= line ? bLH : bLH * 0.7;
        });
        if (cp.length) pages.push(cp);
        const objs = []; const addObj = c => { objs.push(c); return objs.length; };
        const fId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
        const fbId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
        const pIds = [];
        pages.forEach((pl, pi) => {
            const tt = toPdfSafeText(title || "Summary"), dt = toPdfSafeText(`Generated from REVEZLI.AI - ${new Date().toLocaleDateString()}`), pt = toPdfSafeText(`Page ${pi + 1} of ${pages.length}`), isF = pi === 0;
            const tc = [...(isF ? ["0.10 0.15 0.22 rg", `BT /F2 ${tFS} Tf 1 0 0 1 ${L} ${T} Tm (${tt}) Tj ET`, "0.45 0.50 0.58 rg", `BT /F1 ${sFS} Tf 1 0 0 1 ${L} ${T - 20} Tm (${dt}) Tj ET`] : []), "0.88 0.92 0.96 RG", `${L} ${isF ? T - 30 : T + 6} m ${pw - R} ${isF ? T - 30 : T + 6} l S`, "0.18 0.22 0.28 rg", ...pl.map(l => `BT /F1 ${bFS} Tf 1 0 0 1 ${L} ${l.y} Tm (${toPdfSafeText(l.text)}) Tj ET`), "0.55 0.60 0.68 rg", `BT /F1 10 Tf 1 0 0 1 ${pw - R - 70} 28 Tm (${pt}) Tj ET`].join("\n");
            const sId = addObj(`<< /Length ${tc.length} >>\nstream\n${tc}\nendstream`);
            pIds.push(addObj(`<< /Type /Page /Parent PAGES_ID 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /Font << /F1 ${fId} 0 R /F2 ${fbId} 0 R >> >> /Contents ${sId} 0 R >>`));
        });
        const pgsId = addObj(`<< /Type /Pages /Kids [${pIds.map(id => `${id} 0 R`).join(" ")}] /Count ${pIds.length} >>`);
        pIds.forEach(id => { objs[id - 1] = objs[id - 1].replace("PAGES_ID", String(pgsId)); });
        const catId = addObj(`<< /Type /Catalog /Pages ${pgsId} 0 R >>`);
        let pdf = "%PDF-1.4\n"; const offs = [0];
        objs.forEach((oc, i) => { offs.push(pdf.length); pdf += `${i + 1} 0 obj\n${oc}\nendobj\n`; });
        const xo = pdf.length;
        pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
        for (let i = 1; i < offs.length; i++) pdf += `${String(offs[i]).padStart(10, "0")} 00000 n \n`;
        pdf += `trailer\n<< /Size ${objs.length + 1} /Root ${catId} 0 R >>\nstartxref\n${xo}\n%%EOF`;
        return new Blob([pdf], { type: "application/pdf" });
    };

    const handleDownloadSummary = () => {
        if (!modalContent.trim()) { toast.error("There is no summary to download."); return; }
        try {
            const blob = buildPdfBlob("Generated Summary", toSummaryPlainText(modalContent));
            const url = URL.createObjectURL(blob), link = document.createElement("a");
            link.href = url; link.download = "summary.pdf";
            document.body.appendChild(link); link.click(); document.body.removeChild(link); URL.revokeObjectURL(url);
        } catch { toast.error("Failed to generate the PDF."); }
    };

    useEffect(() => () => { if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel(); }, []);

    const stopSpeaking = () => {
        if (typeof window === "undefined" || !window.speechSynthesis) return;
        activeSpeechTokenRef.current += 1; speechQueueRef.current = []; window.speechSynthesis.cancel(); setIsSpeaking(false);
    };

    const handleModalClose = () => { stopSpeaking(); setIsModalOpen(false); };

    const handleReadSummary = async () => {
        if (typeof window === "undefined" || !window.speechSynthesis) { toast.error("Text to speech is not supported."); return; }
        if (!modalContent.trim()) { toast.error("There is no summary to read."); return; }
        let script = audioScript;
        if (!script) {
            setIsPreparingAudio(true);
            try { const r = await aiService.generateAudioSummary(modalContent); script = r?.audioScript || ""; setAudioScript(script); }
            catch { script = toSummaryPlainText(modalContent); toast("Reading the summary directly."); }
            finally { setIsPreparingAudio(false); }
        }
        const chunks = splitIntoSpeechChunks(script);
        if (!chunks.length) { toast.error("No readable content."); return; }
        const token = activeSpeechTokenRef.current + 1;
        activeSpeechTokenRef.current = token; speechQueueRef.current = [...chunks]; window.speechSynthesis.cancel();
        const voices = await getSpeechVoices();
        const voice = voices.find(v => v.lang?.toLowerCase().startsWith("en")) || voices.find(v => v.default) || voices[0];
        const speak = () => {
            if (activeSpeechTokenRef.current !== token) return;
            const chunk = speechQueueRef.current.shift();
            if (!chunk) { setIsSpeaking(false); return; }
            const u = new SpeechSynthesisUtterance(chunk); u.rate = 0.96; u.pitch = 1.05; u.lang = voice?.lang || "en-US";
            if (voice) u.voice = voice;
            u.onend = () => window.setTimeout(speak, 120);
            u.onerror = () => { if (activeSpeechTokenRef.current !== token) return; setIsSpeaking(false); speechQueueRef.current = []; toast.error("Speech error."); };
            window.speechSynthesis.speak(u); window.speechSynthesis.resume();
        };
        setIsSpeaking(true); speak();
    };

    const handleGenerateSummary = async () => {
        setLoadingAction("summary");
        try {
            const response = await aiService.generateSummary(documentId);
            const { summary, learningProgress: prog } = response;
            setModalTitle("Generated Summary"); setModalContent(summary); setAudioScript(""); setIsModalOpen(true);
            if (prog && onLearningProgressChange) onLearningProgressChange(prog);
        } catch { toast.error("Failed to generate summary."); }
        finally { setLoadingAction(null); }
    };

    const handleExplainConcept = async (event) => {
        event.preventDefault();
        if (!concept.trim()) { toast.error("Please enter a concept to explain."); return; }
        setLoadingAction("explain");
        try {
            const { explanation } = await aiService.explainConcept(documentId, concept);
            setModalTitle(`Explanation of "${concept}"`); setModalContent(explanation); setIsModalOpen(true); setConcept("");
        } catch { toast.error("Failed to explain concept."); }
        finally { setLoadingAction(null); }
    };

    return (
        <>
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/40">
                {/* Header — single indigo */}
                <div className="relative overflow-hidden bg-indigo-600 px-6 py-5">
                    <motion.div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-indigo-500/40"
                        animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }} />
                    <div className="relative z-10 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
                            <Sparkles className="h-5 w-5 text-white" strokeWidth={2} />
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-white">AI Tools</h3>
                            <p className="text-xs text-indigo-200">Powered by Gemini AI</p>
                        </div>
                    </div>
                </div>

                <div className="space-y-4 p-6">
                    {/* Summarize */}
                    <motion.button type="button" onClick={handleGenerateSummary} disabled={loadingAction === "summary"}
                        whileHover={{ y: -2 }} whileTap={{ scale: 0.99 }}
                        className="group flex w-full items-center justify-between rounded-2xl border-2 border-slate-100 bg-slate-50 p-5 text-left transition-all hover:border-indigo-200 hover:bg-indigo-50 disabled:opacity-60">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 shadow-lg shadow-indigo-500/30">
                                <BookOpen className="h-6 w-6 text-white" strokeWidth={2} />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-slate-900">Summarize Document</p>
                                <p className="mt-0.5 text-xs text-slate-500">Get the main ideas in a clean, structured overview.</p>
                            </div>
                        </div>
                        {loadingAction === "summary" ? (
                            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                className="h-5 w-5 rounded-full border-2 border-indigo-200 border-t-indigo-600" />
                        ) : (
                            <span className="rounded-xl bg-indigo-100 px-3 py-1.5 text-xs font-bold text-indigo-700 group-hover:bg-indigo-200 transition-colors">
                                Generate
                            </span>
                        )}
                    </motion.button>

                    {/* Explain Concept */}
                    <form onSubmit={handleExplainConcept} className="rounded-2xl border-2 border-slate-100 bg-slate-50 p-5 transition-all hover:border-indigo-200">
                        <div className="mb-4 flex items-center gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 shadow-lg shadow-indigo-500/30">
                                <Lightbulb className="h-6 w-6 text-white" strokeWidth={2} />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-slate-900">Explain a Concept</p>
                                <p className="mt-0.5 text-xs text-slate-500">Ask about any term or topic from the file.</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <input type="text" value={concept} onChange={e => setConcept(e.target.value)}
                                placeholder="e.g. Network layer, DNA replication..."
                                className="flex-1 rounded-xl border-2 border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-indigo-400 focus:shadow-lg focus:shadow-indigo-100/50"
                                disabled={loadingAction === "explain"} />
                            <motion.button type="submit" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                disabled={loadingAction === "explain" || !concept.trim()}
                                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700 disabled:opacity-60">
                                {loadingAction === "explain" ? (
                                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                        className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white" />
                                ) : "Explain"}
                            </motion.button>
                        </div>
                    </form>
                </div>
            </div>

            <Modal isOpen={isModalOpen} onClose={handleModalClose} title={modalTitle}>
                {modalTitle.startsWith("Generated Summary") ? (
                    <div className="mb-5 flex items-center justify-end gap-2">
                        <button type="button" onClick={handleDownloadSummary}
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
                            <Download className="h-4 w-4" /> Download PDF
                        </button>
                        {isSpeaking ? (
                            <button type="button" onClick={stopSpeaking}
                                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100">
                                <Square className="h-4 w-4" /> Stop
                            </button>
                        ) : (
                            <button type="button" onClick={handleReadSummary} disabled={isPreparingAudio}
                                className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-60">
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
