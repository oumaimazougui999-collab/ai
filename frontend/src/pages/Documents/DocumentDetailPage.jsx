import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft, BookOpen, Bot, CheckCircle, ExternalLink,
  FileText, FolderKanban, MessageSquare, Sparkles,
  Calendar, HardDrive, Tag, Download,
} from 'lucide-react';
import documentService from '../../services/documentService';
import progressService from '../../services/progressService';
import Spinner from '../../components/common/Spinner';
import Tabs from '../../components/common/Tabs';
import ChatInterface from '../../components/chat/ChatInterface';
import AIActions from '../../components/ai/AIActions';
import FlashcardManager from '../../components/flashcards/FlashcardManager';
import QuizManager from '../../components/quizzes/QuizManager';

const getFileExtension = (fileName = '') => {
  const lastDotIndex = fileName.lastIndexOf('.');
  return lastDotIndex >= 0 ? fileName.slice(lastDotIndex).toLowerCase() : '';
};

const PDF_EXTENSIONS = new Set(['.pdf']);
const OFFICE_PREVIEW_EXTENSIONS = new Set(['.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx']);

const getFileBadgeLabel = (fileName = '') => {
  const extension = getFileExtension(fileName).replace('.', '').toUpperCase();
  return extension || 'FILE';
};

const formatFileSize = (bytes) => {
  if (!bytes && bytes !== 0) return 'Unknown';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let index = 0;
  while (value >= 1024 && index < units.length - 1) { value /= 1024; index += 1; }
  return `${value.toFixed(1)} ${units[index]}`;
};

