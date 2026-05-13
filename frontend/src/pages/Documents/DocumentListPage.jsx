import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Upload, Trash2, FileText, Search, LayoutGrid, LayoutList, SlidersHorizontal, Sparkles } from "lucide-react";
import toast from "react-hot-toast";

import documentService from "../../services/documentService";
import adminService from "../../services/adminService";
import Spinner from "../../components/common/Spinner";
import DocumentCard from "../../components/documents/DocumentCard";
import Modal from "../../components/common/Modal";
import { useAuth } from "../../context/AuthContext";
import { getFavoriteDocumentIds, toggleFavoriteDocument } from "../../utils/favoritesStorage";

const SUPPORTED_DOCUMENT_ACCEPT =
  ".pdf,.txt,.md,.csv,.json,.html,.xml,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg,.webp";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.1 },
  },
};

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 400, damping: 25 } },
};

const fadeInScale = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 400, damping: 25 } },
};

const SkeletonCard = ({ delay = 0, viewMode = 'grid' }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className={`animate-pulse ${viewMode === 'list' ? 'flex gap-4 p-5' : 'rounded-3xl p-6'}`}
    style={{ backgroundColor: '#F5F3FF', borderRadius: viewMode === 'list' ? '20px' : '24px' }}
  >
    <div className={`rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 ${viewMode === 'list' ? 'h-16 w-16' : 'h-16 w-16 mb-5'}`} />
    <div className="flex-1 space-y-3 py-1">
      <div className="h-5 w-3/4 rounded-full bg-gradient-to-r from-violet-100 to-indigo-100" />
      <div className="h-3 w-1/2 rounded-full bg-gradient-to-r from-violet-50 to-indigo-50" />
      {viewMode === 'grid' && (
        <>
          <div className="h-3 w-2/3 rounded-full bg-gradient-to-r from-violet-50 to-indigo-50" />
          <div className="flex gap-2 mt-4">
            <div className="h-7 w-16 rounded-lg bg-gradient-to-r from-violet-100 to-indigo-100" />
            <div className="h-7 w-16 rounded-lg bg-gradient-to-r from-violet-100 to-indigo-100" />
          </div>
        </>
      )}
    </div>
  </motion.div>
);

