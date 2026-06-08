import { motion } from 'motion/react';
import { MapPin, Calendar, Image as ImageIcon, Heart } from 'lucide-react';
import { formatDate } from '../lib/utils';

interface MemoryCardProps {
  memory: any;
  key?: any;
}

export default function MemoryCard({ memory }: MemoryCardProps) {
  return (
    <motion.div
      whileHover={{ 
        y: -6, 
        scale: 1.03, 
        rotate: 1,
        boxShadow: "0 10px 30px -10px rgba(0, 242, 255, 0.2)"
      }}
      transition={{ type: "spring", stiffness: 350, damping: 20 }}
      className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 transition-all duration-300 hover:border-brand-primary/30 hover:bg-white/10"
    >
      <div className="aspect-[4/3] overflow-hidden">
        <img 
          src={memory.media?.[0] || 'https://picsum.photos/seed/travel/800/600'} 
          alt={memory.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-brand-primary">
            <MapPin size={10} /> {memory.location?.name}
          </div>
          <h3 className="text-lg font-bold text-white">{memory.title}</h3>
        </div>
      </div>
      <div className="p-4">
        <p className="line-clamp-2 text-sm text-white/60">{memory.description}</p>
        <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-4">
          <div className="flex items-center gap-2 text-xs text-white/40">
            <Calendar size={14} /> {formatDate(memory.date)}
          </div>
          <motion.button 
            whileTap={{ scale: 0.8 }}
            className="text-white/40 hover:text-brand-primary"
          >
            <Heart size={16} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
