import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Bot,
  CalendarDays,
  ChevronRight,
  FileText,
  Filter,
  FolderOpen,
  Hash,
  Lightbulb,
  Link as LinkIcon,
  PencilLine,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import noteService from '../../services/noteService';
import axiosInstance from '../../utils/axiosInstance';
import MarkdownRenderer from '../../components/common/MarkdownRenderer';
import Spinner from '../../components/common/Spinner';

const PAGE_CATEGORIES = [
  { key: 'All Notes', icon: FileText, color: 'text-violet-500' },
  { key: 'Class Notes', icon: BookOpen, color: 'text-indigo-500' },
  { key: 'Study Plans', icon: CalendarDays, color: 'text-emerald-500' },
  { key: 'Personal', icon: PencilLine, color: 'text-rose-500' },
  { key: 'Ideas', icon: Lightbulb, color: 'text-amber-500' },
  { key: 'Bookmarks', icon: LinkIcon, color: 'text-teal-500' },
  { key: 'Trash', icon: Trash2, color: 'text-slate-500' },
];

const colorMap = {
  default: 'from-white to-slate-50 border-slate-200',
  blue: 'from-blue-50 to-sky-50 border-blue-200',
  green: 'from-emerald-50 to-teal-50 border-emerald-200',
  yellow: 'from-amber-50 to-orange-50 border-amber-200',
  purple: 'from-violet-50 to-fuchsia-50 border-violet-200',
  red: 'from-rose-50 to-pink-50 border-rose-200',
  orange: 'from-orange-50 to-amber-50 border-orange-200',
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.04 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 220, damping: 22 },
  },
};

const shimmerKeyframes = `
  @keyframes float-slow {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
  }
  .float-slow {
    animation: float-slow 5.5s ease-in-out infinite;
  }
`;

