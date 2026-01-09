
import React from 'react';
import { ChatMessage } from '../types';

interface ChatBubbleProps {
  message: ChatMessage;
  onOptionClick?: (option: string) => void;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message, onOptionClick }) => {
  const isAI = message.sender === 'ai';

  return (
    <div className={`flex flex-col mb-6 ${isAI ? 'items-start' : 'items-end'} animate-fade-in`}>
      <div 
        className={`max-w-[85%] px-5 py-3 rounded-2xl text-sm md:text-base leading-relaxed ${
          isAI 
            ? 'bg-white/10 text-blue-50 border border-white/5 backdrop-blur-md rounded-tl-none' 
            : 'bg-indigo-600/60 text-white rounded-tr-none border border-indigo-400/20'
        }`}
      >
        {message.text}
        {message.type === 'music' && message.song && (
          <div className="mt-3 p-3 bg-black/30 rounded-lg border border-white/10 italic text-sm">
            "{message.song.lyricsExcerpt}"
          </div>
        )}
      </div>
      
      {message.options && onOptionClick && (
        <div className="mt-3 flex flex-wrap gap-2">
          {message.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => onOptionClick(opt)}
              className="px-4 py-2 bg-white/5 hover:bg-white/15 border border-white/10 rounded-full text-xs md:text-sm text-blue-100 transition-all duration-300"
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChatBubble;
