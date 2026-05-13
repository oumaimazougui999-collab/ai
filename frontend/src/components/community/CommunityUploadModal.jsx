import { useState } from 'react';
import { X, Upload, FileText, Tag, BookOpen, Sparkles, Image } from 'lucide-react';
import { uploadCommunityDocument } from '../../services/communityService';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const CommunityUploadModal = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({ title: '', description: '', subject: '', tags: '' });
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    if (e.target.name === 'file') setFile(e.target.files[0]);
    else setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleDrop = (e) => { e.preventDefault(); setDragActive(false); if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]); };
  const handleDragOver = (e) => { e.preventDefault(); setDragActive(true); };
  const handleDragLeave = () => setDragActive(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) { toast.error('Please select a file'); return; }
    if (!formData.title) { toast.error('Please provide a title'); return; }
    setLoading(true);
    try {
      const data = new FormData();
      data.append('file', file); data.append('title', formData.title);
      data.append('description', formData.description); data.append('subject', formData.subject); data.append('tags', formData.tags);
      await uploadCommunityDocument(data);
      onSuccess();
    } catch (error) { toast.error('Failed to upload document'); }
    finally { setLoading(false); }
  };

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-violet-900/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
        <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }} onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-3xl max-w-lg w-full p-8 relative shadow-2xl shadow-violet-200/50 border border-violet-100">
          <motion.button whileHover={{ rotate: 90 }} onClick={onClose} className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-6 h-6" />
          </motion.button>

          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/25">
              <Upload className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">Share Document</h2>
              <p className="text-slate-500 text-sm">Share knowledge with the community</p>
            </div>
            <Sparkles className="w-6 h-6 text-amber-400 ml-auto" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
              <label className="block text-sm font-medium text-slate-700 mb-2">File *</label>
              <div onDrop={handleDrop} onDragOver={handleDragOver} onDragLeave={handleDragLeave}
                className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
                  dragActive ? 'border-violet-400 bg-violet-50' : 'border-violet-200 hover:border-violet-300 bg-violet-50/50'
                }`}>
                <input type="file" name="file" onChange={handleChange} accept=".pdf,.doc,.docx,.txt,.ppt,.pptx" className="hidden" id="file-upload" />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center">
                    <FileText className="w-8 h-8 text-violet-500" />
                  </div>
                  {file ? (
                    <p className="text-violet-600 font-medium">{file.name}</p>
                  ) : (
                    <>
                      <p className="text-slate-600 font-medium">Drop your file here or <span className="text-violet-500">browse</span></p>
                      <p className="text-xs text-slate-400 mt-1">PDF, DOC, PPT up to 50MB</p>
                    </>
                  )}
                </label>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
              <label className="block text-sm font-medium text-slate-700 mb-2">Title *</label>
              <input type="text" name="title" value={formData.title} onChange={handleChange} placeholder="Enter document title"
                className="w-full px-4 py-3 bg-white border border-violet-200 rounded-xl text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-violet-400 transition-all" required />
            </motion.div>

            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
              <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
              <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Brief description of the document" rows="3"
                className="w-full px-4 py-3 bg-white border border-violet-200 rounded-xl text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-violet-400 resize-none transition-all" />
            </motion.div>

            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2"><BookOpen className="w-4 h-4 inline mr-1 text-violet-500" />Subject</label>
                <input type="text" name="subject" value={formData.subject} onChange={handleChange} placeholder="e.g., Mathematics"
                  className="w-full px-4 py-3 bg-white border border-violet-200 rounded-xl text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-violet-400 transition-all" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2"><Tag className="w-4 h-4 inline mr-1 text-fuchsia-500" />Tags</label>
                <input type="text" name="tags" value={formData.tags} onChange={handleChange} placeholder="Comma separated"
                  className="w-full px-4 py-3 bg-white border border-violet-200 rounded-xl text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-violet-400 transition-all" />
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="flex gap-3 pt-4">
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="button" onClick={onClose}
                className="flex-1 px-4 py-3 border border-violet-200 text-slate-600 rounded-xl hover:bg-violet-50 transition-colors">
                Cancel
              </motion.button>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={loading}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-violet-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? (
                  <span className="flex items-center justify-center gap-2"><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Uploading...</span>
                ) : (
                  <span className="flex items-center justify-center gap-2"><Upload className="w-5 h-5" /> Share Document</span>
                )}
              </motion.button>
            </motion.div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CommunityUploadModal;