const NotesPage = () => {
  const [notes, setNotes] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All Notes');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [newNote, setNewNote] = useState({
    title: '',
    content: '',
    category: 'Class Notes',
    tags: [],
    color: 'default',
  });
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    fetchNotes();
    fetchDocuments();
  }, []);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const response = await noteService.getAllNotes();
      setNotes(response.data || []);
    } catch (error) {
      toast.error('Failed to fetch notes');
    } finally {
      setLoading(false);
    }
  };

  const fetchDocuments = async () => {
    try {
      const response = await axiosInstance.get('/api/documents');
      setDocuments(response.data?.data || []);
    } catch (error) {
      console.error('Failed to fetch documents', error);
    }
  };

  const mappedNotes = useMemo(() => {
    return notes.map((note) => {
      const normalizedCategory = PAGE_CATEGORIES.some((item) => item.key === note.category)
        ? note.category
        : 'Class Notes';
      return { ...note, displayCategory: normalizedCategory };
    });
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return mappedNotes.filter((note) => {
      const matchesCategory =
        selectedCategory === 'All Notes'
          ? true
          : selectedCategory === 'Bookmarks'
            ? Boolean(note.isPinned)
            : selectedCategory === 'Trash'
              ? false
              : note.displayCategory === selectedCategory;

      const lowered = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !lowered ||
        note.title?.toLowerCase().includes(lowered) ||
        note.content?.toLowerCase().includes(lowered) ||
        note.tags?.some((tag) => tag.toLowerCase().includes(lowered));

      return matchesCategory && matchesSearch;
    });
  }, [mappedNotes, searchQuery, selectedCategory]);

  const counts = useMemo(() => {
    return PAGE_CATEGORIES.reduce((acc, category) => {
      if (category.key === 'All Notes') {
        acc[category.key] = mappedNotes.length;
      } else if (category.key === 'Bookmarks') {
        acc[category.key] = mappedNotes.filter((note) => note.isPinned).length;
      } else if (category.key === 'Trash') {
        acc[category.key] = 0;
      } else {
        acc[category.key] = mappedNotes.filter((note) => note.displayCategory === category.key).length;
      }
      return acc;
    }, {});
  }, [mappedNotes]);

  const selectedNote = useMemo(() => {
    if (!filteredNotes.length) return null;
    return filteredNotes.find((note) => note._id === selectedNoteId) || filteredNotes[0];
  }, [filteredNotes, selectedNoteId]);

  useEffect(() => {
    if (!filteredNotes.length) {
      setSelectedNoteId(null);
      setEditing(false);
      return;
    }

    if (!selectedNoteId || !filteredNotes.some((note) => note._id === selectedNoteId)) {
      setSelectedNoteId(filteredNotes[0]._id);
    }
  }, [filteredNotes, selectedNoteId]);

  useEffect(() => {
    if (selectedNote) {
      setDraftTitle(selectedNote.title || '');
      setDraftContent(selectedNote.content || '');
    }
  }, [selectedNote]);

  const addTag = () => {
    const cleaned = tagInput.trim();
    if (!cleaned || newNote.tags.includes(cleaned)) return;
    setNewNote((prev) => ({ ...prev, tags: [...prev.tags, cleaned] }));
    setTagInput('');
  };

  const removeTag = (tagToRemove) => {
    setNewNote((prev) => ({ ...prev, tags: prev.tags.filter((tag) => tag !== tagToRemove) }));
  };

  const handleCreateNote = async () => {
    if (!newNote.title.trim()) {
      toast.error('Please enter a title');
      return;
    }

    try {
      setSaving(true);
      const response = await noteService.createNote({
        ...newNote,
        documentId: selectedDocument?._id || null,
      });
      setNotes((prev) => [response.data, ...prev]);
      setShowCreateModal(false);
      setNewNote({ title: '', content: '', category: 'Class Notes', tags: [], color: 'default' });
      setSelectedDocument(null);
      setTagInput('');
      toast.success('Note created');
    } catch (error) {
      toast.error(error.message || 'Failed to create note');
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateNotes = async () => {
    if (!selectedDocument) {
      toast.error('Please select a document');
      return;
    }

    try {
      setGenerating(true);
      const response = await noteService.generateNotes({
        documentId: selectedDocument._id,
        category: newNote.category,
        tags: newNote.tags,
        topic: newNote.title || undefined,
      });
      setNotes((prev) => [...response.data, ...prev]);
      setShowGenerateModal(false);
      setNewNote({ title: '', content: '', category: 'Class Notes', tags: [], color: 'default' });
      setSelectedDocument(null);
      setTagInput('');
      toast.success(`${response.data.length} notes generated`);
    } catch (error) {
      toast.error(error.message || 'Failed to generate notes');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveNote = async () => {
    if (!selectedNote || !draftTitle.trim()) return;

    try {
      setSaving(true);
      const response = await noteService.updateNote(selectedNote._id, {
        title: draftTitle,
        content: draftContent,
      });
      setNotes((prev) => prev.map((note) => (note._id === response.data._id ? response.data : note)));
      setEditing(false);
      toast.success('Note saved');
    } catch (error) {
      toast.error('Failed to save note');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNote = async () => {
    if (!selectedNote) return;
    if (!window.confirm('Delete this note?')) return;

    try {
      await noteService.deleteNote(selectedNote._id);
      setNotes((prev) => prev.filter((note) => note._id !== selectedNote._id));
      setSelectedNoteId(null);
      setEditing(false);
      toast.success('Note deleted');
    } catch (error) {
      toast.error('Failed to delete note');
    }
  };

  const formatTime = (date) => {
    if (!date) return 'Recently';
    const diff = Date.now() - new Date(date).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  if (loading) {
    return <div className="min-h-screen"><Spinner /></div>;
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <style>{shimmerKeyframes}</style>
      <motion.div
        className="mx-auto max-w-[1500px] px-4 py-4 lg:px-8 lg:py-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants} className="mb-6 flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h1 className="text-[2.7rem] font-bold leading-none text-slate-900">Notes</h1>
            <p className="mt-2 text-base text-slate-500">Organize your ideas and learn better</p>
          </div>

          <div className="flex flex-col gap-4 xl:items-end">
            <div className="flex items-center rounded-[20px] border border-violet-200 bg-white/90 px-5 py-3 shadow-sm">
              <Sparkles className="mr-3 h-5 w-5 text-violet-500" />
              <input
                type="text"
                placeholder="Ask AI anything about your notes..."
                className="w-[360px] max-w-full bg-transparent text-base text-slate-700 outline-none placeholder:text-slate-400"
              />
              <div className="ml-4 flex items-center gap-2">
                <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500">⌘ /</span>
                <button className="rounded-xl bg-violet-600 p-2 text-white shadow-sm">
                  <Sparkles className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                onClick={() => setShowGenerateModal(true)}
                className="inline-flex items-center gap-2 rounded-[16px] border border-violet-200 bg-white px-5 py-3 text-sm font-semibold text-violet-600 shadow-sm transition-colors hover:bg-violet-50"
              >
                <Sparkles className="h-4 w-4" />
                AI Generate
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-2 rounded-[16px] bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(124,58,237,0.22)] transition-colors hover:bg-violet-700"
              >
                <Plus className="h-4 w-4" />
                New Note
              </button>
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="grid min-h-[calc(100vh-220px)] grid-cols-1 gap-4 xl:grid-cols-[240px_320px_minmax(0,1fr)]"
        >
          <section className="flex flex-col rounded-[28px] border border-slate-200 bg-white/90 p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderOpen className="h-5 w-5 text-violet-500" />
                <h2 className="text-[1.55rem] font-bold text-slate-900">Categories</h2>
              </div>
              <button className="text-slate-400 hover:text-violet-600">
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              {PAGE_CATEGORIES.map((category) => {
                const Icon = category.icon;
                const active = selectedCategory === category.key;
                return (
                  <button
                    key={category.key}
                    onClick={() => setSelectedCategory(category.key)}
                    className={`flex w-full items-center justify-between rounded-[16px] px-4 py-3 text-left transition-all ${
                      active
                        ? 'bg-gradient-to-r from-violet-500 to-indigo-600 text-white shadow-[0_12px_24px_rgba(99,102,241,0.18)]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`h-4.5 w-4.5 ${active ? 'text-white' : category.color}`} />
                      <span className="text-[15px] font-medium">{category.key}</span>
                    </div>
                    <span className={`text-sm font-semibold ${active ? 'text-white/80' : 'text-slate-400'}`}>
                      {counts[category.key] || 0}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-auto rounded-[22px] border border-violet-100 bg-[linear-gradient(180deg,#faf8ff_0%,#ffffff_100%)] p-5">
              <p className="text-[1.35rem] font-bold text-slate-900">Smart Tip 💡</p>
              <p className="mt-3 text-sm leading-7 text-slate-500">
                Use AI to summarize, explain and create notes faster.
              </p>
              <button
                onClick={() => setShowGenerateModal(true)}
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-violet-600 transition-colors hover:text-violet-700"
              >
                Try AI Generate
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </section>

          <section className="flex flex-col rounded-[28px] border border-slate-200 bg-white/90 shadow-sm">
            <div className="border-b border-slate-100 p-4">
              <div className="flex items-center gap-3">
                <div className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search notes..."
                    className="w-full rounded-[16px] border border-slate-200 bg-white px-11 py-3 text-sm text-slate-700 shadow-sm outline-none transition-all focus:border-violet-200 focus:ring-2 focus:ring-violet-100"
                  />
                </div>
                <button className="rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-50 hover:text-violet-600">
                  <Filter className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between px-5 py-4">
              <h3 className="text-[1.45rem] font-semibold text-slate-900">Recent</h3>
              <ChevronRight className="h-4 w-4 rotate-90 text-slate-400" />
            </div>

            <div className="custom-scrollbar flex-1 overflow-y-auto px-4 pb-4">
              {filteredNotes.length > 0 ? (
                <div className="space-y-3">
                  {filteredNotes.map((note) => {
                    const selected = selectedNote?._id === note._id;
                    const gradient = colorMap[note.color] || colorMap.default;
                    return (
                      <button
                        key={note._id}
                        onClick={() => {
                          setSelectedNoteId(note._id);
                          setEditing(false);
                        }}
                        className={`w-full rounded-[18px] border bg-gradient-to-br p-4 text-left transition-all ${
                          selected
                            ? `${gradient} shadow-[0_12px_24px_rgba(99,102,241,0.10)]`
                            : 'border-slate-200 bg-white hover:border-violet-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[15px] font-semibold text-slate-900">{note.title}</p>
                            <p className="mt-2 line-clamp-3 text-sm leading-7 text-slate-500">
                              {note.content || 'No content yet'}
                            </p>
                          </div>
                        </div>
                        <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400">
                          <span>{formatTime(note.updatedAt || note.createdAt)}</span>
                          <span className="inline-flex items-center gap-1 text-violet-500">
                            <LinkIcon className="h-3 w-3" />
                            Linked
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex h-full min-h-[520px] flex-col items-center justify-center px-6 text-center">
                  <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-[28px] bg-[linear-gradient(135deg,#f3e8ff_0%,#eef2ff_100%)] text-violet-300">
                    <FileText className="h-10 w-10" />
                  </div>
                  <h3 className="text-[2rem] font-bold text-slate-900">No notes yet</h3>
                  <p className="mt-3 max-w-xs text-base leading-8 text-slate-500">
                    Create your first note or generate one with AI to get started.
                  </p>
                  <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <button
                      onClick={() => setShowCreateModal(true)}
                      className="inline-flex items-center gap-2 rounded-[14px] bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm"
                    >
                      <Plus className="h-4 w-4" />
                      New Note
                    </button>
                    <button
                      onClick={() => setShowGenerateModal(true)}
                      className="inline-flex items-center gap-2 rounded-[14px] border border-violet-200 bg-white px-5 py-3 text-sm font-semibold text-violet-600"
                    >
                      <Sparkles className="h-4 w-4" />
                      AI Generate
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 px-5 py-3 text-sm text-slate-400">
              {filteredNotes.length} notes
            </div>
          </section>

          <section className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-white/90 shadow-sm">
            <AnimatePresence mode="wait">
              {selectedNote ? (
                <motion.div
                  key={selectedNote._id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  className="flex h-full flex-col"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                    <div className="min-w-0">
                      {editing ? (
                        <input
                          value={draftTitle}
                          onChange={(e) => setDraftTitle(e.target.value)}
                          className="w-full rounded-xl border border-violet-200 px-3 py-2 text-xl font-semibold text-slate-900 outline-none focus:ring-2 focus:ring-violet-100"
                        />
                      ) : (
                        <h2 className="truncate text-[1.8rem] font-bold text-slate-900">{selectedNote.title}</h2>
                      )}
                      <p className="mt-1 text-sm text-slate-400">{selectedNote.displayCategory}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      {editing ? (
                        <button
                          onClick={handleSaveNote}
                          disabled={saving}
                          className="inline-flex items-center gap-2 rounded-[14px] bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm"
                        >
                          <Save className="h-4 w-4" />
                          Save
                        </button>
                      ) : (
                        <button
                          onClick={() => setEditing(true)}
                          className="inline-flex items-center gap-2 rounded-[14px] border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700"
                        >
                          <PencilLine className="h-4 w-4" />
                          Edit
                        </button>
                      )}
                      <button
                        onClick={handleDeleteNote}
                        className="inline-flex items-center gap-2 rounded-[14px] border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto px-6 py-8">
                    {editing ? (
                      <textarea
                        value={draftContent}
                        onChange={(e) => setDraftContent(e.target.value)}
                        className="min-h-[520px] w-full resize-none rounded-[20px] border border-slate-200 px-5 py-4 text-base leading-8 text-slate-700 outline-none focus:border-violet-200 focus:ring-2 focus:ring-violet-100"
                      />
                    ) : (
                      <div className="mx-auto max-w-3xl">
                        <div className="prose max-w-none">
                          <MarkdownRenderer content={selectedNote.content || 'No content yet.'} />
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty-workspace"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-full flex-col items-center justify-center px-10 py-12 text-center"
                >
                  <div className="relative mb-8">
                    <div className="absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-100/70 blur-2xl" />
                    <div className="float-slow relative flex h-52 w-72 items-center justify-center">
                      <div className="absolute bottom-0 h-28 w-56 rounded-[28px] bg-gradient-to-br from-violet-100 to-indigo-100 opacity-70" />
                      <div className="absolute left-12 top-4 h-40 w-48 rotate-[-6deg] rounded-[28px] bg-gradient-to-br from-white to-violet-50 shadow-[0_20px_40px_rgba(99,102,241,0.12)]" />
                      <div className="absolute right-14 top-9 h-36 w-44 rotate-[8deg] rounded-[24px] bg-gradient-to-br from-f3e8ff to-white opacity-80 shadow-[0_20px_40px_rgba(168,85,247,0.12)]" />
                      <div className="absolute left-[88px] top-[58px] h-3 w-20 rounded-full bg-violet-200" />
                      <div className="absolute left-[88px] top-[80px] h-3 w-28 rounded-full bg-violet-100" />
                      <div className="absolute left-[88px] top-[102px] h-3 w-24 rounded-full bg-violet-100" />
                      <div className="absolute right-[72px] top-[76px] h-24 w-4 rotate-[12deg] rounded-full bg-gradient-to-b from-violet-500 to-indigo-500" />
                      <div className="absolute right-2 top-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-500 shadow-sm">
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <div className="absolute -right-4 top-24 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-500 shadow-sm">
                        <Lightbulb className="h-5 w-5" />
                      </div>
                      <div className="absolute right-4 bottom-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500 shadow-sm">
                        <FileText className="h-5 w-5" />
                      </div>
                    </div>
                  </div>

                  <h3 className="text-[3rem] font-bold tracking-tight text-slate-900">
                    Your Notes <span className="text-violet-600">Workspace</span>
                  </h3>
                  <p className="mt-5 max-w-2xl text-[1.4rem] leading-10 text-slate-500">
                    Write, organize and enhance your notes with AI to boost your learning.
                  </p>

                  <p className="mt-12 text-[2rem] italic leading-[3.4rem] text-violet-500">
                    Create or open a note
                    <br />
                    to start writing
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {showCreateModal && (
          <NoteModal
            title="New Note"
            onClose={() => setShowCreateModal(false)}
            onConfirm={handleCreateNote}
            confirmLabel={saving ? 'Creating...' : 'Create Note'}
          >
            <ModalFields
              newNote={newNote}
              setNewNote={setNewNote}
              selectedDocument={selectedDocument}
              setSelectedDocument={setSelectedDocument}
              documents={documents}
              tagInput={tagInput}
              setTagInput={setTagInput}
              addTag={addTag}
              removeTag={removeTag}
            />
          </NoteModal>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showGenerateModal && (
          <NoteModal
            title="AI Generate"
            onClose={() => setShowGenerateModal(false)}
            onConfirm={handleGenerateNotes}
            confirmLabel={generating ? 'Generating...' : 'Generate Notes'}
            accent="violet"
          >
            <ModalFields
              newNote={newNote}
              setNewNote={setNewNote}
              selectedDocument={selectedDocument}
              setSelectedDocument={setSelectedDocument}
              documents={documents}
              tagInput={tagInput}
              setTagInput={setTagInput}
              addTag={addTag}
              removeTag={removeTag}
              generateMode
            />
          </NoteModal>
        )}
      </AnimatePresence>
    </div>
  );
};

const NoteModal = ({ title, onClose, onConfirm, confirmLabel, children }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm"
    onClick={onClose}
  >
    <motion.div
      initial={{ scale: 0.94, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.94, opacity: 0, y: 20 }}
      transition={{ type: 'spring', stiffness: 240, damping: 22 }}
      onClick={(e) => e.stopPropagation()}
      className="w-full max-w-2xl rounded-[28px] bg-white p-6 shadow-[0_30px_80px_rgba(15,23,42,0.18)]"
    >
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-[1.7rem] font-bold text-slate-900">{title}</h3>
        <button onClick={onClose} className="rounded-xl p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-600">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="space-y-4">
        {children}
        <button
          onClick={onConfirm}
          className="w-full rounded-[16px] bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-violet-700"
        >
          {confirmLabel}
        </button>
      </div>
    </motion.div>
  </motion.div>
);

const ModalFields = ({
  newNote,
  setNewNote,
  selectedDocument,
  setSelectedDocument,
  documents,
  tagInput,
  setTagInput,
  addTag,
  removeTag,
  generateMode = false,
}) => (
  <>
    <input
      type="text"
      value={newNote.title}
      onChange={(e) => setNewNote((prev) => ({ ...prev, title: e.target.value }))}
      placeholder={generateMode ? 'Optional topic...' : 'Note title'}
      className="w-full rounded-[16px] border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-200 focus:ring-2 focus:ring-violet-100"
    />
    <select
      value={newNote.category}
      onChange={(e) => setNewNote((prev) => ({ ...prev, category: e.target.value }))}
      className="w-full rounded-[16px] border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-200 focus:ring-2 focus:ring-violet-100"
    >
      {PAGE_CATEGORIES.filter((item) => !['All Notes', 'Bookmarks', 'Trash'].includes(item.key)).map((item) => (
        <option key={item.key} value={item.key}>{item.key}</option>
      ))}
    </select>
    <select
      value={selectedDocument?._id || ''}
      onChange={(e) => {
        const doc = documents.find((item) => item._id === e.target.value);
        setSelectedDocument(doc || null);
      }}
      className="w-full rounded-[16px] border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-200 focus:ring-2 focus:ring-violet-100"
    >
      <option value="">Select linked document</option>
      {documents.map((doc) => (
        <option key={doc._id} value={doc._id}>{doc.title}</option>
      ))}
    </select>
    {!generateMode ? (
      <textarea
        value={newNote.content}
        onChange={(e) => setNewNote((prev) => ({ ...prev, content: e.target.value }))}
        placeholder="Write your note..."
        rows={6}
        className="w-full rounded-[16px] border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-200 focus:ring-2 focus:ring-violet-100"
      />
    ) : null}
    <div className="flex gap-2">
      <input
        value={tagInput}
        onChange={(e) => setTagInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            addTag();
          }
        }}
        placeholder="Add tag"
        className="flex-1 rounded-[16px] border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-200 focus:ring-2 focus:ring-violet-100"
      />
      <button onClick={addTag} className="rounded-[16px] border border-violet-200 px-4 py-3 text-sm font-semibold text-violet-600">
        Add
      </button>
    </div>
    {newNote.tags.length ? (
      <div className="flex flex-wrap gap-2">
        {newNote.tags.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-600">
            <Hash className="h-3 w-3" />
            {tag}
            <button onClick={() => removeTag(tag)}>
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
    ) : null}
  </>
);

export default NotesPage;
