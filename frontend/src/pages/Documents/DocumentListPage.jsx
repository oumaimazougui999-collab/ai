import React, { useState, useEffect, useCallback } from "react";
import { Plus, Upload, Trash2, FileText, Search } from "lucide-react";
import toast from "react-hot-toast";

import documentService from "../../services/documentService";
import adminService from "../../services/adminService";
import Spinner from "../../components/common/Spinner";
import Button from "../../components/common/Button";
import DocumentCard from "../../components/documents/DocumentCard";
import Modal from "../../components/common/Modal";
import { useAuth } from "../../context/AuthContext";
import { getFavoriteDocumentIds, toggleFavoriteDocument } from "../../utils/favoritesStorage";

const SUPPORTED_DOCUMENT_ACCEPT =
  ".pdf,.txt,.md,.csv,.json,.html,.xml,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg,.webp";

const DocumentListPage = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploading, setUploading] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [favoriteIds, setFavoriteIds] = useState([]);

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

    const interval = setInterval(() => {
      fetchDocuments();
    }, 3000);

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

  const filteredDocuments = documents.filter((doc) =>
    doc.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex min-h-[400px] items-center justify-center">
          <Spinner size="lg" />
        </div>
      );
    }

    if (filteredDocuments.length === 0) {
      return (
        <div className="flex items-center justify-center">
          <div className="max-w-md text-center">
            <div className="mx-auto mb-6 inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 shadow-lg shadow-slate-200/50">
              <FileText className="h-10 w-10 text-slate-400" strokeWidth={1.5} />
            </div>
            <h3 className="mb-2 text-xl font-medium tracking-tight text-slate-900">
              {searchQuery
                ? "No documents found"
                : isAdmin
                  ? "No User Documents Yet"
                  : "No Documents Yet"}
            </h3>
            <p className="mb-6 text-sm text-slate-500">
              {searchQuery
                ? `No results for "${searchQuery}"`
                : isAdmin
                  ? "When users upload files, they will appear here."
                  : "Get started by uploading your first study document to begin learning."}
            </p>
            {!isAdmin && !searchQuery && (
              <Button onClick={() => setIsUploadModalOpen(true)}>
                <Plus className="h-4 w-4" strokeWidth={2.5} />
                Upload Document
              </Button>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredDocuments.map((doc) => (
          <DocumentCard
            key={doc._id}
            document={doc}
            onDelete={isAdmin ? undefined : handleDeleteRequest}
            interactive={!isAdmin}
            isFavorite={favoriteIds.includes(doc._id)}
            showFavoriteToggle={!isAdmin}
            onToggleFavorite={handleToggleFavorite}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="page-shell">
      <div className="surface-card animate-fade-soft flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="section-kicker mb-3">Library</p>
          <h1 className="mb-1 text-3xl font-bold tracking-tight text-slate-950">
            {isAdmin ? "All User Documents" : "My Documents"}
          </h1>
          <p className="text-sm text-slate-500">
            {isAdmin
              ? "Browse every uploaded document across the platform."
              : "Manage and organize your learning materials."}
          </p>
        </div>

        {!isAdmin && (
          <Button onClick={() => setIsUploadModalOpen(true)}>
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Upload Document
          </Button>
        )}
      </div>

      <div className="surface-muted animate-fade-soft flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between" style={{ animationDelay: '0.06s' }}>
        <div className="flex flex-1 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <Search className="h-4 w-4 text-slate-400" strokeWidth={2.2} />
          <input
            type="text"
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
          />
        </div>
        <div className="text-sm text-slate-500">{filteredDocuments.length} document{filteredDocuments.length === 1 ? "" : "s"}</div>
      </div>

      {renderContent()}

      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Upload New Document"
      >
        <p className="mb-6 text-sm text-slate-500">
          Add a PDF, Word, PowerPoint, text, or image file to your library
        </p>

        <form onSubmit={handleUpload} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700">
              Document Title
            </label>
            <input
              type="text"
              value={uploadTitle}
              onChange={(e) => setUploadTitle(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium text-slate-900 placeholder-slate-400 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:shadow-lg focus:shadow-indigo-500/10"
              placeholder="e.g., React Interview Prep"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700">
              Document File
            </label>
            <div className="relative rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 transition-all duration-200 hover:border-indigo-400 hover:bg-indigo-50/30">
              <input
                id="file-upload"
                type="file"
                className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                onChange={handleFileChange}
                accept={SUPPORTED_DOCUMENT_ACCEPT}
              />
              <div className="flex flex-col items-center justify-center px-6 py-10">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-100 to-blue-100">
                  <Upload className="h-7 w-7 text-indigo-600" strokeWidth={2} />
                </div>
                <p className="mb-1 text-sm font-medium text-slate-700">
                  {uploadFile ? (
                    <span className="text-indigo-600">{uploadFile.name}</span>
                  ) : (
                    <>
                      <span className="text-indigo-600">Click to upload</span>{" "}
                      or drag and drop
                    </>
                  )}
                </p>
                <p className="text-xs text-slate-500">
                  PDF, Word, PowerPoint, text, or image up to 10MB
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsUploadModalOpen(false)}
              disabled={uploading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={uploading} className="flex-1">
              {uploading ? (
                <span className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Uploading...
                </span>
              ) : (
                "Upload"
              )}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Deletion"
      >
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r from-red-100 to-red-200">
          <Trash2 className="h-6 w-6 text-red-600" strokeWidth={2} />
        </div>

        <p className="mb-6 text-sm text-slate-600">
          Are you sure you want to delete the document{" "}
          <span className="font-semibold text-slate-900">
            {selectedDoc?.title}
          </span>
          ? This action cannot be undone.
        </p>

        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsDeleteModalOpen(false)}
            disabled={deleting}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirmDelete}
            disabled={deleting}
            className="flex-1"
          >
            {deleting ? (
              <span className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Deleting...
              </span>
            ) : (
              "Delete"
            )}
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default DocumentListPage;
