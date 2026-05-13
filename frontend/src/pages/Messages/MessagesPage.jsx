import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ChevronRight,
  ExternalLink,
  FileText,
  Heart,
  Info,
  Link2,
  MessageCircle,
  MessagesSquare,
  Paperclip,
  Plus,
  Search,
  Send,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import moment from 'moment';
import toast from 'react-hot-toast';
import messageService from '../../services/messageService';
import { useAuth } from '../../context/AuthContext';
import { BASE_URL } from '../../utils/apiPaths';

const filters = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'documents', label: 'Documents' },
  { id: 'recent', label: 'Recent' },
];

const getId = (value) => value?._id || value?.id || value?.toString?.();

const copyText = async (value, successMessage) => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    toast.success(successMessage);
  } catch {
    toast.error('Unable to copy right now');
  }
};

const formatResourceTime = (value) => {
  if (!value) return 'Just now';
  return moment(value).fromNow();
};

const MessagesPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const currentUserId = user?.id || user?._id;
  const requestedConversationId = searchParams.get('conversation') || '';

  const [conversations, setConversations] = useState([]);
  const [selectedConversationId, setSelectedConversationId] = useState(requestedConversationId);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [conversationSearch, setConversationSearch] = useState('');
  const [messageSearch, setMessageSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [composerText, setComposerText] = useState('');
  const [sending, setSending] = useState(false);
  const [showDetails, setShowDetails] = useState(true);
  const [showPinnedBanner, setShowPinnedBanner] = useState(true);

  const fetchConversations = useCallback(async () => {
    setLoadingList(true);
    try {
      const response = await messageService.getConversations();
      const nextConversations = response.data || [];
      setConversations(nextConversations);

      const nextSelectedId =
        requestedConversationId && nextConversations.some((item) => item._id === requestedConversationId)
          ? requestedConversationId
          : selectedConversationId && nextConversations.some((item) => item._id === selectedConversationId)
            ? selectedConversationId
            : nextConversations[0]?._id || '';

      setSelectedConversationId(nextSelectedId);
    } catch (error) {
      toast.error(error.message || 'Failed to load messages');
    } finally {
      setLoadingList(false);
    }
  }, [requestedConversationId, selectedConversationId]);

  const fetchConversationDetail = useCallback(async (conversationId) => {
    if (!conversationId) {
      setSelectedDetail(null);
      return;
    }

    setLoadingDetail(true);
    try {
      const response = await messageService.getConversation(conversationId);
      setSelectedDetail(response.data);
      setConversations((current) =>
        current.map((conversation) =>
          conversation._id === conversationId
            ? { ...conversation, unreadCount: 0 }
            : conversation
        )
      );
    } catch (error) {
      toast.error(error.message || 'Failed to load conversation');
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (requestedConversationId && requestedConversationId !== selectedConversationId) {
      setSelectedConversationId(requestedConversationId);
    }
  }, [requestedConversationId, selectedConversationId]);

  useEffect(() => {
    if (selectedConversationId) {
      setSearchParams({ conversation: selectedConversationId }, { replace: true });
      fetchConversationDetail(selectedConversationId);
    }
  }, [fetchConversationDetail, selectedConversationId, setSearchParams]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      fetchConversations();
      if (selectedConversationId) {
        fetchConversationDetail(selectedConversationId);
      }
    }, 30000);

    return () => window.clearInterval(intervalId);
  }, [fetchConversationDetail, fetchConversations, selectedConversationId]);

  const filteredConversations = useMemo(() => {
    const search = conversationSearch.trim().toLowerCase();
    const sevenDaysAgo = moment().subtract(7, 'days');

    return conversations.filter((conversation) => {
      if (activeFilter === 'unread' && !conversation.unreadCount) return false;
      if (activeFilter === 'documents' && !conversation.document) return false;
      if (activeFilter === 'recent' && !moment(conversation.lastMessageAt).isAfter(sevenDaysAgo)) return false;

      if (!search) return true;

      const haystack = [
        conversation.otherParticipant?.username,
        conversation.lastMessage,
        conversation.document?.title,
        conversation.document?.subject,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(search);
    });
  }, [activeFilter, conversationSearch, conversations]);

  const displayedMessages = useMemo(() => {
    const messages = selectedDetail?.messages || [];
    const search = messageSearch.trim().toLowerCase();

    if (!search) return messages;

    return messages.filter((message) => {
      const haystack = [message.content, message.senderId?.username].filter(Boolean).join(' ').toLowerCase();
      return haystack.includes(search);
    });
  }, [messageSearch, selectedDetail]);

  const selectedConversation = useMemo(() => {
    return conversations.find((conversation) => conversation._id === selectedConversationId) || null;
  }, [conversations, selectedConversationId]);

  const selectedDocument = selectedDetail?.conversation?.document || selectedConversation?.document || null;
  const otherParticipant =
    selectedDetail?.conversation?.otherParticipant || selectedConversation?.otherParticipant || null;
  const documentUrl = selectedDocument?.filePath
    ? selectedDocument.filePath.startsWith('http')
      ? selectedDocument.filePath
      : `${import.meta.env.VITE_API_URL || BASE_URL}${selectedDocument.filePath}`
    : '';
  const communityUrl = selectedDocument ? `/community/document/${selectedDocument._id}` : '/community';

  const handleSelectConversation = (conversationId) => {
    setSelectedConversationId(conversationId);
    setMessageSearch('');
    setComposerText('');
    setShowPinnedBanner(true);
  };

  const handleSendMessage = async (event) => {
    event.preventDefault();

    if (!selectedConversationId || !composerText.trim()) return;

    setSending(true);
    try {
      const response = await messageService.sendMessage(selectedConversationId, {
        content: composerText.trim(),
      });

      const createdMessage = response.data;
      setSelectedDetail((current) =>
        current
          ? {
              ...current,
              messages: [...current.messages, createdMessage],
            }
          : current
      );

      setConversations((current) =>
        current
          .map((conversation) =>
            conversation._id === selectedConversationId
              ? {
                  ...conversation,
                  lastMessage: createdMessage.content,
                  lastMessageAt: createdMessage.createdAt,
                  unreadCount: 0,
                }
              : conversation
          )
          .sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt))
      );

      setComposerText('');
    } catch (error) {
      toast.error(error.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleLikeMessage = async (messageId) => {
    try {
      const response = await messageService.toggleLikeMessage(messageId);
      const { isLiked } = response.data || {};

      setSelectedDetail((current) => {
        if (!current) return current;

        return {
          ...current,
          messages: current.messages.map((message) => {
            if (message._id !== messageId) return message;

            const normalizedLikes = (message.likes || [])
              .map((like) => (typeof like === 'string' ? like : getId(like)))
              .filter(Boolean)
              .filter((likeId) => likeId !== currentUserId);

            return {
              ...message,
              likes: isLiked ? [...normalizedLikes, currentUserId] : normalizedLikes,
            };
          }),
        };
      });
    } catch (error) {
      toast.error(error.message || 'Failed to react to message');
    }
  };

  const handleStartFromCommunity = () => {
    navigate('/community');
    toast('Open a document to message its uploader.');
  };

  if (loadingList && !conversations.length) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="h-11 w-11 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#f7f4ff_0%,#fbfcff_55%,#fff8f3_100%)]">
      <div className="mx-auto max-w-[1520px] px-2 py-2 sm:px-3 lg:px-4">
        <div className="mb-5">
          <h1 className="text-3xl font-black text-slate-900">Messages</h1>
          <p className="mt-1 text-sm font-medium text-slate-500">Connect, discuss and learn together</p>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[290px_minmax(0,1fr)_320px]">
          <aside className="rounded-[30px] border border-white/80 bg-white/85 p-4 shadow-[0_18px_40px_rgba(148,163,184,0.08)] backdrop-blur">
            <div className="mb-4 flex items-center gap-3">
              <label className="flex flex-1 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={conversationSearch}
                  onChange={(event) => setConversationSearch(event.target.value)}
                  placeholder="Search messages..."
                  className="w-full bg-transparent text-sm font-medium text-slate-700 outline-none placeholder:text-slate-400"
                />
              </label>
              <button
                type="button"
                onClick={handleStartFromCommunity}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-violet-600 text-white shadow-sm transition hover:bg-violet-700"
                aria-label="Start a new conversation"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveFilter(filter.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-black transition ${
                    activeFilter === filter.id
                      ? 'bg-violet-100 text-violet-700'
                      : 'text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {filteredConversations.length > 0 ? (
                filteredConversations.map((conversation) => (
                  <ConversationListItem
                    key={conversation._id}
                    conversation={conversation}
                    active={conversation._id === selectedConversationId}
                    onClick={() => handleSelectConversation(conversation._id)}
                  />
                ))
              ) : (
                <div className="rounded-[24px] border border-dashed border-slate-200 px-4 py-10 text-center">
                  <p className="text-sm font-black text-slate-900">No conversations yet</p>
                  <p className="mt-2 text-sm font-medium text-slate-500">
                    Open a community document and message the uploader to start chatting.
                  </p>
                </div>
              )}
            </div>
          </aside>

          <section className="min-w-0 rounded-[30px] border border-white/80 bg-white/85 p-4 shadow-[0_18px_40px_rgba(148,163,184,0.08)] backdrop-blur sm:p-5">
            {selectedConversation ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <Avatar profileImage={otherParticipant?.profileImage} username={otherParticipant?.username} />
                    <div>
                      <p className="text-lg font-black text-slate-900">
                        {otherParticipant?.username || 'Conversation'}
                      </p>
                      <p className="text-sm font-medium text-slate-500">
                        {selectedDocument?.title || 'Direct conversation'} {otherParticipant ? '- Online' : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <IconActionButton
                      icon={Search}
                      label="Search in chat"
                      onClick={() => {
                        const next = messageSearch ? '' : otherParticipant?.username || selectedDocument?.title || '';
                        setMessageSearch(next);
                      }}
                    />
                    <IconActionButton
                      icon={FileText}
                      label="Open document"
                      onClick={() => {
                        if (documentUrl) {
                          window.open(documentUrl, '_blank', 'noopener,noreferrer');
                        } else {
                          toast.error('No document linked to this conversation');
                        }
                      }}
                    />
                    <IconActionButton
                      icon={MessageCircle}
                      label="Open discussion"
                      onClick={() => navigate(communityUrl)}
                    />
                    <IconActionButton
                      icon={Info}
                      label={showDetails ? 'Hide details' : 'Show details'}
                      onClick={() => setShowDetails((value) => !value)}
                    />
                  </div>
                </div>

                {showPinnedBanner && selectedDocument && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-[linear-gradient(135deg,rgba(243,232,255,0.75)_0%,rgba(255,255,255,0.98)_100%)] px-4 py-3">
                    <div>
                      <p className="text-xs font-black text-violet-600">Pinned document context</p>
                      <p className="text-sm font-semibold text-slate-700">
                        {selectedDocument.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (documentUrl) {
                            window.open(documentUrl, '_blank', 'noopener,noreferrer');
                          }
                        }}
                        className="rounded-full bg-white px-3 py-1.5 text-sm font-black text-violet-600 shadow-sm"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowPinnedBanner(false)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-white"
                        aria-label="Dismiss pinned context"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {messageSearch && (
                  <div className="mt-4">
                    <label className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
                      <Search className="h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={messageSearch}
                        onChange={(event) => setMessageSearch(event.target.value)}
                        placeholder="Search inside this chat..."
                        className="w-full bg-transparent text-sm font-medium text-slate-700 outline-none placeholder:text-slate-400"
                      />
                    </label>
                  </div>
                )}

                <div className="mt-5 min-h-[460px] space-y-4">
                  {loadingDetail ? (
                    <div className="flex min-h-[360px] items-center justify-center">
                      <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
                    </div>
                  ) : displayedMessages.length > 0 ? (
                    displayedMessages.map((message, index) => {
                      const previousMessage = displayedMessages[index - 1];
                      const showDateBadge =
                        !previousMessage ||
                        !moment(previousMessage.createdAt).isSame(message.createdAt, 'day');

                      return (
                        <div key={message._id}>
                          {showDateBadge && (
                            <div className="mb-4 flex justify-center">
                              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-500">
                                {moment(message.createdAt).calendar(null, {
                                  sameDay: '[Today]',
                                  lastDay: '[Yesterday]',
                                  lastWeek: 'dddd',
                                  sameElse: 'MMM D',
                                })}
                              </span>
                            </div>
                          )}
                          <MessageBubble
                            message={message}
                            currentUserId={currentUserId}
                            onLike={() => handleLikeMessage(message._id)}
                            otherParticipantId={getId(otherParticipant)}
                          />
                        </div>
                      );
                    })
                  ) : (
                    <div className="flex min-h-[360px] flex-col items-center justify-center rounded-[28px] border border-dashed border-slate-200 bg-slate-50/70 px-6 text-center">
                      <MessagesSquare className="h-10 w-10 text-violet-500" />
                      <h2 className="mt-4 text-xl font-black text-slate-900">Start the conversation</h2>
                      <p className="mt-2 max-w-md text-sm font-medium leading-6 text-slate-500">
                        Ask about the document, request help, or thank the uploader for sharing it.
                      </p>
                    </div>
                  )}
                </div>

                <form onSubmit={handleSendMessage} className="mt-5 rounded-[28px] border border-slate-200 bg-white p-3 shadow-sm">
                  <textarea
                    value={composerText}
                    onChange={(event) => setComposerText(event.target.value)}
                    placeholder="Type a message..."
                    rows={3}
                    maxLength={2000}
                    className="w-full resize-none bg-transparent px-2 py-2 text-sm font-medium text-slate-700 outline-none placeholder:text-slate-400"
                  />
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (selectedDocument?.title) {
                            setComposerText((current) =>
                              `${current.trim()}${current.trim() ? '\n\n' : ''}Attached resource: ${selectedDocument.title}`
                            );
                          } else {
                            toast.error('No linked document to attach');
                          }
                        }}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200"
                        aria-label="Attach linked document reference"
                      >
                        <Paperclip className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (selectedDocument) {
                            setComposerText((current) =>
                              `${current.trim()}${current.trim() ? '\n\n' : ''}About "${selectedDocument.title}": `
                            );
                          }
                        }}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200"
                        aria-label="Insert document reference"
                      >
                        <Link2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-slate-400">{composerText.length} / 2000</span>
                      <button
                        type="submit"
                        disabled={sending || !composerText.trim()}
                        className="inline-flex items-center gap-2 rounded-full bg-violet-600 px-5 py-2.5 text-sm font-black text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Send className="h-4 w-4" />
                        {sending ? 'Sending...' : 'Send'}
                      </button>
                    </div>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex min-h-[70vh] flex-col items-center justify-center rounded-[30px] border border-dashed border-slate-200 bg-slate-50/60 px-6 text-center">
                <MessagesSquare className="h-12 w-12 text-violet-500" />
                <h2 className="mt-4 text-2xl font-black text-slate-900">No conversation selected</h2>
                <p className="mt-2 max-w-md text-sm font-medium leading-6 text-slate-500">
                  Choose a conversation from the left, or open a community document and message its uploader.
                </p>
                <button
                  type="button"
                  onClick={handleStartFromCommunity}
                  className="mt-5 rounded-full bg-violet-600 px-5 py-2.5 text-sm font-black text-white transition hover:bg-violet-700"
                >
                  Go to Community
                </button>
              </div>
            )}
          </section>

          <aside className={`space-y-4 ${showDetails ? '' : 'hidden xl:block xl:opacity-50'}`}>
            <section className="rounded-[30px] border border-white/80 bg-white/85 p-4 shadow-[0_18px_40px_rgba(148,163,184,0.08)] backdrop-blur">
              <h2 className="text-lg font-black text-slate-900">About this conversation</h2>

              {otherParticipant ? (
                <div className="mt-4 flex items-center gap-3 rounded-[24px] border border-slate-200 bg-white p-3 shadow-sm">
                  <Avatar profileImage={otherParticipant.profileImage} username={otherParticipant.username} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-black text-slate-900">{otherParticipant.username}</p>
                    <p className="text-sm font-medium text-slate-500">
                      {selectedDocument?.subject || 'Document discussion'}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-sm font-medium text-slate-500">Open a conversation to see details.</p>
              )}

              <div className="mt-4 space-y-2">
                <SidebarLinkRow
                  icon={Users}
                  label="Members"
                  value="2 participants"
                  onClick={() => toast('This conversation is between you and the uploader.')}
                />
                <SidebarLinkRow
                  icon={MessagesSquare}
                  label="Open discussion"
                  value={selectedDocument ? 'Go to community thread' : 'No linked discussion'}
                  onClick={() => navigate(communityUrl)}
                />
                <SidebarLinkRow
                  icon={Link2}
                  label="Copy share link"
                  value="Copy this conversation URL"
                  onClick={() => copyText(window.location.href, 'Conversation link copied')}
                />
              </div>
            </section>

            <section className="rounded-[30px] border border-white/80 bg-white/85 p-4 shadow-[0_18px_40px_rgba(148,163,184,0.08)] backdrop-blur">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-black text-slate-900">Shared Resource</h2>
                {selectedDocument && (
                  <button
                    type="button"
                    onClick={() => window.open(documentUrl, '_blank', 'noopener,noreferrer')}
                    className="text-sm font-black text-violet-600 transition hover:text-violet-700"
                  >
                    View
                  </button>
                )}
              </div>

              {selectedDocument ? (
                <div className="mt-4 rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-black text-slate-900">{selectedDocument.title}</p>
                      <p className="text-xs font-semibold text-slate-400">
                        Uploaded {formatResourceTime(selectedDocument.createdAt)}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm font-medium leading-6 text-slate-500">
                    {selectedDocument.description || 'This conversation started from the linked community document.'}
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-sm font-medium text-slate-500">No document is linked to this conversation.</p>
              )}
            </section>

            <section className="rounded-[30px] border border-white/80 bg-white/85 p-4 shadow-[0_18px_40px_rgba(148,163,184,0.08)] backdrop-blur">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-black text-slate-900">Quick Actions</h2>
                <Sparkles className="h-4 w-4 text-violet-500" />
              </div>

              <div className="mt-4 space-y-2">
                <QuickActionButton
                  icon={ExternalLink}
                  label="Open linked document"
                  onClick={() => {
                    if (documentUrl) {
                      window.open(documentUrl, '_blank', 'noopener,noreferrer');
                    } else {
                      toast.error('No document linked to this conversation');
                    }
                  }}
                />
                <QuickActionButton
                  icon={MessageCircle}
                  label="Go to community discussion"
                  onClick={() => navigate(communityUrl)}
                />
                <QuickActionButton
                  icon={Plus}
                  label="Start another conversation"
                  onClick={handleStartFromCommunity}
                />
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
};

