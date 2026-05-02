import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  BookOpen,
  Bot,
  ExternalLink,
  FileText,
  FolderKanban,
  MessageSquare,
  Sparkles,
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
  if (!bytes && bytes !== 0) {
    return 'Unknown';
  }

  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let index = 0;

  while (value >= 1024 && index < units.length - 1) {
    value /= 1024;
    index += 1;
  }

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

    if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
      return filePath;
    }

    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
    return `${baseUrl}${filePath.startsWith('/') ? '' : '/'}${filePath}`;
  };

  const getPreviewUrl = () => {
    if (!document?.data?.previewFilePath) {
      return null;
    }

    const filePath = document.data.previewFilePath;

    if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
      return filePath;
    }

    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
    return `${baseUrl}${filePath.startsWith('/') ? '' : '/'}${filePath}`;
  };

  const getOfficePreviewUrl = (documentUrl) => {
    if (!documentUrl) {
      return null;
    }

    return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(documentUrl)}`;
  };

  const renderContent = () => {
    if (!document?.data?.filePath) {
      return <div className="surface-card p-8 text-center text-sm text-slate-500">Document not available.</div>;
    }

    const documentUrl = getDocumentUrl();
    const previewUrl = getPreviewUrl();
    const fileExtension = getFileExtension(document.data.fileName);
    const isPdf = PDF_EXTENSIONS.has(fileExtension) || Boolean(previewUrl);
    const isOfficePreviewable = OFFICE_PREVIEW_EXTENSIONS.has(fileExtension);
    const extensionLabel = getFileBadgeLabel(document.data.fileName);

    return (
      <div className="space-y-5">
        <section className="space-y-5">
          <div className="overflow-hidden rounded-[30px] border border-[#ece7ff] bg-white shadow-[0_18px_48px_rgba(91,76,246,0.08)]">
            <div className="flex flex-col gap-4 border-b border-[#f0ecff] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(180deg,#ff6b6b_0%,#ef4444_100%)] text-white shadow-[0_12px_24px_rgba(239,68,68,0.22)]">
                  <FileText className="h-5 w-5" strokeWidth={2.2} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{document.data.fileName}</p>
                  <p className="mt-1 text-xs text-slate-500">Preview and review your uploaded learning material.</p>
                </div>
              </div>
              <a
                href={documentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#ebe7fb] bg-white px-4 py-2.5 text-sm font-semibold text-[#5f6fb0] shadow-[0_8px_18px_rgba(91,76,246,0.06)] transition hover:bg-[#faf9ff]"
              >
                <ExternalLink size={16} />
                Open in new tab
              </a>
            </div>

            {isPdf ? (
              <div className="bg-[linear-gradient(180deg,#fbfaff_0%,#f6f3ff_100%)] p-3">
                <iframe
                  src={previewUrl || documentUrl}
                  title="PDF Viewer"
                  frameBorder="0"
                  className="h-[72vh] w-full rounded-[22px] border border-[#7c5cf6] bg-white shadow-[0_14px_36px_rgba(91,76,246,0.12)]"
                  style={{ colorScheme: 'light' }}
                />
              </div>
            ) : isOfficePreviewable ? (
              <div className="bg-[linear-gradient(180deg,#fbfaff_0%,#f6f3ff_100%)] p-3">
                <iframe
                  src={getOfficePreviewUrl(documentUrl)}
                  title="Office Document Viewer"
                  frameBorder="0"
                  className="h-[72vh] w-full rounded-[22px] border border-[#7c5cf6] bg-white shadow-[0_14px_36px_rgba(91,76,246,0.12)]"
                  style={{ colorScheme: 'light' }}
                />
              </div>
            ) : (
              <div className="flex min-h-[420px] items-center justify-center bg-[linear-gradient(180deg,#fbfaff_0%,#f7f5ff_100%)] p-8 text-center">
                <div className="max-w-md">
                  <p className="text-sm font-medium text-slate-700">
                    This file type opens best in a new tab or the browser download viewer.
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Extracted text, chat, flashcards, and quizzes will still work when the file contains readable text.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-[28px] border border-[#ece7ff] bg-white p-5 shadow-[0_16px_40px_rgba(91,76,246,0.06)]">
              <p className="mb-4 text-base font-semibold text-slate-900">Document details</p>
              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Uploaded</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">
                    {document.data.createdAt
                      ? new Date(document.data.createdAt).toLocaleDateString()
                      : 'Unknown'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">File size</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{formatFileSize(document.data.fileSize)}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Status</p>
                  <p className="mt-2 text-sm font-semibold capitalize text-slate-900">{document.data.status || 'ready'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Type</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{fileExtension.replace('.', '').toUpperCase() || 'FILE'}</p>
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-[#ece7ff] bg-white p-5 shadow-[0_16px_40px_rgba(91,76,246,0.06)]">
              <p className="mb-4 text-base font-semibold text-slate-900">Study tags</p>
              <div className="flex flex-wrap gap-2">
                {(document.data.tags?.length ? document.data.tags : ['Course', extensionLabel, document.data.title]).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex rounded-full border border-[#ebe7fb] bg-[#faf8ff] px-3 py-1.5 text-xs font-semibold text-[#6c4df6]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  };

  const tabs = [
    { name: 'Content', label: 'Content', icon: FileText, content: renderContent() },
    {
      name: 'Chat',
      label: 'Chat',
      icon: MessageSquare,
      content: <ChatInterface learningProgress={learningProgress} onLearningProgressChange={setLearningProgress} />,
    },
    {
      name: 'AI Actions',
      label: 'AI Actions',
      icon: Sparkles,
      content: <AIActions learningProgress={learningProgress} onLearningProgressChange={setLearningProgress} />,
    },
    {
      name: 'Flashcards',
      label: 'Flashcards',
      icon: BookOpen,
      content: <FlashcardManager documentId={id} learningProgress={learningProgress} onLearningProgressChange={setLearningProgress} />,
    },
    {
      name: 'Quizzes',
      label: 'Quizzes',
      icon: Bot,
      content: <QuizManager documentId={id} learningProgress={learningProgress} />,
    },
  ];

  if (loading) {
    return <Spinner />;
  }

  if (!document) {
    return <div className="surface-card p-8 text-center text-sm text-slate-500">Document not found.</div>;
  }

  return (
    <div className="page-shell relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(124,92,246,0.10),transparent_24%),radial-gradient(circle_at_top_right,rgba(96,165,250,0.10),transparent_26%),linear-gradient(180deg,#fbfbff_0%,#f7f8ff_100%)]" />
      <div className="pointer-events-none absolute right-0 top-0 -z-10 h-72 w-72 rounded-full bg-blue-200/25 blur-[90px]" />
      <div className="pointer-events-none absolute right-20 top-20 -z-10 h-40 w-40 rounded-full bg-violet-200/30 blur-[70px]" />

      <div>
        <Link to="/documents" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900">
          <ArrowLeft size={16} />
          Back to Documents
        </Link>
      </div>

      <section className="relative overflow-hidden rounded-[32px] border border-[#e9e5ff] bg-[linear-gradient(135deg,#fffefe_0%,#f9f7ff_48%,#edf4ff_100%)] px-6 py-6 shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
        <div className="pointer-events-none absolute right-10 top-6 h-24 w-48 opacity-60">
          <div className="grid grid-cols-8 gap-2">
            {Array.from({ length: 32 }).map((_, index) => (
              <span key={index} className="h-1.5 w-1.5 rounded-full bg-violet-200" />
            ))}
          </div>
        </div>
        <div className="pointer-events-none absolute -right-10 -top-6 h-40 w-40 rounded-full bg-blue-200/35" />
        <div className="pointer-events-none absolute right-20 top-14 h-28 w-28 rounded-full bg-violet-200/30" />

        <h1 className="text-[2.4rem] font-semibold leading-tight tracking-[-0.05em] text-slate-950">
          {document.data.title}
        </h1>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#f0eaff] px-3 py-1.5 text-xs font-semibold text-[#6c4df6]">
            <FolderKanban className="h-3.5 w-3.5" strokeWidth={2.2} />
            Course
          </span>
          <span className="inline-flex rounded-full bg-[#f0eaff] px-3 py-1.5 text-xs font-semibold text-[#6c4df6]">
            {document.data.title}
          </span>
        </div>
      </section>

      <Tabs tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default DocumentDetailPage;
