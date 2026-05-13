import { createElement, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  addComment,
  deleteComment,
  deleteCommunityDocument,
  getComments,
  getCommunityDocumentById,
  likeComment,
  toggleLikeDocument,
} from '../services/communityService';
import { useAuth } from '../context/AuthContext';
import CommentThread from '../components/community/CommentThread';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Eye,
  FileQuestion,
  FileText,
  Filter,
  Heart,
  ImagePlus,
  Lightbulb,
  Link2,
  MessageCircle,
  MessagesSquare,
  MoreHorizontal,
  Paperclip,
  Pin,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import moment from 'moment';
import { BASE_URL } from '../utils/apiPaths';
import documentService from '../services/documentService';

const getFileExtensionLabel = (fileName = '') => {
  const value = fileName.split('.').pop()?.trim();
  return value ? value.toUpperCase() : 'DOC';
};

const channelDefinitions = [
  { id: 'all', label: 'All Discussions', icon: MessagesSquare, color: 'violet' },
  { id: 'main', label: 'Main Discussion', icon: MessageCircle, color: 'violet' },
  { id: 'concepts', label: 'Key Concepts', icon: Lightbulb, color: 'pink' },
  { id: 'methodology', label: 'Methodology', icon: Brain, color: 'sky' },
  { id: 'results', label: 'Results & Analysis', icon: BarChart3, color: 'emerald' },
  { id: 'questions', label: 'Questions', icon: FileQuestion, color: 'amber' },
  { id: 'resources', label: 'Resources', icon: BookOpen, color: 'orange' },
];

const discussionFilters = [
  { id: 'recent', label: 'Most Recent' },
  { id: 'upvoted', label: 'Most Upvoted' },
  { id: 'unanswered', label: 'Unanswered' },
  { id: 'following', label: 'Following' },
];

const threadTones = ['violet', 'sky', 'emerald', 'amber'];

const getUserId = (value) => value?._id || value?.id || value?.toString?.();

const normalizeText = (value = '') => value.toLowerCase().trim();

const getThreadText = (comment) =>
  [
    comment?.content,
    comment?.userId?.username,
    ...(comment?.replies || []).flatMap((reply) => [reply?.content, reply?.userId?.username]),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

const isQuestionThread = (text) =>
  text.includes('?') ||
  /\b(how|why|what|when|where|can|does|could|should|help|explain|clarify)\b/i.test(text);

const getChannelIdFromComment = (comment) => {
  const text = getThreadText(comment);

  if (isQuestionThread(text)) return 'questions';
  if (/\b(resource|reference|chapter|page|link|slide|article|paper|document|source)\b/i.test(text)) return 'resources';
  if (/\b(method|methodology|approach|model|framework|experiment|procedure|step)\b/i.test(text)) return 'methodology';
  if (/\b(result|analysis|data|evidence|finding|metric|outcome|performance)\b/i.test(text)) return 'results';
  if (/\b(concept|idea|summary|hypothesis|theory|definition|key point|main point)\b/i.test(text)) return 'concepts';

  return 'main';
};

const isThreadFollowed = (comment, currentUserId) => {
  if (!currentUserId) return false;

  if (getUserId(comment.userId) === currentUserId) return true;
  if (comment.likes?.some((like) => getUserId(like) === currentUserId)) return true;

  return (comment.replies || []).some((reply) => {
    if (getUserId(reply.userId) === currentUserId) return true;
    return reply.likes?.some((like) => getUserId(like) === currentUserId);
  });
};

const updateLikedCollection = (likes = [], userId, shouldInclude) => {
  if (!userId) return likes;

  const normalizedLikes = likes
    .map((like) => {
      if (typeof like === 'string') return like;
      return getUserId(like);
    })
    .filter(Boolean)
    .filter((likeId, index, values) => values.indexOf(likeId) === index)
    .filter((likeId) => likeId !== userId);

  return shouldInclude ? [...normalizedLikes, userId] : normalizedLikes;
};

const formatFileSize = (value = 0) => {
  if (!value) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const unitIndex = Math.min(Math.floor(Math.log(value) / Math.log(1024)), units.length - 1);
  const size = value / 1024 ** unitIndex;
  return `${size >= 10 || unitIndex === 0 ? Math.round(size) : size.toFixed(1)} ${units[unitIndex]}`;
};

const trimText = (value = '', max = 160) => {
  if (value.length <= max) return value;
  return `${value.slice(0, max).trim()}...`;
};

const copyText = async (value, successMessage) => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
    } else {
      const textarea = globalThis.document.createElement('textarea');
      textarea.value = value;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      globalThis.document.body.appendChild(textarea);
      textarea.select();
      globalThis.document.execCommand('copy');
      globalThis.document.body.removeChild(textarea);
    }
    toast.success(successMessage);
  } catch {
    toast.error('Unable to copy right now');
  }
};

