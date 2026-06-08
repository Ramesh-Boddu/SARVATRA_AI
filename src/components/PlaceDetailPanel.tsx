import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Sparkles, 
  Compass, 
  History, 
  CloudSun, 
  Eye, 
  MapPin, 
  Layers, 
  Info,
  Calendar,
  Footprints
} from 'lucide-react';
import { ExplorationNode } from '../constants/places';
import { useState } from 'react';
import { ThemeType, THEMES } from '../constants/themes';

interface PlaceDetailPanelProps {
  place: ExplorationNode | null;
  onClose: () => void;
  onDeengage: () => void;
  theme: ThemeType;
}

export default function PlaceDetailPanel({ place, onClose, onDeengage, theme }: PlaceDetailPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<'info' | 'history' | 'insights'>('info');
  const currentTheme = THEMES[theme];

  if (!place) return null;

  const typeOfPlace = place.typeOfPlace || (
    place.category === 'Historical' ? 'Monument / Ruins' :
    place.category === 'Adventure' ? 'Adventure Site' :
    place.category === 'Devotional' ? 'Sacred Sanctuary' :
    place.category === 'Nature' ? 'Ecological Reserve' :
    place.category === 'Science' ? 'Science & Research Center' : 'Explorer Locus'
  );

  const importanceOfPlace = place.importanceOfPlace || (
    `This highly significant site is a primary catalyst of the region's ${place.category.toLowerCase()} legacy. It stands as a physical testament to architectural mastery and geographic prominence, bridging regional community heritage with global human chronicles.`
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: 80, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 80, scale: 0.95 }}
      transition={{ type: 'spring', damping: 25, stiffness: 120 }}
      className="absolute top-24 right-6 bottom-24 z-[99] w-[26rem] max-w-[calc(100vw-48px)] flex flex-col rounded-[32px] border border-white/10 bg-black/50 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-hidden"
    >
      {/* Persistent Close Button on Parent */}
      <button 
        onClick={onClose}
        className="absolute top-4 right-4 z-50 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/60 text-white/70 backdrop-blur-md hover:bg-brand-primary hover:text-black hover:border-brand-primary transition-all shadow-lg cursor-pointer"
      >
        <X size={16} />
      </button>

      {/* Main scrolling wrapper */}
      <div className="flex-1 overflow-y-auto custom-scrollbar scroll-smooth relative flex flex-col">
        {/* Visual Header Banner & Image (Scrolls away) */}
        <div className="relative h-44 w-full overflow-hidden group shrink-0">
          <img 
            src={place.image} 
            alt={place.name} 
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-1000 scale-100 group-hover:scale-105"
          />
          {/* Soft atmospheric shader overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />
        </div>

        {/* Dynamic Sticky Header (Coordinates Tag + Tabs) */}
        <div className="sticky top-0 z-40 bg-black/90 backdrop-blur-2xl border-b border-white/10 flex flex-col shrink-0">
          {/* Coordinates Tag */}
          <div className="p-5 pb-3 flex flex-col">
            <div className="flex items-center gap-2 mb-1">
              <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-brand-primary font-mono">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-primary animate-pulse" />
                SAT LOC-ON ACCURATE
              </div>
              <span className="bg-brand-primary/20 text-brand-primary text-[8.5px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border border-brand-primary/40 shadow-[0_0_10px_rgba(0,242,255,0.15)]">
                {typeOfPlace}
              </span>
            </div>
            <h2 className="text-2xl font-black tracking-tight text-white uppercase">{place.name}</h2>
            <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-white/60 font-mono">
              <MapPin size={12} className="text-brand-primary" />
              <span>{place.city}, {place.country}</span>
              <span className="text-white/20">|</span>
              <span>{place.lat.toFixed(4)}°, {place.lng.toFixed(4)}°</span>
            </div>
          </div>

          {/* Tabs list */}
          <div className="flex border-t border-white/5 bg-black/30 px-4 py-2">
            {(['info', 'history', 'insights'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveSubTab(tab)}
                className={`flex-1 py-1.5 text-[10px] font-bold uppercase tracking-widest text-center transition-all relative ${
                  activeSubTab === tab ? 'text-brand-primary font-black' : 'text-white/40 hover:text-white/70'
                }`}
              >
                {tab === 'info' && 'EXHIBIT'}
                {tab === 'history' && 'CHRONOLOGY'}
                {tab === 'insights' && 'RADAR FEEDS'}
                {activeSubTab === tab && (
                  <motion.div 
                    layoutId="activeSubTabIndicator"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand-primary"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Structured scrolling elements content panel */}
        <div className="p-6 space-y-5">
          <AnimatePresence mode="wait">
          {activeSubTab === 'info' && (
            <motion.div
              key="info"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              {/* Introduction quote */}
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 text-xs italic text-white/80 leading-relaxed font-light">
                "{place.desc}"
              </div>

              {/* Locus significance / Importance */}
              <div className="p-4 rounded-2xl bg-brand-primary/5 border border-brand-primary/10 space-y-2">
                <div className="text-[9px] font-bold uppercase tracking-[0.15em] text-brand-primary font-mono flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-primary animate-pulse" />
                  Locus Significance & Importance
                </div>
                <p className="text-xs text-white/85 leading-relaxed font-light">
                  {importanceOfPlace}
                </p>
              </div>

              {/* Cosmic Factoids */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-brand-primary font-mono">
                  <Sparkles size={12} /> Quantum Coordinates & Facts
                </div>
                <div className="space-y-2">
                  {place.facts.map((fact, i) => (
                    <div key={i} className="flex gap-3 bg-black/20 border border-white/5 p-3 rounded-2xl">
                      <div className="h-5 w-5 shrink-0 flex items-center justify-center rounded-lg bg-brand-primary/10 text-brand-primary text-[10px] font-mono font-bold">
                        0{i + 1}
                      </div>
                      <p className="text-xs text-white/70 leading-relaxed">{fact}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Nearby Nodes */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-brand-primary font-mono">
                  <Layers size={11} /> SURROUND CHANNELS LOCK
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {place.landmarks.map((landmark, i) => (
                    <span 
                      key={i} 
                      className="px-2.5 py-1 text-[10px] bg-white/5 border border-white/5 rounded-full text-white/80 flex items-center gap-1 font-mono"
                    >
                      <Compass size={8} className="text-brand-primary" />
                      {landmark}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeSubTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-5 text-xs text-white/70 leading-relaxed"
            >
              {/* Historical Context Card */}
              <div className="space-y-2.5 bg-white/5 border border-white/5 p-4 rounded-2xl">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-brand-primary font-mono">
                  <History size={12} /> Time Transverse Origin
                </div>
                <p className="font-light">{place.history}</p>
              </div>

              {/* Cultural Significance Context Card */}
              <div className="space-y-2.5 bg-white/5 border border-white/5 p-4 rounded-2xl">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-brand-primary font-mono">
                  <Info size={12} /> Anthropological Synthesis
                </div>
                <p className="font-light">{place.culture}</p>
              </div>
            </motion.div>
          )}

          {activeSubTab === 'insights' && (
            <motion.div
              key="insights"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {/* Meteorological Readings */}
              <div className="flex items-center gap-4 bg-white/5 border border-white/5 p-4 rounded-2xl">
                <div className="h-10 w-10 shrink-0 flex items-center justify-center rounded-xl bg-brand-primary/10 text-brand-primary">
                  <CloudSun size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] text-white/40 font-mono uppercase tracking-widest">METEOROLOGICAL READINGS</div>
                  <div className="text-xs text-white font-medium mt-0.5 truncate">{place.weather}</div>
                </div>
              </div>

              {/* Exploration Logistics Insights */}
              <div className="space-y-2.5 bg-white/5 border border-white/5 p-4 rounded-2xl">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-brand-primary font-mono mb-1">
                  <Footprints size={12} /> NAVIGATOR'S MEMORY FEED
                </div>
                <p className="text-xs text-white/70 leading-relaxed font-light">{place.insights}</p>
              </div>

              {/* Visual Beacon Indicator */}
              <div className="relative overflow-hidden bg-gradient-to-r from-brand-primary/20 to-brand-secondary/20 p-4 rounded-2xl border border-white/10 flex items-center justify-between">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[9px] font-mono font-bold tracking-widest text-brand-primary uppercase">RADAR LOCK IS ACTIVE</span>
                  <span className="text-xs font-semibold text-white">READY FOR NAVIGATION ROUTEING</span>
                </div>
                <div className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-primary"></span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>

      {/* Card Action footer layout */}
      <div className="p-4 bg-black/40 border-t border-white/5 flex gap-3">
        <button 
          onClick={onClose}
          className="flex-1 h-11 rounded-xl text-xs font-bold uppercase tracking-wider bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all text-white/80"
        >
          Close Panel
        </button>
        <button 
          onClick={onDeengage}
          className="flex-1 h-11 rounded-xl text-xs font-bold uppercase tracking-wider bg-brand-primary/10 hover:bg-brand-primary/20 border border-brand-primary/20 text-brand-primary transition-all"
        >
          De-engage
        </button>
      </div>
    </motion.div>
  );
}