const DocumentDetailPage = () => {
  const { id } = useParams();
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Content');
  const [learningProgress, setLearningProgress] = useState(null);

  useEffect(() => {
    const fetchDocumentDetails = async () => {
      try {
        const data = await documentService.getDocumentById(id);
        setDocument(data);
      } catch (error) {
        toast.error('Failed to fetch document details.');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    const fetchLearningProgress = async () => {
      try {
        const progress = await progressService.getDocumentLearningProgress(id);
        setLearningProgress(progress);
      } catch (error) {
        console.error('Failed to fetch learning progress.', error);
      }
    };
    fetchDocumentDetails();
    fetchLearningProgress();
  }, [id]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [activeTab]);

  const getDocumentUrl = () => {
    if (!document?.data?.filePath) return null;
    const filePath = document.data.filePath;
    if (filePath.startsWith('http://') || filePath.startsWith('https://')) return filePath;
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
    return `${baseUrl}${filePath.startsWith('/') ? '' : '/'}${filePath}`;
  };

  const getPreviewUrl = () => {
    if (!document?.data?.previewFilePath) return null;
    const filePath = document.data.previewFilePath;
    if (filePath.startsWith('http://') || filePath.startsWith('https://')) return filePath;
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
    return `${baseUrl}${filePath.startsWith('/') ? '' : '/'}${filePath}`;
  };

  const getOfficePreviewUrl = (documentUrl) => {
    if (!documentUrl) return null;
    return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(documentUrl)}`;
  };

  const extensionLabel = document?.data?.fileName ? getFileBadgeLabel(document.data.fileName) : 'FILE';

  const renderContent = () => {
    if (!document?.data?.filePath) {
      return <div className="rounded-2xl bg-white p-10 text-center text-base font-medium text-slate-500 shadow-xl border border-slate-100">Document not available.</div>;
    }

    const documentUrl = getDocumentUrl();
    const previewUrl = getPreviewUrl();
    const fileExtension = getFileExtension(document.data.fileName);
    const isPdf = PDF_EXTENSIONS.has(fileExtension);
    const isOfficePreviewable = OFFICE_PREVIEW_EXTENSIONS.has(fileExtension);
    const embeddedPdfUrl = isPdf ? documentUrl : previewUrl;

    return (
      <div className="space-y-6">
        {/* File header bar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
          <div className="flex items-center justify-between gap-5 px-6 py-5 bg-indigo-50 border-b border-indigo-100">
            <div className="flex items-center gap-4 min-w-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-500/30">
                <FileText className="h-6 w-6 text-white" strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-base font-bold text-slate-900">{document.data.fileName}</p>
                <p className="mt-0.5 text-xs font-medium text-slate-500">Preview, review, and turn this material into study tools.</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <motion.a whileHover={{ scale: 1.04, y: -1 }} whileTap={{ scale: 0.97 }}
                href={documentUrl} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700">
                <ExternalLink size={16} /> Open
              </motion.a>
              <motion.a whileHover={{ scale: 1.04, y: -1 }} whileTap={{ scale: 0.97 }}
                href={documentUrl} download
                className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50">
                <Download size={16} /> Download
              </motion.a>
            </div>
          </div>

          {embeddedPdfUrl ? (
            <div className="bg-slate-50 p-4">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <iframe src={`${embeddedPdfUrl}#view=FitH`} title="PDF Viewer"
                  className="h-[70vh] min-h-[600px] w-full" style={{ colorScheme: 'light' }} />
              </div>
            </div>
          ) : isOfficePreviewable ? (
            <div className="bg-slate-50 p-4">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <iframe src={getOfficePreviewUrl(documentUrl)} title="Office Document Viewer"
                  className="h-[70vh] min-h-[600px] w-full" style={{ colorScheme: 'light' }} />
              </div>
            </div>
          ) : (
            <div className="flex min-h-[300px] items-center justify-center bg-slate-50 p-10 text-center">
              <div className="max-w-md">
                <p className="text-base font-medium text-slate-700">This file type opens best in a new tab.</p>
                <p className="mt-2 text-sm text-slate-500">Chat, flashcards, and quizzes will still work when the file contains readable text.</p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Details + Tags row */}
        <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50">
                <FolderKanban className="h-5 w-5 text-indigo-600" strokeWidth={2} />
              </div>
              <p className="text-base font-bold text-slate-900">Document Details</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { icon: Calendar, label: 'Uploaded', value: document.data.createdAt ? new Date(document.data.createdAt).toLocaleDateString() : 'Unknown' },
                { icon: HardDrive, label: 'Size', value: formatFileSize(document.data.fileSize) },
                { icon: Tag, label: 'Type', value: extensionLabel },
              ].map(({ icon: Icon, label, value }) => (
                <motion.div key={label} whileHover={{ y: -2 }}
                  className="rounded-xl bg-indigo-50 border border-indigo-100 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <Icon className="h-4 w-4 text-indigo-600" strokeWidth={2} />
                    <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">{label}</p>
                  </div>
                  <p className="text-sm font-bold text-slate-900">{value}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50">
                <Tag className="h-5 w-5 text-indigo-600" strokeWidth={2} />
              </div>
              <p className="text-base font-bold text-slate-900">Tags</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(document.data.tags?.length ? document.data.tags : ['Course', extensionLabel, document.data.title]).map(tag => (
                <motion.span key={tag} whileHover={{ scale: 1.06, y: -1 }}
                  className="inline-flex cursor-default rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
                  {tag}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    );
  };

  const tabs = [
    { name: 'Content', label: 'Content', icon: FileText, content: renderContent() },
    { name: 'Chat', label: 'AI Chat', icon: MessageSquare, content: <ChatInterface learningProgress={learningProgress} onLearningProgressChange={setLearningProgress} /> },
    { name: 'AI Actions', label: 'AI Tools', icon: Sparkles, content: <AIActions learningProgress={learningProgress} onLearningProgressChange={setLearningProgress} /> },
    { name: 'Flashcards', label: 'Flashcards', icon: BookOpen, content: <FlashcardManager documentId={id} learningProgress={learningProgress} onLearningProgressChange={setLearningProgress} /> },
    { name: 'Quizzes', label: 'Quizzes', icon: Bot, content: <QuizManager documentId={id} learningProgress={learningProgress} /> },
  ];

  if (loading) return <Spinner />;
  if (!document) return <div className="rounded-2xl bg-white p-10 text-center text-slate-500">Document not found.</div>;

  return (
    <div className="space-y-6">
      {/* Back button */}
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <Link to="/documents"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-700 hover:shadow-md">
          <ArrowLeft size={16} /> Back to Documents
        </Link>
      </motion.div>

      {/* Hero */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-indigo-600 px-8 py-10 shadow-2xl shadow-indigo-500/30 md:px-12">

        {/* Animated background blobs */}
        <motion.div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-500/50"
          animate={{ scale: [1, 1.1, 1], x: [0, -10, 0] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div className="pointer-events-none absolute right-32 bottom-0 h-32 w-32 rounded-full bg-indigo-400/40 blur-2xl"
          animate={{ y: [0, -12, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div className="pointer-events-none absolute left-1/2 -top-10 h-24 w-64 rounded-full bg-indigo-400/20 blur-3xl"
          animate={{ x: [0, 20, 0] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }} />

        {/* Dot grid */}
        <div className="pointer-events-none absolute right-10 top-8 grid grid-cols-8 gap-2 opacity-20">
          {Array.from({ length: 40 }).map((_, i) => (
            <span key={i} className="h-1.5 w-1.5 rounded-full bg-white" />
          ))}
        </div>

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-white">
              <CheckCircle className="h-3.5 w-3.5" /> Ready to study
            </div>
            <h1 className="max-w-3xl text-3xl font-black leading-tight tracking-tight text-white md:text-4xl">
              {document.data.title}
            </h1>
            <p className="mt-3 max-w-xl text-sm font-medium leading-relaxed text-indigo-200">
              Open the file, chat with it, generate study actions, flashcards, and quizzes from one workspace.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white">
                <FolderKanban className="h-4 w-4" strokeWidth={2.5} /> Course
              </span>
              <span className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white">
                {extensionLabel}
              </span>
            </div>
          </div>

          {/* Decorative card stack */}
          <motion.div className="hidden h-32 w-44 shrink-0 lg:block"
            animate={{ y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
            <div className="absolute h-24 w-36 rounded-2xl bg-white/15 shadow-xl" />
            <div className="absolute ml-10 mt-[-14px] h-20 w-32 rotate-6 rounded-xl bg-white/90 p-3 shadow-xl">
              <div className="mb-2 h-2.5 w-20 rounded-full bg-slate-200" />
              <div className="mb-1.5 h-2.5 w-24 rounded-full bg-slate-100" />
              <div className="h-2.5 w-16 rounded-full bg-slate-100" />
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Tabs */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <Tabs
          tabs={tabs}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          shellClassName="border border-slate-200 bg-white shadow-lg shadow-slate-200/50"
          activeClassName="bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
          inactiveClassName="bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-indigo-50 hover:text-indigo-700"
        />
      </motion.div>
    </div>
  );
};

export default DocumentDetailPage;
