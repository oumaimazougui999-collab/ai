import { MessageCircle, Heart, Eye, MessageSquare, MoreVertical, FileText } from 'lucide-react';
import moment from 'moment';
import InteractiveTilt from '../common/InteractiveTilt';

const CommunityDocumentCard = ({ document, onLike, onMessage, onClick, currentUserId }) => {
  const handleLike = (e) => { e.stopPropagation(); onLike(document._id); };
  const handleViewDetails = (e) => { e.stopPropagation(); onClick?.(); };
  const handleMessage = (e) => {
    e.stopPropagation();
    onMessage?.(document._id);
  };

  const getStyleForDocument = () => {
    const palettes = [
      { gradient: 'from-[#a78bfa] to-[#8b5cf6]', text: 'text-[#8b5cf6]', bg: 'bg-[#8b5cf6]' }, // Purple
      { gradient: 'from-[#f472b6] to-[#ec4899]', text: 'text-[#ec4899]', bg: 'bg-[#ec4899]' }, // Pink
      { gradient: 'from-[#60a5fa] to-[#3b82f6]', text: 'text-[#3b82f6]', bg: 'bg-[#3b82f6]' }, // Blue
      { gradient: 'from-[#34d399] to-[#10b981]', text: 'text-[#10b981]', bg: 'bg-[#10b981]' }, // Green
      { gradient: 'from-[#fbbf24] to-[#f59e0b]', text: 'text-[#f59e0b]', bg: 'bg-[#f59e0b]' }, // Orange/Amber
      { gradient: 'from-[#fb7185] to-[#e11d48]', text: 'text-[#e11d48]', bg: 'bg-[#e11d48]' }, // Rose
    ];
    
    // Use the last character of the MongoDB ID to pick a consistent color
    const charCode = document._id ? document._id.charCodeAt(document._id.length - 1) : 0;
    return palettes[charCode % palettes.length];
  };

  const style = getStyleForDocument();
  const ownerId =
    typeof document.userId === 'string' ? document.userId : document.userId?._id?.toString?.();
  const isOwner = Boolean(currentUserId && ownerId === currentUserId);
  const isLiked = document.likes?.some(like =>
    typeof like === 'string' ? like === currentUserId : like?.toString() === currentUserId
  );

  return (
    <InteractiveTilt
      disabled={false}
      maxTilt={9}
      scale={1.03}
      className="min-w-[280px]"
      contentClassName="h-full"
    >
      <div
        onClick={onClick}
        className="group flex h-full min-w-[280px] cursor-pointer flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:shadow-xl"
      >
        <div className={`relative flex h-40 items-center justify-center bg-gradient-to-br ${style.gradient}`}>
          <button
            type="button"
            onClick={handleViewDetails}
            className="absolute right-4 top-4 text-white/80 transition-colors hover:text-white"
            aria-label="Open discussion details"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
          <div className="rounded-2xl bg-white/20 p-4 backdrop-blur-sm" style={{ transform: 'translateZ(45px)' }}>
            <FileText className="w-10 h-10 text-white" strokeWidth={1.5} />
          </div>
        </div>

        <div className="flex flex-grow flex-col p-5" style={{ transform: 'translateZ(32px)', transformStyle: 'preserve-3d' }}>
          <h3 className="mb-1 line-clamp-1 font-bold text-slate-800 transition-colors group-hover:text-violet-600">
            {document.title}
          </h3>
          
          <p className="mb-4 line-clamp-1 text-xs text-slate-500">
            {document.subject || document.description || 'General Notes'}
          </p>

          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {document.userId?.profileImage ? (
                <img src={document.userId.profileImage} alt="" className="w-6 h-6 rounded-full" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center">
                  <span className={`text-[10px] font-bold ${style.text}`}>
                    {document.userId?.username?.[0]?.toUpperCase() || 'U'}
                  </span>
                </div>
              )}
              <span className="max-w-[80px] truncate text-xs font-medium text-slate-700">
                {document.userId?.username || 'Unknown'}
              </span>
            </div>
            <span className="text-[10px] text-slate-400">
              {moment(document.createdAt).fromNow(true)} ago
            </span>
          </div>

          {document.tags?.length > 0 && (
            <div className="mb-4">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-medium text-slate-600">
                #{document.tags[0]}
              </span>
            </div>
          )}
          
          {!document.tags?.length && <div className="mb-4 h-5"></div>}

          <div className="mt-auto flex items-center justify-between border-t border-slate-50 pt-4">
            <button
              type="button"
              onClick={handleLike}
              className={`flex items-center gap-1.5 text-xs transition-colors ${
                isLiked ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-500' : ''}`} />
              <span className="font-medium">{document.likes?.length || 0}</span>
            </button>
            
            <div className="flex items-center gap-4">
              {isOwner ? (
                <button
                  type="button"
                  onClick={handleViewDetails}
                  className="flex items-center gap-1.5 text-xs text-slate-400 transition-colors hover:text-violet-600"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span className="font-medium">Open</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleMessage}
                  className="flex items-center gap-1.5 text-xs text-slate-400 transition-colors hover:text-violet-600"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span className="font-medium">Message</span>
                </button>
              )}
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Eye className="w-3.5 h-3.5" />
                <span className="font-medium">{document.views || 0}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <MessageSquare className="w-3.5 h-3.5" />
                <span className="font-medium">{document.commentCount || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </InteractiveTilt>
  );
};

export default CommunityDocumentCard;

