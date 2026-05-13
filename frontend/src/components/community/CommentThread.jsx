import { useState } from 'react';
import { Bot, Heart, Link2, MessageSquare, Reply, Send, Trash2, User } from 'lucide-react';
import moment from 'moment';
import ReactMarkdown from 'react-markdown';

const getUserId = (value) => value?._id || value?.id || value?.toString?.();

const toneClasses = {
  violet: {
    shell: 'border-violet-200 bg-[linear-gradient(135deg,#ffffff_0%,#faf5ff_45%,#f5f3ff_100%)]',
    bubble: 'border-violet-200 bg-white/90',
    replyRail: 'border-violet-100',
    accent: 'text-violet-600 bg-violet-100',
  },
  sky: {
    shell: 'border-sky-200 bg-[linear-gradient(135deg,#ffffff_0%,#f0f9ff_45%,#eef6ff_100%)]',
    bubble: 'border-sky-200 bg-white/90',
    replyRail: 'border-sky-100',
    accent: 'text-sky-600 bg-sky-100',
  },
  emerald: {
    shell: 'border-emerald-200 bg-[linear-gradient(135deg,#ffffff_0%,#ecfdf5_50%,#f0fdf4_100%)]',
    bubble: 'border-emerald-200 bg-white/90',
    replyRail: 'border-emerald-100',
    accent: 'text-emerald-600 bg-emerald-100',
  },
  amber: {
    shell: 'border-amber-200 bg-[linear-gradient(135deg,#ffffff_0%,#fffbeb_50%,#fff7ed_100%)]',
    bubble: 'border-amber-200 bg-white/90',
    replyRail: 'border-amber-100',
    accent: 'text-amber-600 bg-amber-100',
  },
};

