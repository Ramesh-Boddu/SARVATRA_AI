import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Bell, 
  Map as MapIcon, 
  Globe as GlobeIcon, 
  Zap,
  Menu,
  ChevronDown,
  Palette,
  Crosshair,
  Layers,
  Image as ImageIcon,
  X
} from 'lucide-react';
import { ThemeType, THEMES, MapType } from '../constants/themes';
import { useState, useEffect } from 'react';
import { EXPLORATION_PRESETS, findPresetMatch } from '../constants/places';

interface NavbarProps {
  viewMode: 'globe' | 'map';
  setViewMode: (mode: 'globe' | 'map') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  theme: ThemeType;
  setTheme: (theme: ThemeType) => void;
  mapType: MapType;
  setMapType: (type: MapType) => void;
  onLocate: () => void;
  destination: [number, number] | null;
  onClearDestination: () => void;
  onLocationSelect?: (lat: number, lng: number, name: string) => void;
}

export default function Navbar({ 
  viewMode, 
  setViewMode, 
  searchQuery, 
  setSearchQuery, 
  theme, 
  setTheme,
  mapType,
  setMapType,
  onLocate,
  destination,
  onClearDestination,
  onLocationSelect
}: NavbarProps) {
  const [showThemes, setShowThemes] = useState(false);
  const [showMapTypes, setShowMapTypes] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const currentTheme = THEMES[theme];

  interface SuggestionItem {
    name: string;
    city: string;
    country: string;
    lat: number;
    lng: number;
    isPreset?: boolean;
    category?: string;
  }

  const [dynamicSuggestions, setDynamicSuggestions] = useState<SuggestionItem[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setDynamicSuggestions([]);
      return;
    }

    const exactPreset = EXPLORATION_PRESETS.find(p => p.name.toLowerCase() === searchQuery.trim().toLowerCase());
    if (exactPreset) {
      setDynamicSuggestions([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setIsLoadingSuggestions(true);
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&addressdetails=1&limit=6`;
        const res = await fetch(url, {
          headers: {
            'Accept-Language': 'en'
          }
        });
        if (!res.ok) throw new Error("Search failed");
        const data = await res.json();
        const parsed: SuggestionItem[] = data.map((item: any) => {
          const addr = item.address || {};
          const name = addr.tourism || addr.monument || addr.attraction || addr.amenity || addr.shop || addr.park || addr.mall || addr.place || item.display_name.split(',')[0];
          const city = addr.city || addr.town || addr.village || addr.suburb || addr.municipality || addr.county || addr.state || "";
          const country = addr.country || "";
          return {
            name: name,
            city: city,
            country: country,
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon)
          };
        }).filter((item: SuggestionItem) => item.name && !isNaN(item.lat) && !isNaN(item.lng));
        setDynamicSuggestions(parsed);
      } catch (err) {
        console.error("Dynamic suggestions search failed:", err);
      } finally {
        setIsLoadingSuggestions(false);
      }
    }, 450);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const mapOptions: { id: MapType; label: string; icon: any }[] = [
    { id: 'dark', label: 'Dark Grid', icon: Zap },
    { id: 'satellite', label: 'Satellite', icon: ImageIcon },
    { id: 'terrain', label: 'Terrain', icon: MapIcon },
    { id: 'street', label: 'Street', icon: GlobeIcon },
  ];

  return (
    <nav className="flex h-20 items-center justify-between border-b border-white/5 bg-black/40 px-8 backdrop-blur-xl relative z-[100]">
      <div className="flex items-center gap-12">
        <div className="flex items-center gap-3">
          <motion.div 
            animate={{ backgroundColor: currentTheme.primary }}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-black shadow-[0_0_20px_rgba(0,0,0,0.3)]"
          >
            <Zap size={24} fill="currentColor" />
          </motion.div>
          <div>
            <span className="text-xl font-bold tracking-tighter">SARVATRA</span>
            <div className="text-[10px] font-light tracking-[0.2em] text-white/40 uppercase">Beyond Boundaries</div>
          </div>
        </div>

        <div className="hidden items-center gap-6 md:flex">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
             <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={async (e) => {
                if (e.key === 'Enter' && searchQuery.trim()) {
                  const preset = findPresetMatch(searchQuery);
                  if (preset) {
                    onLocationSelect?.(preset.lat, preset.lng, preset.name);
                    setSearchQuery(preset.name);
                    setShowSuggestions(false);
                    return;
                  }

                  if (dynamicSuggestions.length > 0) {
                    const first = dynamicSuggestions[0];
                    onLocationSelect?.(first.lat, first.lng, first.name);
                    setSearchQuery(first.name);
                    setShowSuggestions(false);
                    return;
                  }

                  // Fallback geocoding on enter
                  try {
                    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`;
                    const res = await fetch(url);
                    const data = await res.json();
                    if (data && data[0]) {
                      const lat = parseFloat(data[0].lat);
                      const lng = parseFloat(data[0].lon);
                      const name = data[0].display_name.split(',')[0];
                      onLocationSelect?.(lat, lng, name);
                      setSearchQuery(name);
                      setShowSuggestions(false);
                    }
                  } catch (err) {
                    console.error("Direct enter geocoding failed:", err);
                  }
                }
              }}
              placeholder="Search ancient node, park, monument, mall..." 
              className="h-11 w-80 rounded-2xl border border-white/5 bg-white/5 pl-12 pr-4 text-sm outline-none transition-all focus:border-brand-primary/50 focus:bg-white/10"
              style={{ fontFamily: currentTheme.font }}
            />

            {/* Suggestions Dropdown */}
            <AnimatePresence>
              {showSuggestions && searchQuery.trim() && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute left-0 right-0 top-13 z-[999] rounded-2xl border border-white/10 bg-black/95 p-3 shadow-[0_10px_35px_rgba(0,0,0,0.8)] backdrop-blur-xl max-h-72 overflow-y-auto no-scrollbar flex flex-col gap-3"
                >
                  {/* Category 1: Local Curated Stations */}
                  {(() => {
                    const localMatches = EXPLORATION_PRESETS.filter(node => 
                      node.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      node.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      node.country.toLowerCase().includes(searchQuery.toLowerCase())
                    );

                    if (localMatches.length === 0) return null;

                    return (
                      <div className="flex flex-col gap-1">
                        <div className="text-[8px] font-bold uppercase tracking-widest text-brand-primary/60 px-2.5 mb-1 font-mono">
                          CURATED STATION NODES ({localMatches.length})
                        </div>
                        {localMatches.map((node, i) => (
                          <button
                            key={`local-${i}`}
                            onClick={() => {
                              onLocationSelect?.(node.lat, node.lng, node.name);
                              setSearchQuery(node.name);
                              setShowSuggestions(false);
                            }}
                            className="flex w-full flex-col p-2 hover:bg-brand-primary/10 hover:text-brand-primary rounded-xl text-left transition-all group"
                          >
                            <div className="font-bold text-xs text-white group-hover:text-brand-primary transition-colors flex items-center gap-1.5">
                              <span className="h-1.5 w-1.5 rounded-full bg-brand-primary shrink-0" />
                              {node.name}
                            </div>
                            <div className="text-[9px] text-white/45 font-mono ml-3">{node.city}, {node.country}</div>
                          </button>
                        ))}
                      </div>
                    );
                  })()}

                  {/* Category 2: Dynamic Radar Geolocations */}
                  <div className="flex flex-col gap-1 border-t border-white/5 pt-2">
                    <div className="text-[8px] font-bold uppercase tracking-widest text-white/40 px-2.5 mb-1 font-mono flex items-center justify-between">
                      <span>RADAR GEOLOCATABLE TARGETS</span>
                      {isLoadingSuggestions && (
                        <span className="text-brand-primary animate-pulse text-[7px] uppercase tracking-normal font-mono">
                          SCANNING ORBITAL SECTOR...
                        </span>
                      )}
                    </div>

                    {dynamicSuggestions.length > 0 ? (
                      dynamicSuggestions.map((node, i) => (
                        <button
                          key={`dynamic-${i}`}
                          onClick={() => {
                            onLocationSelect?.(node.lat, node.lng, node.name);
                            setSearchQuery(node.name);
                            setShowSuggestions(false);
                          }}
                          className="flex w-full flex-col p-2 hover:bg-white/5 rounded-xl text-left transition-all"
                        >
                          <div className="font-medium text-xs text-white/90 truncate">{node.name}</div>
                          <div className="text-[9px] text-white/40 truncate font-mono">
                            {node.city ? `${node.city}, ` : ""}{node.country || "Coordinates Locked"}
                          </div>
                        </button>
                      ))
                    ) : (
                      !isLoadingSuggestions && EXPLORATION_PRESETS.filter(node => 
                        node.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        node.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        node.country.toLowerCase().includes(searchQuery.toLowerCase())
                      ).length === 0 && (
                        <div className="p-3 text-center text-xs text-white/50 italic font-light">
                          No orbital nodes found for "{searchQuery}"
                        </div>
                      )
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {destination && (
              <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onClick={onClearDestination}
                className="flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-red-500 transition-all hover:bg-red-500/20"
              >
                <X size={14} /> Clear Nav
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* Locate Me */}
        <div className="relative group/locate">
          <button 
            onClick={onLocate}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/60 hover:bg-brand-primary hover:text-black transition-all cursor-pointer"
            title="Locate Me"
          >
            <Crosshair size={18} />
          </button>
          <div className="absolute top-12 left-1/2 -translate-x-1/2 invisible opacity-0 scale-95 group-hover/locate:visible group-hover/locate:opacity-100 group-hover/locate:scale-100 bg-black/95 border border-brand-primary/30 text-brand-primary text-[9px] font-mono font-bold tracking-widest uppercase px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-[0_0_15px_rgba(0,242,255,0.25)] pointer-events-none transition-all duration-200 z-[110]">
            Locate Me
          </div>
        </div>

        {/* Map Type Selector */}
        <div className="relative group/maptype">
          <button 
            onClick={() => setShowMapTypes(!showMapTypes)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/60 hover:bg-white/20 hover:text-white transition-all cursor-pointer"
            style={{ color: showMapTypes ? currentTheme.primary : '' }}
            title="Map Layer Types"
          >
            <Layers size={18} />
          </button>

          {!showMapTypes && (
            <div className="absolute top-12 left-1/2 -translate-x-1/2 invisible opacity-0 scale-95 group-hover/maptype:visible group-hover/maptype:opacity-100 group-hover/maptype:scale-100 bg-black/95 border border-brand-primary/30 text-brand-primary text-[9px] font-mono font-bold tracking-widest uppercase px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-[0_0_15px_rgba(0,242,255,0.25)] pointer-events-none transition-all duration-200 z-[110]">
              Map Style
            </div>
          )}

          <AnimatePresence>
            {showMapTypes && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMapTypes(false)} />
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-48 rounded-2xl border border-white/10 bg-black/90 p-2 backdrop-blur-2xl z-20 shadow-2xl"
                >
                  {mapOptions.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setMapType(opt.id);
                        setShowMapTypes(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition-all cursor-pointer ${
                        mapType === opt.id 
                        ? 'bg-brand-primary text-black font-bold' 
                        : 'text-white/60 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <opt.icon size={16} />
                      <span className="text-xs uppercase tracking-widest">{opt.label}</span>
                    </button>
                  ))}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Theme Selector */}
        <div className="relative group/themesel">
          <button 
            onClick={() => setShowThemes(!showThemes)}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-widest text-white/60 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
            style={{ color: showThemes ? currentTheme.primary : '' }}
            title="Change Visual Theme"
          >
            <Palette size={16} />
            {currentTheme.label}
            <ChevronDown size={14} className={`transition-transform ${showThemes ? 'rotate-180' : ''}`} />
          </button>

          {!showThemes && (
            <div className="absolute top-12 left-1/2 -translate-x-1/2 invisible opacity-0 scale-95 group-hover/themesel:visible group-hover/themesel:opacity-100 group-hover/themesel:scale-100 bg-black/95 border border-brand-primary/30 text-brand-primary text-[9px] font-mono font-bold tracking-widest uppercase px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-[0_0_15px_rgba(0,242,255,0.25)] pointer-events-none transition-all duration-200 z-[110]">
              Visual Themes
            </div>
          )}

          <AnimatePresence>
            {showThemes && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowThemes(false)} />
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 grid w-80 grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-black/90 p-3 backdrop-blur-2xl z-20 shadow-2xl"
                >
                  {Object.values(THEMES).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setTheme(t.id);
                        setShowThemes(false);
                      }}
                      className={`flex flex-col gap-2 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                        theme === t.id 
                        ? 'border-brand-primary bg-brand-primary/10' 
                        : 'border-white/5 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-white/80">{t.label}</span>
                        <div className="h-2 w-2 rounded-full shadow-[0_0_8px_currentColor]" style={{ backgroundColor: t.primary, color: t.primary }}></div>
                      </div>
                      <div className="flex gap-1">
                        <div className="h-1 flex-1 rounded-full opacity-50" style={{ backgroundColor: t.primary }}></div>
                        <div className="h-1 flex-1 rounded-full opacity-50" style={{ backgroundColor: t.secondary }}></div>
                        <div className="h-1 flex-1 rounded-full opacity-50" style={{ backgroundColor: t.bg }}></div>
                      </div>
                    </button>
                  ))}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        <div className="flex rounded-full border border-white/10 bg-white/5 p-1 relative group/viewmode">
          <button 
            onClick={() => setViewMode('globe')}
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'globe' ? 'bg-brand-primary text-black' : 'text-white/60 hover:text-white'
            }`}
            title="Switch to 3D Globe View"
          >
            <GlobeIcon size={14} /> GLOBE
          </button>
          <button 
            onClick={() => setViewMode('map')}
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'map' ? 'bg-brand-primary text-black' : 'text-white/60 hover:text-white'
            }`}
            title="Switch to flat 2D Map View"
          >
            <MapIcon size={14} /> MAP
          </button>
          <div className="absolute top-12 left-1/2 -translate-x-1/2 invisible opacity-0 scale-95 group-hover/viewmode:visible group-hover/viewmode:opacity-100 group-hover/viewmode:scale-100 bg-black/95 border border-brand-primary/30 text-brand-primary text-[9px] font-mono font-bold tracking-widest uppercase px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-[0_0_15px_rgba(0,242,255,0.25)] pointer-events-none transition-all duration-200 z-[110]">
            Toggle Dimension
          </div>
        </div>

        <div className="relative group/notif">
          <button className="relative rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white transition-all cursor-pointer" title="Orbit Notifications">
            <Bell size={20} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand-primary ring-4 ring-black/20 animate-pulse"></span>
          </button>
          <div className="absolute top-12 left-1/2 -translate-x-1/2 invisible opacity-0 scale-95 group-hover/notif:visible group-hover/notif:opacity-100 group-hover/notif:scale-100 bg-black/95 border border-brand-primary/30 text-brand-primary text-[9px] font-mono font-bold tracking-widest uppercase px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-[0_0_15px_rgba(0,242,255,0.25)] pointer-events-none transition-all duration-200 z-[110]">
            System Status
          </div>
        </div>
      </div>
    </nav>
  );
}
