import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, 
  RotateCw, 
  Sliders, 
  Star, 
  MapPin, 
  Navigation, 
  Locate, 
  Zap,
  Globe,
  ChevronDown,
  ChevronUp,
  Footprints,
  Flame,
  Leaf,
  Atom,
  History,
  X
} from 'lucide-react';
import { ThemeType, THEMES } from '../constants/themes';
import { EXPLORATION_PRESETS, ExplorationNode } from '../constants/places';

interface CosmicControlPanelProps {
  viewMode: 'globe' | 'map';
  theme: ThemeType;
  mapCenter: [number, number];
  setMapCenter: (center: [number, number]) => void;
  onDestinationSelect: (lat: number, lng: number) => void;
  setZoom?: (z: number) => void;
  setAltitude?: (a: number) => void;
  onSelectPlace?: (place: ExplorationNode) => void;
  onClose?: () => void;
}

export default function CosmicControlPanel({
  viewMode,
  theme,
  mapCenter,
  setMapCenter,
  onDestinationSelect,
  setZoom,
  setAltitude,
  onSelectPlace,
  onClose
}: CosmicControlPanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [showPresets, setShowPresets] = useState(true);
  const [customLat, setCustomLat] = useState(mapCenter[0].toFixed(4));
  const [customLng, setCustomLng] = useState(mapCenter[1].toFixed(4));
  const currentTheme = THEMES[theme];

  type CategoryType = 'Adventure' | 'Devotional' | 'Nature' | 'Science' | 'Historical';

  const getCategoryFromTheme = (t: ThemeType): CategoryType => {
    if (t === 'adventure' || t === 'mountains') return 'Adventure';
    if (t === 'devotional' || t === 'spiritual') return 'Devotional';
    if (t === 'forest') return 'Nature';
    if (t === 'tech' || t === 'science') return 'Science';
    return 'Historical';
  };

  const selectedCategory = getCategoryFromTheme(theme);
  const [rangeKm, setRangeKm] = useState<number>(20000); // 20,000 KM defaults to complete Earth

  // Haversine formula to calculate distance in km between current location (mapCenter) and target presets
  const getDistanceKM = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Earth major radius in KM
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const processedPresets = EXPLORATION_PRESETS.map(p => {
    const distance = getDistanceKM(mapCenter[0], mapCenter[1], p.lat, p.lng);
    return { ...p, distance };
  });

  const filteredPresets = processedPresets
    .filter(p => {
      // Must match theme's category
      if (p.category !== selectedCategory) return false;
      // Must be within range (unless range is practically unlimited/Complete Earth)
      if (rangeKm < 19500) {
        return p.distance <= rangeKm;
      }
      return true;
    })
    .sort((a, b) => a.distance - b.distance);

  // Update Custom Coordinates inputs when map center shifts
  useEffect(() => {
    setCustomLat(mapCenter[0].toFixed(4));
    setCustomLng(mapCenter[1].toFixed(4));
  }, [mapCenter]);

  // Handles smooth manual coordinate jumping
  const handleCoordJump = (lat: number, lng: number) => {
    if (!isNaN(lat) && !isNaN(lng)) {
      setMapCenter([lat, lng]);
      if (viewMode === 'globe') {
        setAltitude?.(0.6); // Deep dive in altitude to lock on Globe view
      } else {
        setZoom?.(14); // Close zoom detail on 2D map view
      }
    }
  };

  return (
    <div className="absolute right-10 top-4 z-40 w-96 flex flex-col gap-3 font-sans">
      {/* HUD Header Bar (Togglable Collapsible) */}
      <motion.div 
        layout
        className="glass rounded-[24px] border border-brand-primary/20 overflow-hidden shadow-[0_0_30px_rgba(0,242,255,0.1)] hover:shadow-[0_0_40px_rgba(0,242,255,0.15)] hover:border-brand-primary/30 bg-black/75 backdrop-blur-2xl transition-all duration-500"
      >
        <div 
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-white/5 transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-brand-primary/10 text-brand-primary shadow-inner">
              <Compass size={18} className="animate-spin-slow" />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-tight">Cosmic Control Deck</h3>
              <span className="text-[9px] uppercase tracking-widest text-white/40">HUD Target Coordinates</span>
            </div>
          </div>
          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            <div className="relative group/togglepanel">
              <button 
                onClick={() => setIsOpen(!isOpen)}
                className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
                title={isOpen ? "Collapse Panel" : "Expand Panel"}
              >
                {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              <div className="absolute top-10 right-0 invisible opacity-0 scale-95 group-hover/togglepanel:visible group-hover/togglepanel:opacity-100 group-hover/togglepanel:scale-100 bg-black/95 border border-brand-primary/30 text-brand-primary text-[8px] font-mono font-bold tracking-widest uppercase px-2 py-1 rounded-lg whitespace-nowrap shadow-[0_0_15px_rgba(0,242,255,0.25)] pointer-events-none transition-all duration-200 z-50">
                {isOpen ? "Collapse" : "Expand"}
              </div>
            </div>
            {onClose && (
              <div className="relative group/closepanel">
                <button 
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-white/40 hover:text-brand-primary hover:bg-brand-primary/10 border border-transparent hover:border-brand-primary/20 transition-all cursor-pointer"
                  title="Minimize Control Deck"
                >
                  <X size={16} />
                </button>
                <div className="absolute top-10 right-0 invisible opacity-0 scale-95 group-hover/closepanel:visible group-hover/closepanel:opacity-100 group-hover/closepanel:scale-100 bg-black/95 border border-brand-primary/30 text-brand-primary text-[8px] font-mono font-bold tracking-widest uppercase px-2 py-1 rounded-lg whitespace-nowrap shadow-[0_0_15px_rgba(0,242,255,0.25)] pointer-events-none transition-all duration-200 z-50">
                  Minimize
                </div>
              </div>
            )}
          </div>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t border-white/5 px-5 py-4 flex flex-col gap-5 text-xs text-white/80 max-h-[calc(100vh-170px)] overflow-y-auto no-scrollbar"
            >

              {/* SECTION 2: CHOOSE EXPLORATION PLACE */}
              <div className="flex flex-col gap-2.5 border-t border-white/5 pt-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold uppercase tracking-widest text-[9px] text-brand-primary flex items-center gap-1.5">
                    <Star size={12} className="animate-spin-slow" /> Exploration Hub
                  </span>
                  <button 
                    onClick={() => setShowPresets(!showPresets)}
                    className="text-[10px] font-bold uppercase text-brand-primary/80 hover:text-brand-primary flex items-center gap-1"
                  >
                    Preset Node list {showPresets ? "▲" : "▼"}
                  </button>
                </div>

                <AnimatePresence>
                  {showPresets && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="flex flex-col gap-2 pb-1"
                    >
                      {/* Radar Range Slider */}
                      <div className="flex flex-col gap-2 bg-white/5 p-3 rounded-2xl border border-white/5 mb-1.5 shadow-inner">
                        <div className="flex justify-between items-center px-0.5">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[8px] font-bold uppercase tracking-wider text-white/30 font-mono">
                              Radar Search Range
                            </span>
                            <span className="text-[10px] text-brand-primary font-bold">
                              {rangeKm >= 19500 
                                ? 'Complete Earth (∞)' 
                                : `Within ${rangeKm.toLocaleString()} km`}
                            </span>
                          </div>
                          <span className="text-[8px] text-white/50 font-mono bg-white/10 px-2 py-0.5 rounded-full border border-white/5">
                            {filteredPresets.length} Stations
                          </span>
                        </div>
                        <input 
                          type="range" 
                          min="100" 
                          max="20000" 
                          step="100"
                          value={rangeKm}
                          onChange={(e) => setRangeKm(parseInt(e.target.value))}
                          className="w-full accent-brand-primary h-1 bg-white/10 rounded-lg cursor-pointer"
                        />
                        <div className="flex justify-between text-[7px] text-white/30 font-mono px-0.5">
                          <span>100 km</span>
                          <span>Complete Earth (Max)</span>
                        </div>
                      </div>

                      {/* Display Cards */}
                      <div className="max-h-[23.75rem] overflow-y-scroll no-scrollbar flex flex-col gap-3 pr-2 pb-1 border-b border-white/5 mb-1">
                        <AnimatePresence mode="popLayout">
                          {filteredPresets.map((preset, idx) => (
                            <motion.div
                              key={preset.name}
                              initial={{ opacity: 0, y: 12, scale: 0.98 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -12, scale: 0.98 }}
                              transition={{ duration: 0.25, delay: idx * 0.04 }}
                              className="relative flex flex-col rounded-2xl overflow-hidden bg-black/60 border border-white/10 hover:border-brand-primary/30 shadow-lg transition-all group"
                            >
                              {/* Card Image */}
                              <div className="relative h-28 w-full overflow-hidden">
                                <img
                                  src={preset.image}
                                  alt={preset.name}
                                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                  referrerPolicy="no-referrer"
                                />
                                {/* Absolute Overlays */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                                
                                {/* Category Badge */}
                                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-widest bg-black/75 border border-brand-primary/30 text-brand-primary backdrop-blur-md">
                                  {preset.category === 'Devotional' ? 'Devotional / Spiritual' : preset.category === 'Science' ? 'Science / Tech' : preset.category}
                                </span>
                              </div>

                              {/* Info Content */}
                              <div className="p-3.5 flex flex-col gap-2 max-h-48 overflow-y-auto no-scrollbar">
                                <div>
                                  <h4 className="font-bold text-sm tracking-tight text-white group-hover:text-brand-primary transition-colors">
                                    {preset.name}
                                  </h4>
                                  <div className="flex items-center justify-between mt-1">
                                    <span className="text-[9px] text-white/40 font-mono flex items-center gap-1">
                                      <MapPin size={9} className="text-brand-primary" /> {preset.city}, {preset.country}
                                    </span>
                                    <span className="text-[8.5px] text-brand-primary font-bold font-mono bg-brand-primary/10 px-1.5 py-0.5 rounded-full border border-brand-primary/10">
                                      {preset.distance < 1 
                                        ? 'Under 1 km' 
                                        : `${Math.round(preset.distance).toLocaleString()} km`}
                                    </span>
                                  </div>
                                </div>

                                <p className="text-[10px] text-white/60 leading-relaxed line-clamp-2">
                                  {preset.desc}
                                </p>

                                {/* Styled Facts Container */}
                                <div className="space-y-1 bg-white/5 border border-white/5 rounded-xl p-2.5">
                                  <span className="text-[8px] font-bold uppercase tracking-wider text-brand-primary/85 font-mono block">
                                    ★ Cosmic Readings
                                  </span>
                                  <ul className="space-y-1">
                                    {preset.facts.slice(0, 2).map((fact, fIdx) => (
                                      <li key={fIdx} className="text-[9.5px] text-white/50 leading-tight flex items-start gap-1">
                                        <span className="text-brand-primary text-xs leading-none shrink-0">•</span>
                                        <span className="line-clamp-2">{fact}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>

                                {/* Interactive Command Buttons */}
                                <div className="grid grid-cols-2 gap-2 mt-1 pt-1 border-t border-white/5">
                                  {/* Fly to Orbit (selectedPlace, focusing view and opening panel) */}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onSelectPlace?.(preset);
                                    }}
                                    className="h-8 rounded-lg text-[9px] font-bold uppercase tracking-wider text-white bg-white/5 hover:bg-brand-primary hover:text-black border border-white/10 hover:border-brand-primary transition-all flex items-center justify-center gap-1"
                                    title="Zoom camera and inspect high-precision radar feeds"
                                  >
                                    <Locate size={10} /> Orbit Fly
                                  </button>

                                  {/* Lock Destination for Route calculation */}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setMapCenter([preset.lat, preset.lng]);
                                      onDestinationSelect(preset.lat, preset.lng);
                                    }}
                                    className="h-8 rounded-lg text-[9px] font-bold uppercase tracking-wider text-brand-primary bg-brand-primary/10 hover:bg-brand-primary hover:text-black border border-brand-primary/20 hover:border-brand-primary transition-all flex items-center justify-center gap-1"
                                    title="Chart dynamic route to destination"
                                  >
                                    <Navigation size={10} /> Lock Target
                                  </button>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Custom Latitude / Longitude Manual Deck */}
                <div className="flex flex-col gap-2 rounded-xl bg-white/5 p-3 border border-white/5">
                  <div className="text-[9px] font-bold uppercase tracking-widest text-white/40">Custom Vector Nodes</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] text-white/40 uppercase font-mono">LATITUDE</span>
                      <input 
                        type="text" 
                        value={customLat}
                        onChange={(e) => setCustomLat(e.target.value)}
                        className="bg-black/40 border border-white/10 rounded px-2.5 py-1 text-xs outline-none focus:border-brand-primary/40 font-mono text-white"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] text-white/40 uppercase font-mono">LONGITUDE</span>
                      <input 
                        type="text" 
                        value={customLng}
                        onChange={(e) => setCustomLng(e.target.value)}
                        className="bg-black/40 border border-white/10 rounded px-2.5 py-1 text-xs outline-none focus:border-brand-primary/40 font-mono text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <button
                      onClick={() => handleCoordJump(parseFloat(customLat), parseFloat(customLng))}
                      className="py-1.5 rounded-lg border border-white/10 hover:border-white/30 text-[10px] font-bold uppercase tracking-wider text-white transition-all hover:bg-white/5"
                    >
                      Vector Fly
                    </button>
                    <button
                      onClick={() => {
                        const lat = parseFloat(customLat);
                        const lng = parseFloat(customLng);
                        if (!isNaN(lat) && !isNaN(lng)) {
                          onDestinationSelect(lat, lng);
                        }
                      }}
                      className="py-1.5 rounded-lg border border-brand-primary/20 hover:border-brand-primary bg-brand-primary/10 text-[10px] font-bold uppercase tracking-wider text-brand-primary transition-all hover:bg-brand-primary hover:text-black"
                    >
                      Target Lock
                    </button>
                  </div>
                </div>

                <div className="text-[9px] text-white/35 italic text-center mt-1">
                  💡 Hint: Selecting "Lock" or "Target Lock" charts a route dynamically with real-time navigational lines and AI summary!
                </div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