const ConversationListItem = ({ conversation, active, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-start gap-3 rounded-[24px] px-3 py-3 text-left transition ${
        active
          ? 'bg-[linear-gradient(135deg,rgba(139,92,246,0.12)_0%,rgba(255,255,255,0.98)_100%)] ring-1 ring-violet-100'
          : 'hover:bg-slate-50'
      }`}
    >
      <Avatar
        profileImage={conversation.otherParticipant?.profileImage}
        username={conversation.otherParticipant?.username}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate text-sm font-black text-slate-900">
            {conversation.otherParticipant?.username || 'Conversation'}
          </p>
          <span className="shrink-0 text-[11px] font-semibold text-slate-400">
            {conversation.lastMessageAt ? moment(conversation.lastMessageAt).format('h:mm A') : ''}
          </span>
        </div>
        <p className="truncate text-xs font-semibold text-slate-500">
          {conversation.document?.title || 'Direct message'}
        </p>
        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="line-clamp-2 text-xs font-medium leading-5 text-slate-500">
            {conversation.lastMessage || 'No messages yet'}
          </p>
          {conversation.unreadCount > 0 && (
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-violet-600 px-1 text-[11px] font-black text-white">
              {conversation.unreadCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
};

const Avatar = ({ profileImage, username }) => {
  if (profileImage) {
    return <img src={profileImage} alt="" className="h-11 w-11 rounded-full object-cover shadow-sm" />;
  }

  return (
    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-100 text-sm font-black text-violet-600 shadow-sm">
      {username?.[0]?.toUpperCase() || 'U'}
    </div>
  );
};

const IconActionButton = ({ icon, label, onClick }) => {
  const Icon = icon;

  return (
    <button
    type="button"
    onClick={onClick}
    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-violet-600"
    aria-label={label}
    title={label}
  >
    <Icon className="h-4 w-4" />
  </button>
  );
};

const MessageBubble = ({ message, currentUserId, onLike, otherParticipantId }) => {
  const isCurrentUser = getId(message.senderId) === currentUserId;
  const isLiked = (message.likes || []).some((like) => getId(like) === currentUserId);
  const seenByOther = otherParticipantId
    ? (message.readBy || []).some((reader) => getId(reader) === otherParticipantId)
    : false;

  return (
    <div className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[78%] ${isCurrentUser ? 'items-end' : 'items-start'} flex flex-col`}>
        {!isCurrentUser && (
          <div className="mb-1 flex items-center gap-2">
            <Avatar profileImage={message.senderId?.profileImage} username={message.senderId?.username} />
            <div>
              <p className="text-xs font-black text-slate-700">{message.senderId?.username}</p>
              <p className="text-[11px] font-semibold text-slate-400">{moment(message.createdAt).format('h:mm A')}</p>
            </div>
          </div>
        )}

        <div
          className={`rounded-[26px] px-4 py-3 shadow-sm ${
            isCurrentUser
              ? 'bg-[linear-gradient(135deg,#ede9fe_0%,#f5f3ff_100%)] text-slate-800'
              : 'border border-slate-200 bg-white text-slate-700'
          }`}
        >
          <p className="whitespace-pre-wrap text-sm font-medium leading-6">{message.content}</p>
        </div>

        <div className={`mt-2 flex items-center gap-3 ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
          <button
            type="button"
            onClick={onLike}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-black transition ${
              isLiked ? 'bg-rose-50 text-rose-500' : 'text-slate-400 hover:bg-rose-50 hover:text-rose-500'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-500' : ''}`} />
            {(message.likes || []).length}
          </button>

          {isCurrentUser && (
            <span className="text-[11px] font-semibold text-slate-400">
              {moment(message.createdAt).format('h:mm A')} {seenByOther ? '- Seen' : '- Sent'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

const SidebarLinkRow = ({ icon, label, value, onClick }) => {
  const Icon = icon;

  return (
    <button
    type="button"
    onClick={onClick}
    className="flex w-full items-center justify-between rounded-[22px] px-3 py-3 text-left transition hover:bg-slate-50"
  >
    <div className="flex items-center gap-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <p className="text-sm font-black text-slate-900">{label}</p>
        <p className="text-xs font-medium text-slate-400">{value}</p>
      </div>
    </div>
    <ChevronRight className="h-4 w-4 text-slate-400" />
  </button>
  );
};

const QuickActionButton = ({ icon, label, onClick }) => {
  const Icon = icon;

  return (
    <button
    type="button"
    onClick={onClick}
    className="flex w-full items-center gap-3 rounded-[22px] bg-white px-3 py-3 text-left text-sm font-black text-slate-700 shadow-sm ring-1 ring-slate-100 transition hover:-translate-y-0.5 hover:ring-violet-100"
  >
    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-violet-600">
      <Icon className="h-4 w-4" />
    </span>
    {label}
  </button>
  );
};

export default MessagesPage;
