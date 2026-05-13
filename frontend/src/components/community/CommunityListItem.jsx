import { Heart, Eye, MessageSquare, MoreVertical, FileText, MessageCircle } from 'lucide-react';
import moment from 'moment';

const CommunityListItem = ({ document, onLike, onMessage, onClick, currentUserId }) => {
  const handleLike = (e) => {
    e.stopPropagation();
    onLike?.(document._id);
  };
  const handleViewDetails = (e) => { e.stopPropagation(); onClick?.(); };
  const handleMessage = (e) => {
    e.stopPropagation();
    onMessage?.(document._id);
  };

  const getStyleForDocument = () => {
    const palettes = [
      { bg: 'bg-[#8b5cf6]/10 hover:bg-[#8b5cf6]/20', icon: 'text-[#8b5cf6]' }, // Purple
      { bg: 'bg-[#ec4899]/10 hover:bg-[#ec4899]/20', icon: 'text-[#ec4899]' }, // Pink
      { bg: 'bg-[#3b82f6]/10 hover:bg-[#3b82f6]/20', icon: 'text-[#3b82f6]' }, // Blue
      { bg: 'bg-[#10b981]/10 hover:bg-[#10b981]/20', icon: 'text-[#10b981]' }, // Green
      { bg: 'bg-[#f59e0b]/10 hover:bg-[#f59e0b]/20', icon: 'text-[#f59e0b]' }, // Orange
      { bg: 'bg-[#e11d48]/10 hover:bg-[#e11d48]/20', icon: 'text-[#e11d48]' }, // Rose
    ];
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
    <div
      onClick={onClick}
      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white rounded-2xl cursor-pointer transition-all duration-200 border border-transparent hover:border-slate-100 group gap-4 sm:gap-0"
    >
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div className={`w-10 h-10 rounded-xl ${style.bg} flex items-center justify-center flex-shrink-0 transition-colors`}>
          <FileText className={`w-5 h-5 ${style.icon}`} />
        </div>
        
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <h3 className="font-semibold text-slate-800 text-sm truncate max-w-[200px] sm:max-w-[300px]">
            {document.title}
          </h3>
          {document.tags?.length > 0 && (
            <span className="hidden sm:inline-block px-2.5 py-0.5 text-[10px] font-medium text-slate-600 bg-slate-100 rounded-full truncate max-w-[100px]">
              #{document.tags[0]}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-6 sm:gap-8 justify-between sm:justify-end flex-shrink-0 w-full sm:w-auto mt-2 sm:mt-0">
        <div className="flex items-center gap-2 sm:w-32">
          {document.userId?.profileImage ? (
            <img src={document.userId.profileImage} alt="" className="w-6 h-6 rounded-full" />
          ) : (
            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center">
              <span className="text-slate-600 text-[10px] font-bold">
                {document.userId?.username?.[0]?.toUpperCase() || 'U'}
              </span>
            </div>
          )}
          <span className="text-xs font-medium text-slate-700 truncate w-16 sm:w-20">
            {document.userId?.username || 'Unknown'}
          </span>
        </div>

        <span className="text-[10px] text-slate-400 w-16 sm:w-20 text-right">
          {moment(document.createdAt).fromNow(true)} ago
        </span>

        <button
          type="button"
          onClick={handleViewDetails}
          className="text-slate-400 hover:text-slate-600 transition-colors hidden sm:block"
          aria-label="Open discussion details"
        >
          <MoreVertical className="w-4 h-4" />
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
          <button
            type="button"
            onClick={handleLike}
            className={`flex items-center gap-1.5 text-xs transition-colors ${
              isLiked ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span className="font-medium">{document.likes?.length || 0}</span>
          </button>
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
  );
};

export default CommunityListItem;
