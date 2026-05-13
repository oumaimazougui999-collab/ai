import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getCommunityDocuments, getSubjects, getTags, toggleLikeDocument } from '../services/communityService';
import { useAuth } from '../context/AuthContext';
import FloatingStudyScene from '../components/common/FloatingStudyScene';
import InteractiveTilt from '../components/common/InteractiveTilt';
import CommunityDocumentCard from '../components/community/CommunityDocumentCard';
import CommunityListItem from '../components/community/CommunityListItem';
import CommunityUploadModal from '../components/community/CommunityUploadModal';
import PopularTagsSidebar from '../components/community/PopularTagsSidebar';
import { Search, Plus, BookOpen, ChevronRight, CheckCircle2, ChevronLeft, ChevronRight as ChevronRightIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import messageService from '../services/messageService';

const Community = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const currentUserId = user?.id || user?._id;
  const [documents, setDocuments] = useState([]);
  const [trendingDocs, setTrendingDocs] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);

  const trendingScrollRef = useRef(null);

  const categoryPills = ['All', 'Study Notes', 'Lecture Notes', 'Past Papers', 'Cheatsheets', 'Books', 'Other'];
  const [activeCategory, setActiveCategory] = useState('All');

  const [filters, setFilters] = useState({ search: '', subject: '', tag: '', sort: 'recent', page: 1 });
  const [pagination, setPagination] = useState({ total: 0, pages: 0 });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const appliedSubject = activeCategory === 'All' ? filters.subject : activeCategory;
      const [docsRes, trendingRes, subjectsRes, tagsRes] = await Promise.all([
        getCommunityDocuments({
          ...filters,
          subject: appliedSubject,
          page: filters.page,
          limit: 10,
          sort: filters.sort === 'recent' ? undefined : filters.sort,
        }),
        getCommunityDocuments({ limit: 8, sort: 'views' }),
        getSubjects(),
        getTags(),
      ]);

      setDocuments(docsRes.data || []);
      setPagination(docsRes.pagination || { total: 0, pages: 0 });
      setTrendingDocs(trendingRes.data || []);
      setSubjects(subjectsRes.data || []);
      setTags(tagsRes.data || []);
    } catch {
      toast.error('Failed to load community data');
    } finally {
      setLoading(false);
    }
  }, [filters, activeCategory]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleLike = async (docId) => {
    if (!user) {
      toast.error('Login required');
      return;
    }

    try {
      await toggleLikeDocument(docId);
      fetchData();
    } catch {
      toast.error('Failed to like document');
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setFilters((prev) => ({ ...prev, page: 1 }));
  };

  const handleMessageUploader = async (documentId) => {
    if (!user) {
      toast.error('Login required');
      return;
    }

    const targetDocument = [...documents, ...trendingDocs].find((item) => item._id === documentId) || null;
    const ownerId =
      typeof targetDocument?.userId === 'string'
        ? targetDocument.userId
        : targetDocument?.userId?._id?.toString?.();

    if (ownerId && ownerId === currentUserId) {
      navigate(`/community/document/${documentId}`);
      toast('This is your document. You can manage the discussion here.');
      return;
    }

    try {
      const response = await messageService.startConversationFromDocument(documentId);
      const conversationId = response.data?._id;

      if (!conversationId) {
        toast.error('Could not open conversation');
        return;
      }

      navigate(`/messages?conversation=${conversationId}`);
    } catch (error) {
      toast.error(error?.error || error?.message || 'Failed to start conversation');
    }
  };

  const handleCategoryPillClick = (category) => {
    setActiveCategory(category);
    setFilters((prev) => ({ ...prev, page: 1 }));
  };

  const handleTagClick = (tag) => {
    setFilters((prev) => ({ ...prev, tag: tag === filters.tag ? '' : tag, page: 1 }));
  };

  const scrollTrending = (direction) => {
    if (trendingScrollRef.current) {
      const scrollAmount = 300;
      trendingScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <div className="mx-auto max-w-[1400px] p-4 lg:p-8">
        <InteractiveTilt className="mb-8" contentClassName="h-full" maxTilt={8} scale={1.015}>
          <div className="relative overflow-hidden rounded-[34px] border border-white/80 bg-[linear-gradient(135deg,#fcfcff_0%,#f4edff_48%,#fff5ef_100%)] px-6 py-7 shadow-[0_24px_60px_rgba(99,102,241,0.12)] md:px-8">
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute left-[-60px] top-[-40px] h-40 w-40 rounded-full bg-violet-200/35 blur-3xl" />
              <div className="absolute right-16 top-4 h-24 w-24 rounded-full bg-sky-200/40 blur-2xl" />
              <div className="absolute bottom-[-40px] right-[-10px] h-36 w-36 rounded-full bg-amber-200/35 blur-3xl" />
            </div>

            <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between" style={{ transform: 'translateZ(24px)', transformStyle: 'preserve-3d' }}>
              <div className="max-w-2xl">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-violet-700 shadow-sm">
                  <BookOpen className="h-4 w-4" />
                  Community Space
                </div>
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-violet-600 p-3 shadow-lg shadow-violet-500/30">
                    <BookOpen className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h1 className="flex items-center gap-2 text-3xl font-black text-slate-800 md:text-4xl">
                      Community Library
                      <span className="text-2xl md:text-3xl">+</span>
                      3D
                    </h1>
                    <p className="mt-2 text-sm text-slate-500 md:text-base">
                      Share, discover, and discuss educational resources with more depth and motion.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-end gap-4">
                <div className="relative hidden h-[170px] w-[260px] lg:block">
                  <FloatingStudyScene className="h-full w-full" />
                </div>
                {user && (
                  <motion.button
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowUpload(true)}
                    className="flex items-center gap-2 rounded-2xl bg-violet-600 px-6 py-3 font-semibold text-white shadow-lg shadow-violet-500/25 transition-colors hover:bg-violet-700"
                  >
                    <Plus className="w-5 h-5" />
                    Share Document
                  </motion.button>
                )}
              </div>
            </div>
          </div>
        </InteractiveTilt>

        <div className="flex flex-col gap-8 xl:flex-row">
          <div className="min-w-0 flex-1">
            <form onSubmit={handleSearch} className="mb-6 flex flex-col gap-4 sm:flex-row">
              <div className="flex flex-1 items-center rounded-2xl border border-slate-200 bg-white px-4 py-1 transition-all focus-within:border-violet-400 focus-within:ring-2 focus-within:ring-violet-100">
                <Search className="w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
                  placeholder="Search documents, subjects, tags..."
                  className="w-full bg-transparent py-2 pl-3 pr-4 text-slate-700 outline-none"
                />
              </div>

              <div className="flex items-center rounded-2xl border border-slate-200 bg-white px-4 py-1 sm:w-48">
                <FilterIcon className="mr-2 h-4 w-4 text-slate-400" />
                <select
                  value={filters.subject}
                  onChange={(event) => setFilters((prev) => ({ ...prev, subject: event.target.value }))}
                  className="w-full cursor-pointer appearance-none bg-transparent py-2 text-sm text-slate-700 outline-none"
                >
                  <option value="">All Categories</option>
                  {subjects.map((subject) => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" className="rounded-2xl bg-violet-600 px-8 py-3 font-medium text-white shadow-sm transition-colors hover:bg-violet-700">
                Search
              </button>
            </form>

            <div className="mb-6 flex items-center gap-3 overflow-x-auto pb-4 scrollbar-hide">
              {categoryPills.map((pill) => (
                <button
                  key={pill}
                  onClick={() => handleCategoryPillClick(pill)}
                  className={`whitespace-nowrap rounded-full border px-5 py-2 text-sm font-medium transition-colors ${
                    activeCategory === pill
                      ? 'border-violet-600 bg-violet-600 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {pill}
                </button>
              ))}
            </div>

            <div className="mb-10">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-800">
                  Trending Now
                </h2>
                <button
                  onClick={() => {
                    setActiveCategory('All');
                    setFilters((prev) => ({ ...prev, sort: 'popular', page: 1, search: '', tag: '' }));
                  }}
                  className="text-sm font-medium text-violet-600 transition-colors hover:text-violet-700"
                >
                  See all
                </button>
              </div>

              <div className="group relative">
                <button
                  onClick={() => scrollTrending('left')}
                  className="absolute -left-4 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-white p-2 text-slate-400 shadow-lg opacity-0 transition-opacity hover:text-violet-600 group-hover:opacity-100 md:block"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div ref={trendingScrollRef} className="flex snap-x gap-5 overflow-x-auto pb-6 scrollbar-hide">
                  {loading ? (
                    [...Array(4)].map((_, index) => (
                      <div key={index} className="min-w-[280px] h-[320px] rounded-3xl border border-slate-100 bg-white p-4 shadow-sm animate-pulse">
                        <div className="mb-4 h-32 rounded-2xl bg-slate-100"></div>
                        <div className="mb-2 h-4 w-3/4 rounded bg-slate-100"></div>
                        <div className="h-4 w-1/2 rounded bg-slate-100"></div>
                      </div>
                    ))
                  ) : (
                    trendingDocs.map((doc) => (
                      <div key={doc._id} className="snap-start shrink-0">
                        <CommunityDocumentCard
                          document={doc}
                          onLike={handleLike}
                          onMessage={handleMessageUploader}
                          currentUserId={currentUserId}
                          onClick={() => navigate(`/community/document/${doc._id}`)}
                        />
                      </div>
                    ))
                  )}
                </div>

                <button
                  onClick={() => scrollTrending('right')}
                  className="absolute -right-4 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-white p-2 text-slate-400 shadow-lg opacity-0 transition-opacity hover:text-violet-600 group-hover:opacity-100 md:block"
                >
                  <ChevronRightIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-800">Recently Shared</h2>
                <button
                  onClick={() => {
                    setActiveCategory('All');
                    setFilters((prev) => ({ ...prev, sort: 'recent', page: 1, search: '', tag: '' }));
                  }}
                  className="text-sm font-medium text-violet-600 transition-colors hover:text-violet-700"
                >
                  See all
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {loading ? (
                  [...Array(5)].map((_, index) => (
                    <div key={index} className="h-20 rounded-2xl border border-slate-100 bg-white shadow-sm animate-pulse"></div>
                  ))
                ) : documents.length === 0 ? (
                  <div className="rounded-3xl border border-slate-100 bg-white py-12 text-center">
                    <p className="text-slate-500">No documents found matching your criteria.</p>
                  </div>
                ) : (
                  documents.map((doc) => (
                    <CommunityListItem
                      key={doc._id}
                      document={doc}
                      onLike={handleLike}
                      onMessage={handleMessageUploader}
                      currentUserId={currentUserId}
                      onClick={() => navigate(`/community/document/${doc._id}`)}
                    />
                  ))
                )}
              </div>

              {pagination.pages > 1 && (
                <div className="mt-8 flex justify-center">
                  <button
                    onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}
                    disabled={filters.page >= pagination.pages}
                    className="flex items-center gap-2 rounded-full border border-slate-200 px-6 py-2.5 font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
                  >
                    Load More
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="w-full shrink-0 xl:w-[320px]">
            <PopularTagsSidebar tags={tags} onTagClick={handleTagClick} selectedTag={filters.tag} />

            <InteractiveTilt className="mt-6" contentClassName="h-full" maxTilt={7} scale={1.015}>
              <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm" style={{ transform: 'translateZ(18px)', transformStyle: 'preserve-3d' }}>
                <h3 className="mb-4 font-bold text-slate-800">Community Guidelines</h3>
                <div className="mb-6 space-y-3">
                  {[
                    'Share quality content',
                    'Respect others',
                    'No spam or promotions',
                    "Give credit where it's due",
                  ].map((guideline) => (
                    <div key={guideline} className="flex items-center gap-3 text-sm text-slate-600">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-violet-500" />
                      <span>{guideline}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => toast('Full guidelines coming soon!', { icon: 'i' })}
                  className="flex items-center gap-1.5 text-sm font-medium text-violet-600 transition-colors hover:text-violet-700"
                >
                  Read full guidelines
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </InteractiveTilt>
          </div>
        </div>
      </div>

      {showUpload && (
        <CommunityUploadModal
          onClose={() => setShowUpload(false)}
          onSuccess={() => {
            setShowUpload(false);
            fetchData();
            toast.success('Document shared successfully!');
          }}
        />
      )}
    </div>
  );
};

const FilterIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
  </svg>
);

export default Community;