const Avatar = ({ profileImage, username, isAIResponse, size = 'md' }) => {
  const sizeClass = size === 'sm' ? 'h-8 w-8' : 'h-11 w-11';
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4.5 w-4.5';

  if (profileImage) {
    return (
      <img
        src={profileImage}
        alt=""
        className={`${sizeClass} rounded-full object-cover ring-2 ring-white shadow-sm`}
      />
    );
  }

  return (
    <div className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full bg-violet-600 text-xs font-black text-white shadow-sm`}>
      {isAIResponse ? <Bot className={iconSize} /> : username?.[0]?.toUpperCase() || <User className={iconSize} />}
    </div>
  );
};

const MessageBubble = ({
  item,
  user,
  onLike,
  onDelete,
  onReply,
  onCopyLink,
  isReply = false,
  tone = 'violet',
  badge,
}) => {
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState('');
  const currentUserId = getUserId(user);
  const authorId = getUserId(item.userId);
  const isCurrentUser = Boolean(currentUserId && authorId === currentUserId);
  const isLiked = item.likes?.some((like) => getUserId(like) === currentUserId);
  const canReply = Boolean(user && !item.isAIResponse && !isReply);
  const canDelete = Boolean(currentUserId && (authorId === currentUserId || user?.role === 'admin'));
  const toneStyle = toneClasses[tone] || toneClasses.violet;

  const handleSubmitReply = async (event) => {
    event.preventDefault();
    const content = replyText.trim();
    if (!content) return;
    await onReply(content);
    setReplyText('');
    setShowReply(false);
  };

  return (
    <div className={`flex gap-3 ${isReply ? 'mt-3' : ''}`}>
      {!isCurrentUser && (
        <Avatar
          profileImage={item.userId?.profileImage}
          username={item.userId?.username}
          isAIResponse={item.isAIResponse}
          size={isReply ? 'sm' : 'md'}
        />
      )}

      <div className="min-w-0 flex-1">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="text-xs font-black text-slate-900">
            {item.isAIResponse ? 'AI Assistant' : item.userId?.username || 'Unknown'}
          </span>
          {badge && !isReply && (
            <span className={`rounded-full px-2 py-0.5 text-[0.65rem] font-black ${toneStyle.accent}`}>
              {badge}
            </span>
          )}
          {item.isAIResponse && (
            <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[0.65rem] font-black text-violet-600">
              AI
            </span>
          )}
          {isCurrentUser && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[0.65rem] font-black text-slate-500">
              you
            </span>
          )}
          <span className="text-xs font-medium text-slate-400">{moment(item.createdAt).fromNow()}</span>
        </div>

        <div
          className={[
            'rounded-[28px] border px-4 py-3 shadow-sm backdrop-blur-sm',
            isCurrentUser
              ? 'border-violet-200 bg-violet-50 text-slate-800'
              : item.isAIResponse
                ? 'border-violet-100 bg-white text-slate-700'
                : `${toneStyle.bubble} text-slate-700`,
          ].join(' ')}
        >
          <div className="prose prose-sm max-w-none text-slate-700">
            <ReactMarkdown>{item.content}</ReactMarkdown>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
          <button
            type="button"
            onClick={() => onLike(item._id)}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold transition-colors ${
              isLiked ? 'bg-rose-50 text-rose-500' : 'text-slate-400 hover:bg-rose-50 hover:text-rose-500'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-500' : ''}`} />
            {item.likes?.length || 0}
          </button>

          {canReply && (
            <button
              type="button"
              onClick={() => setShowReply((value) => !value)}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold text-slate-400 transition-colors hover:bg-violet-50 hover:text-violet-600"
            >
              <Reply className="h-3.5 w-3.5" />
              Reply
            </button>
          )}

          {!isReply && item.replies?.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-500">
              <MessageSquare className="h-3.5 w-3.5" />
              {item.replies.length} answer{item.replies.length === 1 ? '' : 's'}
            </span>
          )}

          {onCopyLink && (
            <button
              type="button"
              onClick={() => onCopyLink(item._id)}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            >
              <Link2 className="h-3.5 w-3.5" />
              Copy link
            </button>
          )}

          {canDelete && (
            <button
              type="button"
              onClick={() => onDelete(item._id)}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          )}
        </div>

        {showReply && (
          <form
            onSubmit={handleSubmitReply}
            className="mt-3 flex w-full items-center gap-2 rounded-[24px] border border-violet-100 bg-white/90 p-2 shadow-sm"
          >
            <input
              type="text"
              value={replyText}
              onChange={(event) => setReplyText(event.target.value)}
              placeholder={`Reply to ${item.userId?.username || 'this message'}...`}
              className="min-w-0 flex-1 rounded-full bg-violet-50/70 px-3 py-2 text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-violet-600 text-white shadow-sm transition-all hover:bg-violet-700 disabled:opacity-50"
              disabled={!replyText.trim()}
              aria-label="Send reply"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

const CommentThread = ({
  comment,
  onLike,
  onDelete,
  onReply,
  onCopyLink,
  user,
  tone = 'violet',
  badge,
  threadId,
  highlighted = false,
}) => {
  const toneStyle = toneClasses[tone] || toneClasses.violet;

  return (
    <article
      id={threadId}
      className={`rounded-[30px] border p-4 shadow-[0_18px_40px_rgba(148,163,184,0.08)] transition-all sm:p-5 ${
        highlighted ? 'ring-2 ring-violet-300 ring-offset-2' : ''
      } ${toneStyle.shell}`}
    >
      <MessageBubble
        item={comment}
        user={user}
        onLike={onLike}
        onDelete={onDelete}
        onReply={onReply}
        onCopyLink={onCopyLink}
        tone={tone}
        badge={badge}
      />

      {comment.replies?.length > 0 && (
        <div className={`mt-4 space-y-3 border-l-2 pl-5 ${toneStyle.replyRail}`}>
          {comment.replies.map((reply) => (
            <MessageBubble
              key={reply._id}
              item={reply}
              user={user}
              onLike={onLike}
              onDelete={onDelete}
              onReply={onReply}
              onCopyLink={onCopyLink}
              isReply
              tone={tone}
            />
          ))}
        </div>
      )}
    </article>
  );
};

export default CommentThread;
