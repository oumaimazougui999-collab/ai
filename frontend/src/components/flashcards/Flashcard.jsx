import { RotateCcw } from "lucide-react";

const Flashcard = ({ flashcard, isFlipped, onFlip }) => {
  return (
    <div className="relative w-full h-72" style={{ perspective: '1000px' }}>
      <div
        className={`relative w-full h-full transition-transform duration-500 transform-gpu cursor-pointer`}
        style={{
          transformStyle: 'preserve-3d',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
        }}
        onClick={onFlip}
      >
        {/* Front of the card (Question) */}
        <div
          className="absolute inset-0 w-full h-full bg-white/80 backdrop-blur-xl border-2 border-slate-200/60 rounded-2xl shadow-slate-200/50 p-8 flex flex-col justify-between"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden'
          }}
        >
          <div className="flex items-start justify-between">
            <div className='bg-slate-100 text-[10px] text-slate-600 rounded px-4 py-1 uppercase'>
              {flashcard?.topic || 'Flashcard'}
            </div>
          </div>
          
          {/* Question Content */}
          <div className="flex-1 flex items-center justify-center px-4 py-6">
            <p className="text-lg font-semibold text-slate-900 text-center leading-relaxed">
              {flashcard?.question}
            </p>
          </div>

          {/* Flip Indicator */}
          <div className="flex items-center justify-center gap-2 text-xs text-slate-400 font-medium">
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Click to reveal answer</span>
          </div>
        </div>

        {/* Back of the card (Answer) */}
        <div
          className="absolute inset-0 w-full h-full bg-gradient-to-br from-indigo-500 to-blue-500 border-2 border-indigo-400/60 rounded-2xl shadow-xl shadow-indigo-500/30 p-8 flex flex-col justify-between"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)'
          }}
        >
          <div className="flex items-start justify-between">
            <div className='bg-indigo-600 text-[10px] text-indigo-100 rounded px-4 py-1 uppercase'>
              Answer
            </div>
          </div>

          {/* Answer Content */}
          <div className="flex-1 flex items-center justify-center px-4 py-6">
            <p className="text-base text-white text-center leading-relaxed font-medium">
              {flashcard?.answer}
            </p>
          </div>

          {/* Flip Indicator */}
          <div className="flex items-center justify-center text-xs text-white/70 font-medium">
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Click to see question</span>
          </div>
        </div>    
      </div>  
    </div>
  );
};

export default Flashcard;
