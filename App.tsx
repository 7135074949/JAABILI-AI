
import React, { useState, useEffect, useRef } from 'react';
import { Emotion, ChatMessage, Language, AppChoice } from './types';
import * as gemini from './services/geminiService';
import ChatBubble from './components/ChatBubble';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [step, setStep] = useState(0); 
  const [userData, setUserData] = useState<{
    emotion: string;
    context: string[];
    language: string;
    song: any;
  }>({
    emotion: '',
    context: [],
    language: '',
    song: null
  });
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    addAIMessage("Heyy 🌙 Nenu Jabili. Eeroju mee mood ela undi? Ledante prapancham gurinchi emaina telusukovalani unda? ✨", [...Object.values(Emotion), "Tell me a world fact 🌍"]);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const addAIMessage = (text: string, options?: string[], type: 'text'|'music'|'quote' = 'text', song?: any) => {
    setMessages(prev => [...prev, {
      id: Math.random().toString(36).substr(2, 9),
      sender: 'ai',
      text,
      options,
      type,
      song
    }]);
  };

  const addUserMessage = (text: string) => {
    setMessages(prev => [...prev, {
      id: Math.random().toString(36).substr(2, 9),
      sender: 'user',
      text
    }]);
  };

  const handleOptionClick = async (option: string) => {
    if (option === "Tell me a world fact 🌍") {
      addUserMessage(option);
      setIsTyping(true);
      const res = await gemini.getKnowledgeResponse("Tell me a fascinating short fact about the world or space in a friendly way.");
      addAIMessage(res);
      setIsTyping(false);
      return;
    }

    addUserMessage(option);
    setIsTyping(true);

    if (step === 0) {
      setUserData(prev => ({ ...prev, emotion: option }));
      const followup = await gemini.getEmotionalFollowup(option, []);
      addAIMessage(followup.question, followup.options);
      setStep(1);
    } else if (step === 1) {
      setUserData(prev => ({ ...prev, context: [...prev.context, option] }));
      const followup = await gemini.getEmotionalFollowup(userData.emotion, [option]);
      addAIMessage(followup.question, followup.options);
      setStep(2);
    } else if (step === 2) {
      setUserData(prev => ({ ...prev, context: [...prev.context, option] }));
      addAIMessage("Em matladukundham? Meeku ishtamaina language choose cheskondi. 🤍", Object.values(Language));
      setStep(3);
    } else if (step === 3) {
      setUserData(prev => ({ ...prev, language: option }));
      const songRec = await gemini.getSongRecommendation(userData.emotion, userData.context, option);
      setUserData(prev => ({ ...prev, song: songRec }));
      addAIMessage(`Meekosam oka beautiful song: "${songRec.title}". Ekkada play cheddham?`, Object.values(AppChoice));
      setStep(4);
    } else if (step === 4) {
      handleMusicApp(option, userData.song.title + " " + userData.song.artist);
      addAIMessage(`Playing for you... 🎶\n\n${userData.song.quote}\n\nnee pakkana jabili undhi 🌙`, undefined, 'music', userData.song);
      gemini.speakQuote(userData.song.quote);
      setStep(5);
    }

    setIsTyping(false);
  };

  const handleMusicApp = (app: string, query: string) => {
    const encoded = encodeURIComponent(query);
    let url = '';
    if (app === AppChoice.SPOTIFY) url = `spotify:search:${encoded}`;
    else if (app === AppChoice.YOUTUBE) url = `https://music.youtube.com/search?q=${encoded}`;
    else if (app === AppChoice.SAAVN) url = `https://www.jiosaavn.com/search/${encoded}`;
    window.open(url, '_blank');
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const query = inputValue;
    setInputValue('');
    addUserMessage(query);
    setIsTyping(true);

    try {
      const response = await gemini.getKnowledgeResponse(query);
      addAIMessage(response);
    } catch (err) {
      addAIMessage("Chinnada... edho connectivity issue vachindi. Malli adagava? 🌙");
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto relative overflow-hidden">
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {[...Array(40)].map((_, i) => (
          <div 
            key={i} 
            className="star" 
            style={{ 
              top: `${Math.random() * 100}%`, 
              left: `${Math.random() * 100}%`, 
              width: `${Math.random() * 3}px`, 
              height: `${Math.random() * 3}px`, 
              '--duration': `${2 + Math.random() * 4}s` 
            } as any}
          />
        ))}
      </div>

      <header className="z-10 pt-8 pb-4 px-6 text-center">
        <div className="w-16 h-16 bg-white/10 rounded-full mx-auto mb-3 moon-glow flex items-center justify-center border border-white/20">
          <span className="text-3xl">🌙</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-wide">Jabili AI</h1>
        <p className="text-blue-200/60 text-sm italic">Sharing secrets of the world and heart</p>
      </header>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-6 py-4 z-10 space-y-2 scroll-smooth"
      >
        {messages.map((msg) => (
          <ChatBubble 
            key={msg.id} 
            message={msg} 
            onOptionClick={msg.sender === 'ai' ? handleOptionClick : undefined} 
          />
        ))}
        {isTyping && (
          <div className="flex items-center space-x-2 text-blue-200/50 text-sm animate-pulse ml-4">
            <div className="w-1.5 h-1.5 bg-current rounded-full"></div>
            <div className="w-1.5 h-1.5 bg-current rounded-full"></div>
            <div className="w-1.5 h-1.5 bg-current rounded-full"></div>
          </div>
        )}
      </div>

      <footer className="z-10 p-4 bg-black/20 backdrop-blur-xl border-t border-white/5">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2 bg-white/5 rounded-full px-4 py-1 border border-white/10 focus-within:border-white/30 transition-all">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Mood gurinchi or Prapancham gurinchi..."
            className="flex-1 bg-transparent py-3 text-sm text-white focus:outline-none placeholder:text-blue-200/30"
          />
          <button 
            type="submit"
            className="p-2 text-blue-300 hover:text-white transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>
        <p className="text-[10px] text-center text-blue-200/30 mt-3 uppercase tracking-widest">
          Listening to your heart, softly
        </p>
      </footer>
    </div>
  );
};

export default App;
