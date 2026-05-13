import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const PopularTagsSidebar = ({ tags, onTagClick, selectedTag }) => {
  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-6">
      <h3 className="font-bold text-slate-800 mb-4">Popular Tags</h3>
      <div className="flex flex-wrap gap-2">
        {tags.slice(0, 15).map(({ tag }) => (
          <button
            key={tag}
            onClick={() => onTagClick(tag)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              selectedTag === tag 
                ? 'bg-violet-600 text-white border-violet-600' 
                : 'bg-white text-violet-600 border-violet-200 hover:bg-violet-50'
            }`}
          >
            #{tag}
          </button>
        ))}
      </div>
      <button 
        onClick={() => onTagClick('')} 
        className="mt-6 text-sm font-medium text-violet-600 hover:text-violet-700 flex items-center gap-1.5 transition-colors"
      >
        Explore all tags <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
};

export default PopularTagsSidebar;
