import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, X, Bot, User, Sparkles, Loader2 } from 'lucide-react';
import { awardXp } from '../lib/xp';

interface AIChatProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AIChat({ isOpen, onClose }: AIChatProps) {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: input, 
          context: { current_location: 'Global View' } 
        })
      });
      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.text }]);
      // Realtime progressive system: award 35 XP for Consulting AI
      awardXp(35, 'Consulted Map Intelligence');
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm sorry, my geographic processors are currently offline." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed right-0 top-0 z-50 h-screen w-full border-l border-white/10 bg-black/80 backdrop-blur-2xl md:w-[28rem]"
        >
          <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary text-black">
                <Bot size={20} />
              </div>
              <div>
                <h2 className="font-bold">SARVATRA AI</h2>
                <div className="text-[10px] text-white/40 uppercase tracking-widest">Travel Intelligence</div>
              </div>
            </div>
            <button onClick={onClose} className="rounded-full p-2 text-white/40 hover:bg-white/10 hover:text-white">
              <X size={20} />
            </button>
          </div>

          <div 
            ref={scrollRef}
            className="flex h-[calc(100vh-160px)] flex-col gap-6 overflow-y-auto p-6 no-scrollbar"
          >
            {messages.length === 0 && (
              <div className="flex h-full flex-col items-center justify-center text-center opacity-40">
                <Sparkles size={48} className="mb-4 text-brand-primary" />
                <p className="text-sm">Ask me about any place on Earth.<br/>Plan itineraries, discover gems, or explore history.</p>
              </div>
            )}
            
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                  msg.role === 'user' ? 'border-brand-primary/20 bg-brand-primary/10 text-brand-primary' : 'border-white/10 bg-white/5 text-white/60'
                }`}>
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className={`max-w-[80%] rounded-2xl p-4 text-sm leading-relaxed ${
                  msg.role === 'user' ? 'bg-brand-primary/10 text-white border border-brand-primary/20' : 'bg-white/5 text-white/80 border border-white/10'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/60">
                  <Bot size={16} />
                </div>
                <div className="flex items-center gap-2 rounded-2xl bg-white/5 p-4 text-sm border border-white/10">
                  <Loader2 size={16} className="animate-spin text-brand-primary" />
                  Analyzing global data...
                </div>
              </div>
            )}
          </div>

          <div className="absolute bottom-0 w-full p-6">
            <div className="relative">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Message your travel companion..." 
                className="h-14 w-full rounded-2xl border border-white/10 bg-white/5 pl-4 pr-16 outline-none transition-all focus:border-brand-primary/50 focus:bg-white/10"
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary text-black shadow-lg transition-transform hover:scale-105 active:scale-95 disabled:opacity-50"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