const DocumentListPage = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploading, setUploading] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [sortBy, setSortBy] = useState('recent');
  const [showFilters, setShowFilters] = useState(false);

  const fetchDocuments = useCallback(async () => {
    try {
      const response = isAdmin
        ? await adminService.getDocuments()
        : await documentService.getDocuments();

      setDocuments(isAdmin ? response.data : response);
      if (!isAdmin) {
        setFavoriteIds(getFavoriteDocumentIds(user?._id));
      }
    } catch (error) {
      toast.error("Failed to fetch documents.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [isAdmin, user?._id]);

  const handleToggleFavorite = (document) => {
    const nextFavorites = toggleFavoriteDocument(user?._id, document._id);
    setFavoriteIds(nextFavorites);
  };

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  useEffect(() => {
    const hasProcessingDocs = documents.some((doc) => doc.status === 'processing');
    if (!hasProcessingDocs) return;
    const interval = setInterval(() => fetchDocuments(), 3000);
    return () => clearInterval(interval);
  }, [documents, fetchDocuments]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadFile(file);
      setUploadTitle(file.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (isAdmin) {
      toast.error("Admin upload is disabled on this page.");
      return;
    }
    if (!uploadFile || !uploadTitle) {
      toast.error("Please provide a title and select a file.");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("file", uploadFile);
    formData.append("title", uploadTitle);

    try {
      await documentService.uploadDocument(formData);
      toast.success("Document uploaded successfully!");
      setIsUploadModalOpen(false);
      setUploadFile(null);
      setUploadTitle("");
      setLoading(true);
      fetchDocuments();
    } catch (error) {
      toast.error(error.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteRequest = (doc) => {
    setSelectedDoc(doc);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedDoc) return;
    setDeleting(true);
    try {
      await documentService.deleteDocument(selectedDoc._id);
      toast.success(`'${selectedDoc.title}' deleted.`);
      setIsDeleteModalOpen(false);
      setSelectedDoc(null);
      setDocuments(documents.filter((d) => d._id !== selectedDoc._id));
    } catch (error) {
      toast.error(error.message || "Failed to delete document.");
    } finally {
      setDeleting(false);
    }
  };

  const filteredDocuments = documents
    .filter((doc) => doc.title.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'recent') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'name') return a.title.localeCompare(b.title);
      if (sortBy === 'size') return (b.fileSize || 0) - (a.fileSize || 0);
      return 0;
    });

  const renderContent = () => {
    if (loading) {
      return (
        <div className={viewMode === 'grid' ? "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "space-y-4"}>
          {Array.from({ length: viewMode === 'grid' ? 8 : 5 }).map((_, i) => (
            <SkeletonCard key={i} delay={i * 0.05} viewMode={viewMode} />
          ))}
        </div>
      );
    }

    if (filteredDocuments.length === 0) {
      return (
        <motion.div
          variants={fadeInScale}
          initial="hidden"
          animate="visible"
          className="flex min-h-[60vh] items-center justify-center"
        >
          <div className="max-w-lg text-center">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.2 }}
              className="mx-auto mb-8 inline-flex h-32 w-32 items-center justify-center rounded-[32px] bg-gradient-to-br from-violet-100 via-indigo-100 to-purple-100 shadow-2xl shadow-violet-200/50"
            >
              <FileText className="h-16 w-16 text-violet-400" strokeWidth={1.5} />
            </motion.div>
            <motion.h3
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mb-3 text-3xl font-black tracking-tight text-slate-900"
            >
              {searchQuery ? "No documents found" : isAdmin ? "No documents yet" : "Your library awaits"}
            </motion.h3>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mb-8 text-lg leading-relaxed text-slate-500"
            >
              {searchQuery
                ? `No results for "${searchQuery}"`
                : isAdmin
                ? "When users upload files, they will appear here."
                : "Transform your learning with AI-powered study tools. Upload your first document to begin."}
            </motion.p>
            {!isAdmin && !searchQuery && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <button
                  onClick={() => setIsUploadModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 px-8 py-3.5 text-base font-bold text-white shadow-2xl shadow-violet-500/30 transition-all hover:shadow-violet-500/40 hover:-translate-y-1"
                >
                  <Plus className="h-5 w-5" strokeWidth={2.5} />
                  Upload Document
                  <Sparkles className="h-4 w-4 ml-1" strokeWidth={2.5} />
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>
      );
    }

    return (
      <motion.div
        className={viewMode === 'grid'
          ? "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          : "space-y-4"
        }
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <AnimatePresence mode="popLayout">
          {filteredDocuments.map((doc, idx) => (
            <motion.div
              key={doc._id}
              layout
              initial={{ opacity: 0, y: 40, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              transition={{ delay: idx * 0.03, type: 'spring', stiffness: 400, damping: 25 }}
              whileHover={{ y: -8, transition: { type: 'spring', stiffness: 500 } }}
            >
              <DocumentCard
                document={doc}
                onDelete={isAdmin ? undefined : handleDeleteRequest}
                interactive={!isAdmin}
                isFavorite={favoriteIds.includes(doc._id)}
                showFavoriteToggle={!isAdmin}
                onToggleFavorite={handleToggleFavorite}
                viewMode={viewMode}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    );
  };

  return (
    <motion.div
      className="min-h-screen"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <div className="relative overflow-hidden rounded-[22px] border border-white/70 bg-[linear-gradient(120deg,#eef2ff_0%,#f3e8ff_34%,#ffe4f1_66%,#ffedd5_100%)] px-8 py-8 shadow-[0_24px_70px_rgba(124,58,237,0.12)] md:px-12 md:py-11">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute -left-16 bottom-[-140px] h-80 w-80 rounded-full border border-violet-300/25"
            animate={{ y: [0, -10, 0], scale: [1, 1.03, 1] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute left-[22%] top-[-110px] h-52 w-52 rounded-full bg-white/45 blur-[1px]"
            animate={{ y: [0, 14, 0], x: [0, 8, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute right-[-60px] top-[-80px] h-64 w-64 rounded-full bg-orange-200/45 blur-2xl"
            animate={{ scale: [1, 1.08, 1], x: [0, -8, 0] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute right-24 top-10 h-28 w-28 rounded-full bg-yellow-100/60 blur-xl"
            animate={{ y: [0, -12, 0], opacity: [0.55, 0.8, 0.55] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute right-[21%] top-20 grid grid-cols-6 gap-2 opacity-45"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            {Array.from({ length: 36 }).map((_, index) => (
              <span key={index} className="h-1 w-1 rounded-full bg-violet-500/35" />
            ))}
          </motion.div>
        </div>

        <motion.div variants={fadeInUp}>
          <div className="relative z-10 flex min-h-[190px] flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="mb-7 inline-flex items-center gap-2 rounded-full bg-white/55 px-5 py-2 text-xs font-black uppercase tracking-wide text-violet-700 shadow-lg shadow-violet-100/50 backdrop-blur-md"
              >
                <FileText className="h-4 w-4" />
                Library
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-5xl font-black tracking-tight text-slate-950 md:text-6xl"
                style={{ lineHeight: '1.1' }}
              >
                {isAdmin ? "All Documents" : "My Library"}
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="mt-5 max-w-md text-xl font-semibold leading-8 text-slate-700"
              >
                {isAdmin
                  ? "Browse every uploaded document across the platform."
                  : "Manage and organize your learning materials with AI."}
              </motion.p>
            </div>

            <motion.div
              className="pointer-events-none absolute bottom-[-42px] right-[240px] hidden h-44 w-72 lg:block"
              animate={{ y: [0, -12, 0], rotate: [0, 1.2, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <div className="absolute bottom-5 left-8 h-28 w-40 -rotate-6 rounded-[18px] bg-[linear-gradient(135deg,#a78bfa,#c084fc)] shadow-2xl shadow-violet-300/30" />
              <div className="absolute bottom-0 left-0 h-32 w-56 rounded-[20px] bg-[linear-gradient(135deg,#8b5cf6,#60a5fa)] shadow-2xl shadow-violet-300/35" />
              <motion.div
                className="absolute bottom-16 left-20 h-24 w-44 rotate-6 rounded-[14px] bg-white/95 p-4 shadow-xl"
                animate={{ rotate: [6, 3, 6], y: [0, -6, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <div className="mb-3 h-3 w-28 rounded-full bg-pink-200" />
                <div className="mb-2 h-3 w-36 rounded-full bg-violet-200" />
                <div className="h-3 w-24 rounded-full bg-fuchsia-200" />
              </motion.div>
              <motion.div
                className="absolute right-2 top-6 flex h-14 w-14 items-center justify-center rounded-full bg-sky-400 text-white shadow-xl"
                animate={{ scale: [1, 1.12, 1], rotate: [0, 10, 0] }}
                transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Sparkles className="h-7 w-7 fill-white" />
              </motion.div>
            </motion.div>

            {!isAdmin && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <button
                  onClick={() => setIsUploadModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-[16px] bg-[linear-gradient(90deg,#7c3aed,#c026d3)] px-8 py-4 text-base font-black text-white shadow-2xl shadow-violet-300/40 transition-all hover:-translate-y-1 hover:shadow-violet-300/60"
                >
                  <Plus className="h-5 w-5" strokeWidth={2.5} />
                  Upload Document
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>

      <motion.div
        variants={fadeInUp}
        className="relative z-20 mt-4 rounded-[22px] border border-violet-50 bg-white p-6 shadow-[0_18px_55px_rgba(15,23,42,0.06)]"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex h-14 flex-1 items-center gap-4 rounded-[16px] border border-violet-100 bg-white px-5 shadow-sm transition-all focus-within:border-violet-300 focus-within:shadow-lg focus-within:shadow-violet-100/50">
            <Search className="h-5 w-5 text-slate-400" strokeWidth={2.5} />
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-base font-semibold text-slate-900 outline-none placeholder:text-slate-400"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex h-14 items-center gap-2 rounded-[16px] border border-violet-100 bg-white px-5 text-sm font-black text-violet-700 shadow-sm transition-all hover:border-violet-300"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </button>

            <div className="flex h-14 items-center gap-1 rounded-[16px] border border-violet-100 bg-white p-1.5 shadow-sm">
              <button
                onClick={() => setViewMode('grid')}
                className={`rounded-[12px] p-2.5 transition-all ${viewMode === 'grid' ? 'bg-violet-100 text-violet-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <LayoutGrid className="h-5 w-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`rounded-[12px] p-2.5 transition-all ${viewMode === 'list' ? 'bg-violet-100 text-violet-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <LayoutList className="h-5 w-5" />
              </button>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-14 rounded-[16px] border border-violet-100 bg-white px-5 text-sm font-black text-slate-700 shadow-sm outline-none transition-all focus:border-violet-300"
            >
              <option value="recent">Newest</option>
              <option value="name">Name A-Z</option>
              <option value="size">File Size</option>
            </select>
          </div>
        </div>
      </motion.div>

      <motion.div variants={fadeInUp} className="mt-7">
        {renderContent()}
      </motion.div>

      <motion.div
        variants={fadeInUp}
        className="mx-auto mt-10 flex max-w-3xl items-center justify-between rounded-[18px] bg-[linear-gradient(90deg,#f4e8ff_0%,#e9f7ff_100%)] px-7 py-4 shadow-[0_18px_45px_rgba(124,58,237,0.12)]"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-white text-violet-600 shadow-sm">
            <Sparkles className="h-6 w-6 fill-violet-500" />
          </div>
          <div>
            <p className="text-base font-black text-violet-700">Let AI help you learn better</p>
            <p className="text-sm font-medium text-slate-500">Summarize, generate quizzes, flashcards and more!</p>
          </div>
        </div>
        <button className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-violet-600 shadow-sm">
          <Plus className="h-5 w-5 rotate-45" />
        </button>
      </motion.div>

      <AnimatePresence>
        {isUploadModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Modal
              isOpen={isUploadModalOpen}
              onClose={() => setIsUploadModalOpen(false)}
              title="Upload New Document"
            >
              <div className="mb-8 inline-flex items-center gap-4 rounded-3xl bg-gradient-to-r from-violet-50 to-indigo-50 p-5 shadow-lg shadow-violet-100/30">
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-2xl shadow-violet-500/25"
                >
                  <Upload className="h-8 w-8 text-white" strokeWidth={2} />
                </motion.div>
                <div>
                  <p className="text-base font-bold text-slate-900">Add to your library</p>
                  <p className="text-sm text-slate-500 mt-1">PDF, Word, PowerPoint, text, or image</p>
                </div>
              </div>

              <form onSubmit={handleUpload} className="space-y-6">
                <div className="space-y-3">
                  <label className="block text-xs font-black uppercase tracking-widest text-slate-600">
                    Document Title
                  </label>
                  <input
                    type="text"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    required
                    className="w-full rounded-2xl border-2 border-violet-100 bg-white px-5 py-4 text-base font-semibold text-slate-900 placeholder-slate-400 transition-all focus:border-violet-500 focus:outline-none focus:shadow-2xl focus:shadow-violet-100/50"
                    placeholder="e.g., React Interview Prep"
                    autoFocus
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-black uppercase tracking-widest text-slate-600">
                    Document File
                  </label>
                  <div
                    className="relative rounded-2xl border-2 border-dashed border-violet-200 bg-violet-50/30 transition-all duration-300 hover:border-violet-400 hover:bg-violet-50/50"
                  >
                    <input
                      id="file-upload"
                      type="file"
                      className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                      onChange={handleFileChange}
                      accept={SUPPORTED_DOCUMENT_ACCEPT}
                    />
                    <div className="flex flex-col items-center justify-center px-8 py-12">
                      <motion.div
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 3, repeat: Infinity }}
                        className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-100 to-indigo-100 shadow-xl shadow-violet-200/50"
                      >
                        <Upload className="h-10 w-10 text-violet-600" strokeWidth={2} />
                      </motion.div>
                      <p className="mb-2 text-base font-semibold text-slate-700">
                        {uploadFile ? (
                          <span className="text-violet-600">{uploadFile.name}</span>
                        ) : (
                          <>
                            <span className="text-violet-600 font-bold">Click to upload</span> or drag and drop
                          </>
                        )}
                      </p>
                      <p className="text-sm text-slate-500">
                        PDF, Word, PowerPoint, text, or image up to 10MB
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsUploadModalOpen(false)}
                    disabled={uploading}
                    className="flex-1 rounded-2xl border-2 border-violet-200 px-5 py-3.5 text-base font-bold text-slate-600 transition-all hover:border-violet-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="flex-1 rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 px-5 py-3.5 text-base font-bold text-white shadow-2xl shadow-violet-500/30 transition-all hover:shadow-violet-500/40 disabled:opacity-50"
                  >
                    {uploading ? (
                      <span className="flex items-center gap-3">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                          className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white"
                        />
                        Uploading...
                      </span>
                    ) : (
                      "Upload Document"
                    )}
                  </button>
                </div>
              </form>
            </Modal>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isDeleteModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Modal
              isOpen={isDeleteModalOpen}
              onClose={() => setIsDeleteModalOpen(false)}
              title="Confirm Deletion"
            >
              <motion.div
                initial={{ scale: 0.8, rotate: -5 }}
                animate={{ scale: 1, rotate: 0 }}
                className="mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-rose-100 to-red-100 shadow-2xl shadow-rose-200/50"
              >
                <Trash2 className="h-10 w-10 text-rose-600" strokeWidth={2} />
              </motion.div>

              <p className="mb-8 text-base leading-relaxed text-slate-600">
                Are you sure you want to delete{' '}
                <span className="font-black text-slate-900">{selectedDoc?.title}</span>?
                This action cannot be undone.
              </p>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setIsDeleteModalOpen(false)}
                  disabled={deleting}
                  className="flex-1 rounded-2xl border-2 border-slate-200 px-5 py-3.5 text-base font-bold text-slate-600 transition-all hover:border-slate-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDelete}
                  disabled={deleting}
                  className="flex-1 rounded-2xl bg-gradient-to-r from-rose-500 to-red-500 px-5 py-3.5 text-base font-bold text-white shadow-2xl shadow-rose-500/30 transition-all hover:shadow-rose-500/40 disabled:opacity-50"
                >
                  {deleting ? (
                    <span className="flex items-center gap-3">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                        className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white"
                      />
                      Deleting...
                    </span>
                  ) : (
                    "Delete Document"
                  )}
                </button>
              </div>
            </Modal>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default DocumentListPage;