const CommunityDocumentDetail = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const composerRef = useRef(null);
  const followStorageKey = `community-following-${id}`;
  const isLibraryRoute = location.pathname.startsWith('/documents/');
  const isCommunityDocument = !isLibraryRoute;

  const [documentData, setDocumentData] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeChannel, setActiveChannel] = useState('all');
  const [discussionFilter, setDiscussionFilter] = useState('recent');
  const [discussionSearch, setDiscussionSearch] = useState('');
  const [summaryExpanded, setSummaryExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [highlightedThreadId, setHighlightedThreadId] = useState('');

  const fetchDocument = useCallback(async () => {
    setLoading(true);
    try {
      if (isLibraryRoute) {
        const res = await documentService.getDocumentById(id);
        const libraryDocument = res?.data || null;

        if (!libraryDocument) {
          toast.error('Document not found');
          navigate('/documents');
          return;
        }

        setDocumentData({
          ...libraryDocument,
          userId: {
            _id: user?._id || user?.id || libraryDocument.userId,
            username: user?.username || 'You',
            profileImage: user?.profileImage || '',
          },
          subject: libraryDocument.subject || 'My library',
          tags:
            libraryDocument.tags?.length
              ? libraryDocument.tags
              : [getFileExtensionLabel(libraryDocument.fileName), 'Private'],
          description: libraryDocument.description || '',
          likes: [],
          views: 0,
        });
        return;
      }

      const res = await getCommunityDocumentById(id);
      setDocumentData(res.data);
    } catch {
      toast.error(isLibraryRoute ? 'Document not found' : 'Discussion not found');
      navigate(isLibraryRoute ? '/documents' : '/community');
    } finally {
      setLoading(false);
    }
  }, [id, isLibraryRoute, navigate, user?._id, user?.id, user?.profileImage, user?.username]);

  const fetchComments = useCallback(async () => {
    if (!isCommunityDocument) {
      setComments([]);
      return;
    }

    try {
      const res = await getComments(id);
      setComments(res.data || []);
    } catch {
      toast.error('Failed to load discussion');
    }
  }, [id, isCommunityDocument]);

  useEffect(() => {
    fetchDocument();
    fetchComments();
  }, [fetchComments, fetchDocument]);

  useEffect(() => {
    if (!isCommunityDocument) {
      setIsFollowing(false);
      return;
    }

    setIsFollowing(localStorage.getItem(followStorageKey) === 'true');
  }, [followStorageKey, isCommunityDocument]);

  useEffect(() => {
    if (!comments.length || !globalThis.location?.hash) return;

    const targetId = globalThis.location.hash.replace('#', '');
    const node = globalThis.document.getElementById(targetId);

    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedThreadId(targetId);
      const timeoutId = globalThis.setTimeout(() => setHighlightedThreadId(''), 2200);
      return () => globalThis.clearTimeout(timeoutId);
    }

    return undefined;
  }, [comments]);

  const currentUserId = user?.id || user?._id;
  const isOwner = Boolean(user && getUserId(documentData?.userId) === currentUserId);
  const isLiked = documentData?.likes?.some((like) => getUserId(like) === currentUserId);
  const totalReplies = comments.reduce((sum, comment) => sum + (comment.replies?.length || 0), 0);
  const totalMessages = comments.length + totalReplies;
  const lastActivity = comments[0]?.createdAt || documentData?.createdAt;
  const documentTags = useMemo(() => {
    const allTags = [documentData?.subject, ...(documentData?.tags || [])].filter(Boolean);
    return allTags.filter((tag, index) => allTags.indexOf(tag) === index);
  }, [documentData]);

  const documentSummary = useMemo(() => {
    const summarySource = documentData?.description?.trim() || documentData?.extractedText?.trim() || '';
    if (!summarySource) {
      return isCommunityDocument
        ? 'Start the conversation with a quick recap, a question, or the main idea students should focus on.'
        : 'Review this document, open the file, and use it as your study workspace.';
    }
    return summarySource;
  }, [documentData, isCommunityDocument]);

  const channelCounts = useMemo(() => {
    const counts = Object.fromEntries(channelDefinitions.map((channel) => [channel.id, 0]));
    counts.all = comments.length;

    comments.forEach((comment) => {
      const channelId = getChannelIdFromComment(comment);
      counts[channelId] = (counts[channelId] || 0) + 1;
    });

    return counts;
  }, [comments]);

  const activeLearners = useMemo(() => {
    const learners = new Map();

    if (documentData?.userId) {
      learners.set(getUserId(documentData.userId), {
        username: documentData.userId.username || 'Author',
        profileImage: documentData.userId.profileImage,
      });
    }

    comments.forEach((comment) => {
      if (comment.userId) {
        learners.set(getUserId(comment.userId), {
          username: comment.userId.username || 'Student',
          profileImage: comment.userId.profileImage,
        });
      }

      comment.replies?.forEach((reply) => {
        if (reply.userId) {
          learners.set(getUserId(reply.userId), {
            username: reply.userId.username || 'Student',
            profileImage: reply.userId.profileImage,
          });
        }
      });
    });

    return [...learners.values()].slice(0, 8);
  }, [comments, documentData]);

  const visibleComments = useMemo(() => {
    const searchTerm = normalizeText(discussionSearch);
    let nextComments = [...comments];

    if (activeChannel !== 'all') {
      nextComments = nextComments.filter((comment) => getChannelIdFromComment(comment) === activeChannel);
    }

    if (searchTerm) {
      nextComments = nextComments.filter((comment) => getThreadText(comment).includes(searchTerm));
    }

    if (discussionFilter === 'unanswered') {
      nextComments = nextComments.filter((comment) => (comment.replies?.length || 0) === 0);
    }

    if (discussionFilter === 'following') {
      nextComments = nextComments.filter((comment) => isThreadFollowed(comment, currentUserId));
    }

    nextComments.sort((a, b) => {
      if (discussionFilter === 'upvoted') {
        const scoreA = (a.likes?.length || 0) * 10 + (a.replies?.length || 0);
        const scoreB = (b.likes?.length || 0) * 10 + (b.replies?.length || 0);
        return scoreB - scoreA || new Date(b.createdAt) - new Date(a.createdAt);
      }

      if (discussionFilter === 'unanswered') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }

      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return nextComments;
  }, [activeChannel, comments, currentUserId, discussionFilter, discussionSearch]);

  const relatedDiscussions = useMemo(() => {
    return [...comments]
      .sort((a, b) => {
        const scoreA = (a.replies?.length || 0) * 5 + (a.likes?.length || 0);
        const scoreB = (b.replies?.length || 0) * 5 + (b.likes?.length || 0);
        return scoreB - scoreA;
      })
      .slice(0, 3);
  }, [comments]);

  const featuredThread = useMemo(() => {
    return [...comments].sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0))[0] || null;
  }, [comments]);

  const selectedChannel = channelDefinitions.find((channel) => channel.id === activeChannel) || channelDefinitions[0];
  const shareUrl = globalThis.location?.href || `${globalThis.location?.origin || ''}/community/document/${id}`;
  const apiBaseUrl = import.meta.env.VITE_API_URL || BASE_URL;
  const docLink = documentData?.filePath?.startsWith('http') ? documentData.filePath : `${apiBaseUrl}${documentData?.filePath || ''}`;

  const focusComposer = () => {
    composerRef.current?.focus();
  };

  const scrollToThread = (threadId) => {
    const domId = `discussion-thread-${threadId}`;
    const node = globalThis.document.getElementById(domId);

    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedThreadId(domId);
      globalThis.setTimeout(() => setHighlightedThreadId(''), 2200);
    }
  };

  const handleLike = async () => {
    if (!isCommunityDocument) return;

    if (!user) {
      toast.error('Login required');
      return;
    }

    try {
      const response = await toggleLikeDocument(id);
      const nextLikedState = response.data?.isLiked;

      setDocumentData((current) =>
        current
          ? {
              ...current,
              likes: updateLikedCollection(current.likes, currentUserId, nextLikedState),
            }
          : current,
      );

      toast.success(nextLikedState ? 'Discussion saved' : 'Removed from saved');
    } catch {
      toast.error('Failed to update saved state');
    }
  };

  const handleComment = async (event) => {
    event.preventDefault();

    if (!isCommunityDocument) {
      toast('Share this document in Community to start discussion here.');
      return;
    }

    if (!user) {
      toast.error('Login required');
      return;
    }

    if (!commentText.trim()) return;

    setSubmitting(true);
    try {
      await addComment(id, { content: commentText.trim() });
      setCommentText('');
      await fetchComments();
      toast.success('Posted to discussion');
    } catch {
      toast.error('Failed to post');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (parentCommentId, content) => {
    if (!isCommunityDocument) {
      toast('Replies are available for community documents.');
      return;
    }

    if (!user) {
      toast.error('Login required');
      return;
    }

    try {
      await addComment(id, { content, parentComment: parentCommentId });
      await fetchComments();
      toast.success('Reply posted');
    } catch {
      toast.error('Failed to reply');
    }
  };

  const handleLikeComment = async (commentId) => {
    if (!isCommunityDocument) return;

    if (!user) {
      toast.error('Login required');
      return;
    }

    try {
      await likeComment(commentId);
      await fetchComments();
    } catch {
      toast.error('Failed to react');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!isCommunityDocument) return;

    if (!window.confirm('Delete this message?')) return;

    try {
      await deleteComment(commentId);
      await fetchComments();
      toast.success('Message deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleDeleteDocument = async () => {
    if (!isCommunityDocument) return;

    if (!window.confirm('Delete this discussion document?')) return;

    try {
      await deleteCommunityDocument(id);
      toast.success('Discussion deleted');
      navigate('/community');
    } catch {
      toast.error('Failed to delete discussion');
    }
  };

  const handleToolInsert = (type) => {
    const templates = {
      image: 'Image note:\n- Describe the diagram or screenshot here.\n- Mention the page number if possible.\n',
      file: 'Reference:\n- File or chapter:\n- Page number:\n- Why it matters:\n',
      poll: 'Quick poll:\n1. Option A\n2. Option B\n3. Option C\n',
    };

    setCommentText((current) => {
      const prefix = current.trim() ? `${current.trim()}\n\n` : '';
      return `${prefix}${templates[type]}`;
    });

    focusComposer();
    toast.success(`${type === 'poll' ? 'Poll' : 'Template'} added to your post`);
  };

  const handleToggleFollow = () => {
    if (!isCommunityDocument) return;

    const nextValue = !isFollowing;
    setIsFollowing(nextValue);
    localStorage.setItem(followStorageKey, String(nextValue));
    toast.success(nextValue ? 'Following this discussion' : 'Unfollowed this discussion');
  };

  const handleMenuAction = async (action) => {
    setMenuOpen(false);

    if (action === 'copy-link') {
      await copyText(shareUrl, 'Discussion link copied');
      return;
    }

    if (action === 'copy-document') {
      await copyText(docLink, 'Document link copied');
      return;
    }

    if (action === 'jump-to-post') {
      focusComposer();
      return;
    }

    if (action === 'refresh') {
      await fetchComments();
      toast.success('Discussion refreshed');
    }
  };

  const handleCopyThreadLink = async (threadId) => {
    const domId = `discussion-thread-${threadId}`;
    await copyText(`${shareUrl.split('#')[0]}#${domId}`, 'Thread link copied');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-11 w-11 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  if (!documentData) return null;

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#f7f4ff_0%,#fbfcff_45%,#fff8f3_100%)] pb-10 text-slate-900">
      <div className="mx-auto max-w-[1520px] px-3 py-4 sm:px-5 lg:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(isLibraryRoute ? '/documents' : '/community')}
              className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-bold text-violet-700 shadow-sm ring-1 ring-violet-100 backdrop-blur transition hover:bg-white"
            >
              <ArrowLeft className="h-4 w-4" />
              {isLibraryRoute ? 'Back to Documents' : 'Back to Community'}
            </button>
            <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-black text-violet-700">
              {isCommunityDocument ? (isFollowing ? 'Following' : 'In Discussion') : 'Study Space'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex min-w-[260px] items-center gap-2 rounded-full bg-white/90 px-4 py-2.5 shadow-sm ring-1 ring-slate-200 backdrop-blur sm:min-w-[320px]">
              <Search className="h-4 w-4 text-violet-400" />
              <input
                type="text"
                value={discussionSearch}
                onChange={(event) => setDiscussionSearch(event.target.value)}
                placeholder={isCommunityDocument ? 'Search discussions...' : 'Search this page...'}
                className="w-full bg-transparent text-sm font-medium text-slate-700 outline-none placeholder:text-slate-400"
              />
            </label>

            {isCommunityDocument && (
              <button
                type="button"
                onClick={handleToggleFollow}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-black shadow-sm transition ${
                  isFollowing
                    ? 'bg-violet-600 text-white'
                    : 'bg-white/90 text-violet-700 ring-1 ring-violet-100 hover:bg-white'
                }`}
              >
                <Heart className={`h-4 w-4 ${isFollowing ? 'fill-white' : ''}`} />
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            )}

            <button
              type="button"
              onClick={() => copyText(shareUrl, 'Discussion link copied')}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-sm ring-1 ring-slate-200 transition hover:bg-white"
              aria-label="Share discussion"
            >
              <Share2 className="h-4 w-4" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((value) => !value)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-sm ring-1 ring-slate-200 transition hover:bg-white"
                aria-label="More actions"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-14 z-20 w-52 rounded-3xl border border-slate-200 bg-white p-2 shadow-[0_18px_40px_rgba(15,23,42,0.12)]">
                  {[
                    { id: 'copy-link', label: isCommunityDocument ? 'Copy discussion link' : 'Copy page link' },
                    { id: 'copy-document', label: 'Copy document link' },
                    { id: 'jump-to-post', label: 'Jump to post box' },
                    ...(isCommunityDocument ? [{ id: 'refresh', label: 'Refresh discussion' }] : []),
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleMenuAction(item.id)}
                      className="flex w-full items-center rounded-2xl px-3 py-2 text-left text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[250px_minmax(0,1fr)_320px]">
          <aside className="space-y-4">
            <section className="rounded-[30px] border border-white/80 bg-white/80 p-4 shadow-[0_18px_40px_rgba(148,163,184,0.08)] backdrop-blur">
              <h2 className="mb-4 text-lg font-black text-slate-900">
                {isCommunityDocument ? 'Discussion Channels' : 'Study Sections'}
              </h2>

              <div className="space-y-2">
                {channelDefinitions.map((channel) => (
                  <SidebarButton
                    key={channel.id}
                    icon={channel.icon}
                    label={channel.label}
                    count={channelCounts[channel.id] || 0}
                    active={activeChannel === channel.id}
                    color={channel.color}
                    onClick={() => setActiveChannel(channel.id)}
                  />
                ))}
              </div>
            </section>

            <section className="rounded-[30px] border border-white/80 bg-white/80 p-4 shadow-[0_18px_40px_rgba(148,163,184,0.08)] backdrop-blur">
              <div className="mb-4 flex items-center gap-2">
                <Filter className="h-4 w-4 text-violet-500" />
                <h2 className="text-lg font-black text-slate-900">Filters</h2>
              </div>

              <div className="space-y-2">
                {discussionFilters.map((filter) => (
                  <FilterButton
                    key={filter.id}
                    label={filter.label}
                    active={discussionFilter === filter.id}
                    onClick={() => setDiscussionFilter(filter.id)}
                  />
                ))}
              </div>
            </section>

            <section className="rounded-[30px] border border-white/80 bg-white/80 p-4 shadow-[0_18px_40px_rgba(148,163,184,0.08)] backdrop-blur">
              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-violet-500" />
                <h2 className="text-lg font-black text-slate-900">Room Pulse</h2>
              </div>

              <div className="space-y-3">
                <MetricRow icon={Users} label="Active now" value={Math.max(activeLearners.length, 1)} />
                <MetricRow icon={MessageCircle} label="Posts" value={totalMessages} />
                <MetricRow icon={Eye} label="Views" value={documentData.views || 0} />
                <MetricRow icon={Heart} label="Saves" value={documentData.likes?.length || 0} />
              </div>
            </section>
          </aside>

          <main className="min-w-0 space-y-5">
            <section className="overflow-hidden rounded-[34px] border border-white/80 bg-white/80 shadow-[0_20px_50px_rgba(148,163,184,0.1)] backdrop-blur">
              <div className="bg-[linear-gradient(135deg,rgba(255,255,255,0.95)_0%,rgba(245,243,255,0.95)_50%,rgba(255,241,242,0.95)_100%)] px-5 py-5 sm:px-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1 text-xs font-black text-violet-700">
                        <span className="h-2 w-2 rounded-full bg-violet-500" />
                        {selectedChannel.label}
                      </span>
                      <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-slate-500 ring-1 ring-slate-200">
                        <Clock3 className="h-3.5 w-3.5" />
                        Updated {moment(lastActivity).fromNow()}
                      </span>
                    </div>

                    <h1 className="text-2xl font-black leading-tight text-slate-950 sm:text-3xl">
                      {documentData.title}
                    </h1>

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-500">
                      <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 ring-1 ring-slate-200">
                        <FileText className="h-4 w-4 text-violet-500" />
                        {documentData.fileName || 'Shared file'}
                      </span>
                      <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 ring-1 ring-slate-200">
                        {formatFileSize(documentData.fileSize)}
                      </span>
                    </div>

                    <p className="mt-4 max-w-4xl text-sm font-medium leading-6 text-slate-600 sm:text-base">
                      {trimText(documentSummary, 240)}
                    </p>
                  </div>

                  {isCommunityDocument && (
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={handleLike}
                        className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-black shadow-sm transition ${
                          isLiked
                            ? 'bg-rose-500 text-white'
                            : 'bg-white/90 text-slate-700 ring-1 ring-slate-200 hover:bg-white'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isLiked ? 'fill-white' : ''}`} />
                        {documentData.likes?.length || 0}
                      </button>

                      {(isOwner || user?.role === 'admin') && (
                        <button
                          type="button"
                          onClick={handleDeleteDocument}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-rose-500 shadow-sm ring-1 ring-rose-100 transition hover:bg-rose-50"
                          aria-label="Delete discussion"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <MiniStat
                    icon={isCommunityDocument ? Users : FileText}
                    label={isCommunityDocument ? 'Participants' : 'Document'}
                    value={isCommunityDocument ? `${Math.max(activeLearners.length, 1)} online` : '1 shared resource'}
                  />
                  <MiniStat
                    icon={isCommunityDocument ? MessageCircle : BookOpen}
                    label={isCommunityDocument ? 'Conversation' : 'Flashcards'}
                    value={isCommunityDocument ? `${totalMessages} messages` : `${documentData.flashcardCount || 0} sets`}
                  />
                  <MiniStat
                    icon={isCommunityDocument ? (featuredThread ? CheckCircle2 : Sparkles) : BarChart3}
                    label={isCommunityDocument ? 'Best signal' : 'Quizzes'}
                    value={
                      isCommunityDocument
                        ? featuredThread
                          ? `${featuredThread.replies?.length || 0} replies on top thread`
                          : 'Start the first thread'
                        : `${documentData.quizCount || 0} available`
                    }
                  />
                </div>
              </div>
            </section>

            <section className="rounded-[34px] border border-white/80 bg-white/80 p-4 shadow-[0_20px_50px_rgba(148,163,184,0.1)] backdrop-blur sm:p-5">
              <div className="rounded-[30px] border border-violet-100 bg-[linear-gradient(135deg,rgba(243,232,255,0.72)_0%,rgba(255,255,255,0.95)_55%,rgba(255,237,243,0.88)_100%)] p-4 shadow-sm sm:p-5">
                <div className="flex items-start gap-3">
                  {user?.profileImage ? (
                    <img src={user.profileImage} alt="" className="h-11 w-11 rounded-full object-cover ring-2 ring-white shadow-sm" />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-600 text-sm font-black text-white shadow-sm">
                      {user?.username?.[0]?.toUpperCase() || 'U'}
                    </div>
                  )}

                  <form onSubmit={handleComment} className="min-w-0 flex-1">
                    <textarea
                      ref={composerRef}
                      value={commentText}
                      onChange={(event) => setCommentText(event.target.value)}
                      placeholder={
                        isCommunityDocument
                          ? `Ask a question or start a ${selectedChannel.label.toLowerCase()}...`
                          : 'Write a note about this document or share it to the community to start discussion.'
                      }
                      rows={3}
                      maxLength={1000}
                      disabled={!isCommunityDocument}
                      className="w-full resize-none rounded-[24px] bg-white/85 px-4 py-3 text-sm font-medium leading-6 text-slate-800 shadow-inner outline-none placeholder:text-slate-400"
                    />

                    <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex flex-wrap gap-2">
                        <ToolButton icon={ImagePlus} label="Add Image" onClick={() => handleToolInsert('image')} disabled={!isCommunityDocument} />
                        <ToolButton icon={Paperclip} label="Add File" onClick={() => handleToolInsert('file')} disabled={!isCommunityDocument} />
                        <ToolButton icon={BarChart3} label="Poll" onClick={() => handleToolInsert('poll')} disabled={!isCommunityDocument} />
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-bold text-slate-400">{commentText.length} / 1000</span>
                        <button
                          type="submit"
                          disabled={!isCommunityDocument || submitting || !commentText.trim()}
                          className="inline-flex items-center gap-2 rounded-full bg-violet-600 px-5 py-2.5 text-sm font-black text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Send className="h-4 w-4" />
                          {!isCommunityDocument ? 'Community only' : submitting ? 'Posting...' : 'Post'}
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              {visibleComments.length > 0 ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                    <div>
                      <h2 className="text-lg font-black text-slate-900">
                        {isCommunityDocument ? 'Discussion Feed' : 'Study Overview'}
                      </h2>
                      <p className="mt-1 text-sm font-medium text-slate-500">
                        {isCommunityDocument
                          ? `Showing ${visibleComments.length} thread${visibleComments.length === 1 ? '' : 's'} in ${selectedChannel.label.toLowerCase()}.`
                          : 'Quick view of your document workspace and study status.'}
                      </p>
                    </div>
                    <span className="rounded-full bg-white/90 px-3 py-1.5 text-xs font-black text-slate-500 ring-1 ring-slate-200">
                      {discussionFilters.find((filter) => filter.id === discussionFilter)?.label}
                    </span>
                  </div>

                  {visibleComments.map((comment, index) => {
                    const threadId = `discussion-thread-${comment._id}`;
                    const badge = comment.replies?.length
                      ? 'Answered'
                      : getChannelIdFromComment(comment) === 'questions'
                        ? 'Open question'
                        : 'New';

                    return (
                      <CommentThread
                        key={comment._id}
                        threadId={threadId}
                        highlighted={highlightedThreadId === threadId}
                        comment={comment}
                        tone={threadTones[index % threadTones.length]}
                        badge={badge}
                        onLike={handleLikeComment}
                        onDelete={handleDeleteComment}
                        onReply={(content) => handleReply(comment._id, content)}
                        onCopyLink={handleCopyThreadLink}
                        user={user}
                      />
                    );
                  })}
                </>
              ) : (
                <div className="rounded-[34px] border border-dashed border-slate-300 bg-white/80 px-6 py-16 text-center shadow-sm">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                    <MessagesSquare className="h-7 w-7" />
                  </div>
                  <h3 className="mt-5 text-xl font-black text-slate-900">
                    {isCommunityDocument ? 'No threads match this view' : 'This document opens in study mode'}
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm font-medium leading-6 text-slate-500">
                    {isCommunityDocument
                      ? 'Try a different channel, clear the search, or write the first post to start this discussion.'
                      : 'Use this page as your document overview. Share it to the community if you want comments and discussion here.'}
                  </p>
                  {isCommunityDocument && (
                    <button
                      type="button"
                      onClick={focusComposer}
                      className="mt-5 rounded-full bg-violet-600 px-5 py-2.5 text-sm font-black text-white transition hover:bg-violet-700"
                    >
                      Start a post
                    </button>
                  )}
                </div>
              )}
            </section>
          </main>

          <aside className="space-y-4">
            <section className="rounded-[30px] border border-white/80 bg-white/85 p-4 shadow-[0_18px_40px_rgba(148,163,184,0.08)] backdrop-blur">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-slate-900">About this Document</h2>
                  <p className="text-xs font-semibold text-slate-400">
                    {isCommunityDocument ? 'Shared by' : 'Owned by'} {documentData.userId?.username || 'Unknown'}
                  </p>
                </div>
                <a
                  href={docLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-black text-violet-600 transition hover:text-violet-700"
                >
                  {isLibraryRoute ? 'Open File' : 'View Document'}
                </a>
              </div>

              <div className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-black text-slate-900">{documentData.fileName || documentData.title}</p>
                    <p className="text-xs font-semibold text-slate-400">
                      Uploaded {moment(documentData.createdAt).fromNow()} - {formatFileSize(documentData.fileSize)}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-sm font-black text-slate-900">Document Summary</p>
                  <p className="mt-2 text-sm font-medium leading-6 text-slate-600">
                    {summaryExpanded ? documentSummary : trimText(documentSummary, 220)}
                  </p>
                  {documentSummary.length > 220 && (
                    <button
                      type="button"
                      onClick={() => setSummaryExpanded((value) => !value)}
                      className="mt-2 text-sm font-black text-violet-600 transition hover:text-violet-700"
                    >
                      {summaryExpanded ? 'Show less' : 'Show more'}
                    </button>
                  )}
                </div>

                {documentTags.length > 0 && (
                  <div className="mt-4">
                    <p className="mb-2 text-sm font-black text-slate-900">Tags</p>
                    <div className="flex flex-wrap gap-2">
                      {documentTags.slice(0, 6).map((tag) => (
                        <span key={tag} className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-black text-violet-600">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-[30px] border border-white/80 bg-white/85 p-4 shadow-[0_18px_40px_rgba(148,163,184,0.08)] backdrop-blur">
              <div className="mb-4 flex items-center gap-2">
                <Users className="h-4 w-4 text-emerald-500" />
                <h2 className="text-lg font-black text-slate-900">Active Participants</h2>
              </div>

              <div className="space-y-3">
                {activeLearners.length > 0 ? (
                  activeLearners.map((learner) => <ParticipantRow key={learner.username} learner={learner} />)
                ) : (
                  <ParticipantRow learner={{ username: documentData.userId?.username || 'Room host' }} />
                )}
              </div>
            </section>

            <section className="rounded-[30px] border border-white/80 bg-white/85 p-4 shadow-[0_18px_40px_rgba(148,163,184,0.08)] backdrop-blur">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Pin className="h-4 w-4 text-violet-500" />
                  <h2 className="text-lg font-black text-slate-900">Related Discussions</h2>
                </div>
                <span className="text-xs font-black text-slate-400">{relatedDiscussions.length}</span>
              </div>

              <div className="space-y-3">
                {relatedDiscussions.length > 0 ? (
                  relatedDiscussions.map((comment) => (
                    <button
                      key={comment._id}
                      type="button"
                      onClick={() => scrollToThread(comment._id)}
                      className="flex w-full items-start justify-between gap-3 rounded-[24px] border border-slate-200 bg-white px-3 py-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-black text-slate-900">{trimText(comment.content, 62)}</p>
                        <p className="mt-1 text-xs font-semibold text-slate-400">
                          {comment.replies?.length || 0} replies - {comment.likes?.length || 0} likes
                        </p>
                      </div>
                      <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    </button>
                  ))
                ) : (
                  <p className="text-sm font-medium text-slate-500">Once people start posting, the strongest threads will appear here.</p>
                )}
              </div>
            </section>

            <section className="rounded-[30px] border border-white/80 bg-white/85 p-4 shadow-[0_18px_40px_rgba(148,163,184,0.08)] backdrop-blur">
              <div className="mb-4 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                <h2 className="text-lg font-black text-slate-900">Community Guidelines</h2>
              </div>

              <div className="space-y-3">
                {['Be respectful and kind', 'Stay on topic', 'No spam or promotions', 'Help others learn and grow'].map((item) => (
                  <div key={item} className="flex items-center gap-3 text-sm font-semibold text-slate-600">
                    <CheckCircle2 className="h-4 w-4 text-violet-500" />
                    {item}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => copyText(shareUrl, 'Share link copied for your classmates')}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-violet-50 px-4 py-2 text-sm font-black text-violet-600 transition hover:bg-violet-100"
              >
                <Link2 className="h-4 w-4" />
                Copy share link
              </button>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
};

const SidebarButton = ({ icon, label, count, active, color, onClick }) => {
  const iconMap = {
    violet: 'bg-violet-100 text-violet-600',
    pink: 'bg-pink-100 text-pink-600',
    sky: 'bg-sky-100 text-sky-600',
    emerald: 'bg-emerald-100 text-emerald-600',
    amber: 'bg-amber-100 text-amber-600',
    orange: 'bg-orange-100 text-orange-600',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-3 rounded-[22px] px-3 py-3 text-left transition ${
        active
          ? 'bg-[linear-gradient(135deg,rgba(139,92,246,0.14)_0%,rgba(236,233,254,0.95)_100%)] ring-1 ring-violet-100'
          : 'hover:bg-slate-50'
      }`}
    >
      <div className="flex items-center gap-3">
        <span className={`flex h-8 w-8 items-center justify-center rounded-full ${iconMap[color]}`}>
          {createElement(icon, { className: 'h-4 w-4' })}
        </span>
        <span className="text-sm font-bold text-slate-700">{label}</span>
      </div>
      <span className={`text-sm font-black ${active ? 'text-violet-700' : 'text-slate-400'}`}>{count}</span>
    </button>
  );
};

const FilterButton = ({ label, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex w-full items-center justify-between rounded-[22px] px-3 py-3 text-left text-sm font-bold transition ${
      active
        ? 'bg-[linear-gradient(135deg,rgba(139,92,246,0.12)_0%,rgba(255,255,255,0.98)_100%)] text-violet-700 ring-1 ring-violet-100'
        : 'text-slate-600 hover:bg-slate-50'
    }`}
  >
    {label}
    {active && <CheckCircle2 className="h-4 w-4" />}
  </button>
);

const MetricRow = ({ icon, label, value }) => (
  <div className="flex items-center justify-between gap-3">
    <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
      {createElement(icon, { className: 'h-4 w-4 text-slate-400' })}
      {label}
    </div>
    <span className="text-sm font-black text-slate-900">{value}</span>
  </div>
);

const MiniStat = ({ icon, label, value }) => (
  <div className="rounded-[24px] border border-white/80 bg-white/80 px-4 py-3 shadow-sm">
    <div className="flex items-center gap-2 text-sm font-black text-slate-600">
      {createElement(icon, { className: 'h-4 w-4 text-violet-500' })}
      {label}
    </div>
    <p className="mt-2 text-sm font-semibold text-slate-500">{value}</p>
  </div>
);

const ToolButton = ({ icon, label, onClick, disabled = false }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/85 px-3 py-2 text-xs font-black text-violet-700 shadow-sm transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
  >
    {createElement(icon, { className: 'h-4 w-4' })}
    {label}
  </button>
);

const ParticipantRow = ({ learner }) => (
  <div className="flex items-center gap-3 rounded-[22px] bg-white px-3 py-2.5 shadow-sm ring-1 ring-slate-100">
    {learner.profileImage ? (
      <img src={learner.profileImage} alt="" className="h-9 w-9 rounded-full object-cover" />
    ) : (
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-xs font-black text-violet-600">
        {learner.username?.[0]?.toUpperCase() || 'S'}
      </div>
    )}

    <div className="min-w-0 flex-1">
      <p className="truncate text-sm font-black text-slate-900">{learner.username || 'Student'}</p>
      <p className="text-xs font-semibold text-slate-400">in discussion</p>
    </div>

    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
  </div>
);

export default CommunityDocumentDetail;
