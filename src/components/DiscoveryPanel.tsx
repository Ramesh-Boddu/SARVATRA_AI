import { motion } from 'motion/react';
import { Sparkles, MapPin, Map, Share2, Bookmark, X } from 'lucide-react';

interface DiscoveryPanelProps {
  query: string;
  onClose: () => void;
}

export default function DiscoveryPanel({ query, onClose }: DiscoveryPanelProps) {
  return (
    <motion.div
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      initial={{ opacity: 0, y: 30, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -30, scale: 0.98 }}
      transition={{ type: 'spring', damping: 25, stiffness: 120 }}
      className="max-w-2xl relative z-30 shadow-[0_20px_50px_rgba(0,0,0,0.8)] rounded-[32px] border border-brand-primary/20 bg-black/75 backdrop-blur-2xl shadow-[0_0_35px_rgba(0,242,255,0.15)] overflow-hidden"
    >
      <div className="p-8">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-primary font-mono">
              <Sparkles size={14} className="animate-pulse" /> AI Perspective & Spectrum
            </div>
            <h2 className="text-4xl font-black tracking-tight text-white uppercase">{query}</h2>
          </div>
          <div className="flex gap-2">
            <button className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-white/40 hover:bg-white/10 hover:text-white transition-all">
              <Share2 size={18} />
            </button>
            <button className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-white/40 hover:bg-white/10 hover:text-white transition-all">
              <Bookmark size={18} />
            </button>
            <button 
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary border border-brand-primary/20 hover:bg-brand-primary hover:text-black hover:border-brand-primary transition-all shadow-[0_0_15px_rgba(0,242,255,0.2)]"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <p className="mb-8 text-base leading-relaxed text-white/70 font-light">
          The resonance of <span className="font-bold text-white uppercase">{query}</span> suggests a civilizational layout built on harmonic mathematical principles. Our active satellite atmospheric intelligence identifies sub-terrain and geopolitically historic ancient ruins waiting for exploration.
        </p>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-white/5 bg-white/5 p-5 transition-all hover:bg-white/10 hover:border-white/10">
            <div className="mb-2 font-bold flex items-center gap-2 text-brand-primary">
              <MapPin size={16} />
              Geographic Node
            </div>
            <p className="text-xs text-white/50 font-normal leading-relaxed">Primordial energy signature locked. Click the journey trigger to load visual orbital markers onto the mapping layer.</p>
          </div>
          <div className="rounded-2xl border border-white/5 bg-white/5 p-5 transition-all hover:bg-white/10 hover:border-brand-primary/20">
            <div className="mb-2 font-bold flex items-center gap-2 text-brand-primary animate-pulse">
              <Map size={16} />
              Explorer Channel
            </div>
            <p className="text-xs text-white/50 font-normal leading-relaxed font-light">Target clearance active. Real-time geographical trajectory loaded and ready for mapping interpolation.</p>
          </div>
        </div>

        <div className="mt-8 flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 py-4 text-xs font-bold uppercase tracking-wider text-white/70 bg-white/5 border border-white/10 hover:bg-white/10 rounded-2xl transition-all"
          >
            Close Perspective
          </button>
          <button className="flex-[2] flex items-center justify-center gap-2 rounded-2xl bg-brand-primary py-4 font-bold text-black shadow-[0_0_20px_rgba(0,242,255,0.3)] transition-all hover:scale-[1.02] active:scale-[0.98]">
            Initialize Journey Map
          </button>
        </div>
      </div>
    </motion.div>
  );
}
