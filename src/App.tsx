import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe as GlobeIcon, 
  Map as MapIcon, 
  History, 
  Plus, 
  Minus,
  Search, 
  Settings, 
  PanelLeft, 
  MessageSquare,
  BarChart3,
  User as UserIcon,
  LogOut,
  Navigation,
  Globe,
  MapPin,
  X,
  Compass,
  Sparkles
} from 'lucide-react';
import WorldGlobe from './components/Globe';
import CosmicControlPanel from './components/CosmicControlPanel';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import AIChat from './components/AIChat';
import DiscoveryPanel from './components/DiscoveryPanel';
import NewMemoryModal from './components/NewMemoryModal';
import MemoryCard from './components/MemoryCard';
import Atmosphere from './components/Atmosphere';
import { auth, db } from './lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { subscribeToMemories, getUserStats, saveMemory } from './lib/db';
import NavigationPanel from './components/NavigationPanel';
import { THEMES, ThemeType, MapType, TravelMode } from './constants/themes';
import { EXPLORATION_PRESETS, ExplorationNode } from './constants/places';
import PlaceDetailPanel from './components/PlaceDetailPanel';
import { getLevelAndProgress, getCumulativeXpForLevel, ProgressState, awardXp, calculateStatsXp } from './lib/xp';

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);

  interface SearchHistoryItem {
    id: string;
    query: string;
    timestamp: string;
    lat?: number;
    lng?: number;
    locationName?: string;
  }

  // Real-time progressive leveling system states
  const [actionsXp, setActionsXp] = useState<number>(() => {
    try {
      const stored = localStorage.getItem('sarvatra_guest_actions_xp');
      return stored ? parseInt(stored, 10) : 0;
    } catch {
      return 0;
    }
  });

  interface XpToast {
    id: string;
    amount: number;
    reason: string;
  }
  const [xpToasts, setXpToasts] = useState<XpToast[]>([]);
  const [levelUpPulse, setLevelUpPulse] = useState(false);
  const [showLevelUpCard, setShowLevelUpCard] = useState<number | null>(null);

  // Keep references to prevent listener closure issues
  const userRef = useRef<FirebaseUser | null>(null);
  
  const awardXpPoints = useCallback((amount: number, reason: string) => {
    setActionsXp((prevActionsXp) => {
      const nextActionsXp = prevActionsXp + amount;
      const currentUser = userRef.current;

      // Save to localStorage
      const storageKey = currentUser ? `actions_xp_${currentUser.uid}` : 'sarvatra_guest_actions_xp';
      localStorage.setItem(storageKey, nextActionsXp.toString());

      // Save to Firestore if logged in
      if (currentUser) {
        const userRefDoc = doc(db, 'users', currentUser.uid);
        setDoc(userRefDoc, {
          stats: { actionsXp: nextActionsXp }
        }, { merge: true }).catch(err => console.warn("Failed to update XP on firestore:", err));
      }

      // Add floating toast
      const toastId = Math.random().toString(36).substring(2, 9);
      setXpToasts(prev => [...prev, { id: toastId, amount, reason }]);
      setTimeout(() => {
        setXpToasts(prev => prev.filter(t => t.id !== toastId));
      }, 3500);

      return nextActionsXp;
    });
  }, []);

  const [stats, setStats] = useState<any>(null);

  // Derived state: total XP is composed of historical base (5460 XP) + active tracking metrics + dynamic live actions
  const statsXpResponse = calculateStatsXp(stats);
  const totalXp = 5460 + statsXpResponse.total + actionsXp;

  // Track Level triggers separately to reward dynamic leveling-up celebrations
  const prevLevelRef = useRef<number | null>(null);
  const currentProgress = getLevelAndProgress(totalXp);
  
  useEffect(() => {
    if (prevLevelRef.current === null) {
      prevLevelRef.current = currentProgress.level;
      return;
    }
    if (currentProgress.level > prevLevelRef.current) {
      // LEVEL UP CELEBRATION!
      setLevelUpPulse(true);
      setShowLevelUpCard(currentProgress.level);
      setTimeout(() => setLevelUpPulse(false), 2000);
    }
    prevLevelRef.current = currentProgress.level;
  }, [currentProgress.level]);

  // Migrate legacy total XP to action-based XP if running for first time
  useEffect(() => {
    const rawTotal = localStorage.getItem('sarvatra_guest_xp');
    const rawActions = localStorage.getItem('sarvatra_guest_actions_xp');
    if (rawTotal && !rawActions) {
      const total = parseInt(rawTotal, 10);
      const metricsXp = calculateStatsXp(stats).total;
      const derivedActions = Math.max(0, total - 5460 - metricsXp);
      setActionsXp(derivedActions);
      localStorage.setItem('sarvatra_guest_actions_xp', derivedActions.toString());
    }
  }, [stats]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    const handleXpAward = (e: any) => {
      const { amount, reason } = e.detail || {};
      if (amount) {
        awardXpPoints(amount, reason);
      }
    };
    window.addEventListener('sarvatra-award-xp', handleXpAward);
    return () => window.removeEventListener('sarvatra-award-xp', handleXpAward);
  }, [awardXpPoints]);

  const [activeTab, setActiveTab] = useState<'explore' | 'history' | 'memories' | 'stats'>('explore');
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>(() => {
    try {
      const stored = localStorage.getItem('sarvatra_search_history');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const addToHistory = (query: string, locationData?: { lat: number; lng: number; name: string }) => {
    if (!query || !query.trim()) return;
    
    const newItem: SearchHistoryItem = {
      id: Math.random().toString(36).substring(2, 9),
      query: query.trim(),
      timestamp: new Date().toISOString(),
      lat: locationData?.lat,
      lng: locationData?.lng,
      locationName: locationData?.name
    };
    
    // Realtime progressive system: search awards 50 XP
    awardXp(50, `Beacon Synced: ${query.trim()}`);
    
    setSearchHistory(prev => {
      const filtered = prev.filter(item => item.query.toLowerCase() !== query.trim().toLowerCase());
      const updated = [newItem, ...filtered].slice(0, 50);
      localStorage.setItem('sarvatra_search_history', JSON.stringify(updated));
      return updated;
    });
  };
  const [theme, setTheme] = useState<ThemeType>('tech');
  const [mapType, setMapType] = useState<MapType>('dark');
  const [mapCenter, setMapCenter] = useState<[number, number]>([20, 0]);
  const [travelMode, setTravelMode] = useState<TravelMode>('car');
  const [destination, setDestination] = useState<[number, number] | null>(null);
  const [waypoints, setWaypoints] = useState<{ lat: number; lng: number; name?: string }[]>([]);
  const [instructions, setInstructions] = useState<any[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [newMemoryOpen, setNewMemoryOpen] = useState(false);
  const [memories, setMemories] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'globe' | 'map'>('globe');
  const [zoom, setZoom] = useState(13);
  const [altitude, setAltitude] = useState(2.5);
  const [hudStatus, setHudStatus] = useState<string | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<ExplorationNode | null>(null);
  const [isDetailPanelOpen, setIsDetailPanelOpen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [discoveryVisible, setDiscoveryVisible] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  const currentTheme = THEMES[theme];

  const handleGeolocation = (explicit = false) => {
    if (explicit) {
      setHudStatus("BEACON SYNCHRONIZATION: ACQUIRING GPS COORDINATES...");
      setSelectedPlace(null);
      setDestination(null);
    }
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          if (typeof lat === 'number' && typeof lng === 'number' && !isNaN(lat) && !isNaN(lng)) {
            setMapCenter([lat, lng]);
            setZoom(13);
            if (viewMode === 'globe') {
              setAltitude(2.5);
            }
            if (explicit) {
              setHudStatus(`BEACON LOCKED: POSITION REFRESHED [LAT: ${lat.toFixed(4)}, LNG: ${lng.toFixed(4)}]`);
              setTimeout(() => {
                setHudStatus(null);
              }, 2500);
            }
          }
        },
        (error) => {
          console.error("Geolocation error:", error);
          if (explicit) {
            // Simulated fallback to provide a satisfying mock experience for iframe-sandboxed users
            const fallbackLat = 40.7128; // New York
            const fallbackLng = -74.0060;
            setMapCenter([fallbackLat, fallbackLng]);
            setZoom(13);
            if (viewMode === 'globe') {
              setAltitude(2.5);
            }
            setHudStatus("SANDBOX DETECTED: AUTO-ESTABLISHING VIRTUAL GPS BEACON IN NYC");
            setTimeout(() => {
              setHudStatus(null);
            }, 3000);
          }
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    } else if (explicit) {
      const fallbackLat = 40.7128;
      const fallbackLng = -74.0060;
      setMapCenter([fallbackLat, fallbackLng]);
      setZoom(13);
      if (viewMode === 'globe') {
        setAltitude(2.5);
      }
      setHudStatus("ACCESS DEGRADED: SECURE BACKUP CHANNELS ACTIVE [NYC]");
      setTimeout(() => {
        setHudStatus(null);
      }, 3000);
    }
  };

  useEffect(() => {
    handleGeolocation();
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty('--brand-primary', currentTheme.primary);
    document.documentElement.style.setProperty('--brand-secondary', currentTheme.secondary);
    document.documentElement.style.setProperty('--bg-main', currentTheme.bg);
  }, [theme]);

  // Dimension & theme tracking triggers for realtime XP progression
  const initialViewModeRef = useRef(viewMode);
  useEffect(() => {
    if (viewMode !== initialViewModeRef.current) {
      awardXp(25, `Dimensional Alignment: ${viewMode === 'globe' ? '3D Globe' : '2D Map'}`);
      initialViewModeRef.current = viewMode;
    }
  }, [viewMode]);

  const initialThemeRef = useRef(theme);
  useEffect(() => {
    if (theme !== initialThemeRef.current) {
      awardXp(25, `Quantum Theme: ${theme.toUpperCase()}`);
      initialThemeRef.current = theme;
    }
  }, [theme]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
      if (u) {
        subscribeToMemories(u.uid, setMemories);
        getUserStats(u.uid).then((statsData) => {
          setStats(statsData);
          if (statsData) {
            if (typeof statsData.actionsXp === 'number') {
              setActionsXp(statsData.actionsXp);
            } else {
              const stored = localStorage.getItem(`actions_xp_${u.uid}`);
              if (stored) {
                setActionsXp(parseInt(stored, 10));
              } else {
                // Compatibility layer: see if they have old totalXp saved
                if (typeof statsData.totalXp === 'number') {
                  const sXp = calculateStatsXp(statsData).total;
                  const derivedActions = Math.max(0, statsData.totalXp - 5460 - sXp);
                  setActionsXp(derivedActions);
                  localStorage.setItem(`actions_xp_${u.uid}`, derivedActions.toString());
                } else {
                  setActionsXp(0);
                }
              }
            }
          }
        });
      } else {
        const stored = localStorage.getItem('sarvatra_guest_actions_xp');
        if (stored) {
          setActionsXp(parseInt(stored, 10));
        } else {
          setActionsXp(0);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (selectedPlace) {
      setIsDetailPanelOpen(true);
    } else {
      setIsDetailPanelOpen(false);
    }
  }, [selectedPlace]);

  useEffect(() => {
    if (searchQuery) {
      setDiscoveryVisible(true);
    }
  }, [searchQuery]);

  const handleLogin = async () => {
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      if (err?.code === 'auth/cancelled-popup-request' || err?.message?.includes('cancelled-popup-request')) {
        console.warn("Authentication popup cancelled or duplicate request discarded.");
      } else {
        console.error("Login failed", err);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    auth.signOut();
  };

  const handleDestinationSelect = async (lat: number, lng: number) => {
    if (isNaN(lat) || isNaN(lng)) return;
    setDestination([lat, lng]);
    setWaypoints([]); // Clear waypoints when new destination selected
    setInstructions([]); // Reset instructions when new destination selected

    // Start coordinates transition animations
    if (viewMode === 'globe') {
      setMapCenter([lat, lng]);
      setAltitude(0.55); // Dive deep into the atmosphere
      setHudStatus("ORBITAL ROTATION: LOCKING ON PLANET TRANSVERSE AXIS...");

      setTimeout(() => {
        setHudStatus("COORDINATE LOCK SECURED. INTERPOLATING RADAR FEED...");

        setTimeout(() => {
          setViewMode('map');
          setZoom(15); // Dive further into precision vector zoom
          setHudStatus("SATELLITE DOWNLINK ESTABLISHED. AUTO-ZOOM ACTIVE.");

          setTimeout(() => {
            setHudStatus(null);
          }, 1500);
        }, 900);
      }, 1400);
    } else {
      setMapCenter([lat, lng]);
      setZoom(15);
      setHudStatus("COORDINATE VECTOR RESET: ALIGNING SAT FEED...");
      setTimeout(() => {
        setHudStatus(null);
      }, 1600);
    }

    // Trigger dynamic geological reverse geocoding & enrichment on click
    try {
      setHudStatus("ORBITAL ARCHIVE: COGNIZING TARGET SPECTRUM...");
      const geoUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
      const res = await fetch(geoUrl, {
        headers: {
          'Accept-Language': 'en'
        }
      });
      const geoData = await res.json();
      const addr = geoData?.address || {};
      const placeName = addr.tourism || addr.monument || addr.attraction || addr.amenity || addr.shop || addr.park || addr.mall || geoData?.display_name?.split(',')[0] || `Sector [${lat.toFixed(3)}, ${lng.toFixed(3)}]`;
      const city = addr.city || addr.town || addr.village || addr.suburb || addr.municipality || addr.county || "";
      const country = addr.country || "Earth Core";

      const enrichRes = await fetch("/api/ai/enrich-place", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat,
          lng,
          name: `${placeName}, ${city ? city + ', ' : ''}${country}`
        })
      });

      if (enrichRes.ok) {
        const enriched = await enrichRes.json();
        setSelectedPlace(enriched);
        setHudStatus(`ENERGY BEACON GENERATED: LOCK-ON AT ${enriched.name.toUpperCase()}`);
      } else {
        throw new Error("Backend enrichment failed");
      }
    } catch (err) {
      console.error("Failed to dynamically enrich coordinate lock", err);
      // Fallback
      setSelectedPlace({
        name: `Locus Point ${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        city: "Unknown Sector",
        country: "Earth Core",
        lat,
        lng,
        desc: `Autonomous coordinates aligned at [${lat.toFixed(4)}, ${lng.toFixed(4)}]. Standard orbital register active.`,
        image: "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1200&q=80",
        facts: [
          `Satellite locking sector verification successful.`,
          `No primary preloaded historic files found within 5km radius.`,
          `Sustained atmospheric telemetry holds within default metrics.`
        ],
        history: "These specific geomorphic credentials lack deep ancestral documentation but remain active under SARVATRA monitoring.",
        culture: "Standard contemporary regional practices and lifestyle index apply.",
        landmarks: ["Physical Landmark Beacon", "Atmospheric Tracker"],
        weather: "Varies dynamically",
        insights: "Verify local security details, path terrain, and weather maps before physical presence.",
        category: "Historical",
        typeOfPlace: "Scenic Lookout",
        importanceOfPlace: "Modern navigation coordinate vector."
      });
    } finally {
      setTimeout(() => {
        setHudStatus(null);
      }, 3500);
    }
  };

  const handleSelectPlace = (place: ExplorationNode) => {
    if (!place || isNaN(place.lat) || isNaN(place.lng)) return;
    addToHistory(place.name, { lat: place.lat, lng: place.lng, name: place.name });
    setSelectedPlace(place);
    setMapCenter([place.lat, place.lng]);
    setZoom(16); // High-precision extreme zoom
    setViewMode('map'); // Smoothly transition from globe to map view instantly
    setHudStatus(`QUANTUM BEACON LOCK: ENABLING SAT FEED AT ${place.name.toUpperCase()}...`);

    setTimeout(() => {
      setHudStatus(null);
    }, 2800);
  };

  const handleLocationSelect = async (lat: number, lng: number, name: string) => {
    if (isNaN(lat) || isNaN(lng)) return;
    addToHistory(name, { lat, lng, name });
    
    // Attempt fuzzy alignment to preset node list
    const preset = EXPLORATION_PRESETS.find(p => p.name === name || (Math.abs(p.lat - lat) < 0.01 && Math.abs(p.lng - lng) < 0.01));
    if (preset) {
      handleSelectPlace(preset);
      return;
    }

    // Since it's not a preset, let's treat it as a dynamic location!
    setSelectedPlace(null);
    setMapCenter([lat, lng]);
    setZoom(16);
    setViewMode('map');

    try {
      setHudStatus(`BEACON ALIGNMENT: COGNIZING TARGET SPECTRUM AT ${name.toUpperCase()}...`);
      
      const enrichRes = await fetch("/api/ai/enrich-place", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat,
          lng,
          name
        })
      });

      if (enrichRes.ok) {
        const enriched = await enrichRes.json();
        setSelectedPlace(enriched);
        setHudStatus(`ENERGY BEACON GENERATED: LOCK-ON AT ${enriched.name.toUpperCase()}`);
      } else {
        throw new Error("Backend enrichment failed");
      }
    } catch (err) {
      console.error("Dynamic place search enrichment failed", err);
      // Fallback
      setSelectedPlace({
        name: name,
        city: "",
        country: "Earth Core",
        lat,
        lng,
        desc: `Autonomous coordinates aligned for ${name}. Standard orbital register active.`,
        image: "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1200&q=80",
        facts: [
          `Satellite locking sector verification successful.`,
          `Real-time dossiers loaded dynamically.`,
          `Telemetry feeds hold within baseline parameters.`
        ],
        history: `Historical registry compiled for ${name} over modern developmental iterations.`,
        culture: `Anthropological footprints show regional and modern cultural connections in the local territory.`,
        landmarks: ["Regional Landmark Vector", "Local Center Hub"],
        weather: "Varies dynamically",
        insights: "Standard urban/exploration guidelines are recommended, matching localized recommendations.",
        category: "Historical",
        typeOfPlace: "Scenic Sector",
        importanceOfPlace: "Active exploration vector target."
      });
    } finally {
      setTimeout(() => {
        setHudStatus(null);
      }, 3500);
    }
  };

  return (
    <div 
      className="relative h-screen w-full overflow-hidden text-white selection:bg-brand-primary selection:text-black transition-colors duration-1000"
      style={{ backgroundColor: currentTheme.bg }}
    >
      {/* Background/Globe Layer */}
      <div className={`absolute inset-0 z-1 transition-opacity duration-1000 ${activeTab === 'explore' ? 'opacity-100' : 'opacity-20'}`}>
        <WorldGlobe 
          mode={viewMode} 
          theme={theme} 
          mapType={mapType} 
          center={mapCenter} 
          travelMode={travelMode}
          destination={destination}
          waypoints={waypoints}
          onDestinationSelect={handleDestinationSelect}
          onRouteFound={setInstructions}
          zoom={zoom}
          setZoom={setZoom}
          altitude={altitude}
          setAltitude={setAltitude}
          selectedPlace={selectedPlace}
          onCenterChange={setMapCenter}
        />
      </div>

      {/* Dynamic Satellite HUD Lock Alert Banner */}
      <AnimatePresence>
        {hudStatus && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92, y: -20 }}
            className="absolute top-24 left-1/2 -translate-x-1/2 z-[999] px-6 py-3 rounded-2xl border border-brand-primary/30 bg-black/85 backdrop-blur-xl flex items-center gap-3 shadow-[0_0_30px_rgba(0,242,255,0.25)] text-xs text-brand-primary font-mono select-none"
          >
            <div className="relative flex h-3.5 w-3.5 items-center justify-center">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-primary"></span>
            </div>
            <span className="uppercase tracking-[0.15em] font-medium">{hudStatus}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Atmospheric Effects - Overlay Glow */}
      <div className="absolute inset-0 z-2 pointer-events-none">
        <Atmosphere theme={theme} />
      </div>

      {/* Main UI Overlay */}
      <div className="relative z-10 flex h-full flex-col">
        {/* Navbar */}
        <Navbar 
          viewMode={viewMode}
          setViewMode={setViewMode}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          theme={theme}
          setTheme={setTheme}
          mapType={mapType}
          setMapType={setMapType}
          onLocate={() => handleGeolocation(true)}
          destination={destination}
          onClearDestination={() => setDestination(null)}
          onLocationSelect={handleLocationSelect}
        />

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <Sidebar 
            isOpen={sidebarOpen} 
            setIsOpen={setSidebarOpen} 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            user={user}
            onLogin={handleLogin}
            onLogout={handleLogout}
            level={getLevelAndProgress(totalXp).level}
            xpPercent={getLevelAndProgress(totalXp).percent}
            stats={stats}
            actionsXp={actionsXp}
          />

          {/* Center Space - Discovery/Stats/Etc */}
          <main className="relative flex-1 overflow-y-auto overflow-x-hidden p-6 no-scrollbar">
            <AnimatePresence mode="wait">
              {activeTab === 'explore' && !destination && searchQuery && discoveryVisible && (
                <DiscoveryPanel 
                  query={searchQuery} 
                  onClose={() => {
                    setDiscoveryVisible(false);
                    setSearchQuery('');
                    setHudStatus("PERSPECTIVE COLLAPSED: SECURED MAP FEED");
                    setTimeout(() => setHudStatus(null), 2500);
                  }}
                />
              )}

              {activeTab === 'explore' && destination && (
                <NavigationPanel 
                  instructions={instructions}
                  origin={mapCenter}
                  destination={destination}
                  onClose={() => setDestination(null)}
                  travelMode={travelMode}
                  setTravelMode={setTravelMode}
                  setWaypoints={setWaypoints}
                  userContext={{ stats, memoryCount: memories.length }}
                />
              )}

              {activeTab === 'explore' && controlsVisible && (
                <CosmicControlPanel 
                  viewMode={viewMode}
                  theme={theme}
                  mapCenter={mapCenter}
                  setMapCenter={setMapCenter}
                  onDestinationSelect={handleDestinationSelect}
                  setZoom={setZoom}
                  setAltitude={setAltitude}
                  onSelectPlace={handleSelectPlace}
                  onClose={() => {
                    setControlsVisible(false);
                    setHudStatus("DECK MINIMIZED: FULL FOCUS MAPPING ENGAGED");
                    setTimeout(() => setHudStatus(null), 2500);
                  }}
                />
              )}

              {activeTab === 'explore' && !controlsVisible && (
                <motion.button
                  key="show-controls-btn"
                  initial={{ opacity: 0, scale: 0.9, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -10 }}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => setControlsVisible(true)}
                  className="absolute right-10 top-4 z-40 px-5 py-3 rounded-2xl glass-dark font-sans flex items-center gap-2 text-brand-primary text-xs font-bold uppercase tracking-widest shadow-[0_0_20px_rgba(0,242,255,0.25)] border border-brand-primary/20 hover:border-brand-primary/40 hover:bg-brand-primary/10 transition-all cursor-pointer backdrop-blur-xl"
                >
                  <Compass size={14} className="animate-spin-slow text-brand-primary" />
                  Show Controls
                </motion.button>
              )}

              {activeTab === 'explore' && !destination && searchQuery && !discoveryVisible && (
                <motion.button
                  key="show-discovery-btn"
                  initial={{ opacity: 0, scale: 0.9, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -10 }}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => setDiscoveryVisible(true)}
                  className={`absolute z-40 px-5 py-3 rounded-2xl glass-dark font-sans flex items-center gap-2 text-brand-primary text-xs font-bold uppercase tracking-widest shadow-[0_0_20px_rgba(0,242,255,0.25)] border border-brand-primary/20 hover:border-brand-primary/40 hover:bg-brand-primary/10 transition-all cursor-pointer backdrop-blur-xl ${
                    !controlsVisible ? 'right-56' : 'right-10'
                  } top-4`}
                  style={{ marginRight: !controlsVisible ? '0' : '392px' }}
                >
                  <Sparkles size={14} className="animate-pulse" />
                  Show Perspective
                </motion.button>
              )}

              {activeTab === 'explore' && selectedPlace && isDetailPanelOpen && (
                <PlaceDetailPanel 
                  place={selectedPlace} 
                  onClose={() => {
                    setIsDetailPanelOpen(false);
                    setHudStatus("DOSSIER COLLAPSED: MAP LOCK SUSTAINED");
                    setTimeout(() => setHudStatus(null), 2500);
                  }} 
                  onDeengage={() => {
                    setSelectedPlace(null);
                    setDestination(null);
                    setViewMode('globe');
                    setZoom(13);
                    setAltitude(2.5);
                    handleGeolocation();
                  }}
                  theme={theme}
                />
              )}

              {activeTab === 'explore' && selectedPlace && !isDetailPanelOpen && (
                <motion.div
                  initial={{ opacity: 0, x: 40, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 40, scale: 0.95 }}
                  transition={{ type: 'spring', damping: 25, stiffness: 120 }}
                  className="absolute top-24 right-6 z-[90] flex w-80 flex-col gap-2 rounded-2xl border border-white/10 bg-black/50 p-4 shadow-[0_15px_35px_rgba(0,0,0,0.6)] backdrop-blur-xl"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[8px] font-mono font-bold tracking-[0.2em] text-brand-primary uppercase flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-primary animate-pulse" />
                      BEACON TARGET RECORDED
                    </span>
                    <span className="text-[8px] font-mono text-white/40">
                      {selectedPlace.lat.toFixed(3)}°, {selectedPlace.lng.toFixed(3)}°
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white tracking-tight truncate mt-1">
                    {selectedPlace.name}
                  </h3>
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => setIsDetailPanelOpen(true)}
                      className="flex-grow py-2 text-[10px] uppercase font-bold tracking-widest text-black bg-brand-primary hover:bg-white rounded-xl transition-all shadow-[0_0_12px_rgba(0,242,255,0.2)]"
                    >
                      Restore Profile
                    </button>
                    <button
                      onClick={() => {
                        setSelectedPlace(null);
                        setDestination(null);
                        setViewMode('globe');
                        setZoom(13);
                        setAltitude(2.5);
                        handleGeolocation();
                      }}
                      className="px-3.5 py-2 text-[10px] uppercase font-bold tracking-widest text-white/60 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white rounded-xl transition-all"
                    >
                      De-engage
                    </button>
                  </div>
                </motion.div>
              )}

              {activeTab === 'history' && (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="mx-auto max-w-5xl"
                >
                  <div className="mb-10 flex items-center justify-between">
                    <div>
                      <h2 className="text-4xl font-bold tracking-tight" style={{ fontFamily: currentTheme.font }}>Exploration History</h2>
                      <p className="text-white/40 font-light tracking-widest uppercase text-xs mt-2 font-mono">Radar Log Entries & Coordinate Records</p>
                    </div>
                    {searchHistory.length > 0 && (
                      <button 
                        onClick={() => {
                          if (window.confirm("Are you sure you want to clear search history?")) {
                            setSearchHistory([]);
                            localStorage.removeItem('sarvatra_search_history');
                            setHudStatus("RADAR LOGS CLEARED: HARD DISK RESET");
                            setTimeout(() => setHudStatus(null), 2500);
                          }
                        }}
                        className="flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-red-400 transition-all cursor-pointer"
                      >
                        Purge Radar Logs
                      </button>
                    )}
                  </div>

                  {searchHistory.length === 0 ? (
                    <div className="flex h-96 flex-col items-center justify-center rounded-[40px] border border-white/5 bg-white/5 text-center p-8">
                      <div className="mb-6 rounded-full bg-white/10 p-6 text-white/20">
                        <History size={48} />
                      </div>
                      <h3 className="text-2xl font-bold">No telemetry logs archived</h3>
                      <p className="mt-2 text-white/40 max-w-md">Search for locations, select coordinate nodes, or query local perspectives to populate security logs.</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4">
                      {searchHistory.map((item) => (
                        <div 
                          key={item.id} 
                          className="glass rounded-2xl p-5 border border-white/5 bg-white/5 flex items-center justify-between hover:border-brand-primary/25 hover:bg-white/10 transition-all duration-300 group"
                        >
                          <div className="flex items-center gap-4">
                            <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-brand-primary/10 text-brand-primary border border-brand-primary/20 shrink-0">
                              <Search size={18} />
                            </div>
                            <div>
                              <h4 className="font-bold text-sm text-white uppercase tracking-tight">{item.query}</h4>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[11px] text-white/40 font-mono font-light">
                                {item.lat && item.lng ? (
                                  <span>GPS: {item.lat.toFixed(5)}°, {item.lng.toFixed(5)}°</span>
                                ) : (
                                  <span>Search Query Entry</span>
                                )}
                                <span className="h-1 w-1 bg-white/20 rounded-full" />
                                <span>{new Date(item.timestamp).toLocaleString()}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {item.lat && item.lng && (
                              <button
                                onClick={() => {
                                  setActiveTab('explore');
                                  setMapCenter([item.lat!, item.lng!]);
                                  setZoom(16);
                                  setViewMode('map');
                                  if (item.locationName) {
                                    setSearchQuery(item.locationName);
                                  }
                                  setHudStatus(`FLY-TO LOCK: GEOGRAPHICAL VECTOR LOADED FOR ${item.query.toUpperCase()}`);
                                  setTimeout(() => setHudStatus(null), 2500);
                                }}
                                className="flex items-center gap-1.5 rounded-xl border border-brand-primary/20 bg-brand-primary/5 hover:bg-brand-primary text-brand-primary hover:text-black transition-all px-4 py-2 text-[10px] uppercase tracking-widest font-bold cursor-pointer"
                              >
                                <Navigation size={12} />
                                Fly to Target
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setSearchHistory(prev => {
                                  const updated = prev.filter(h => h.id !== item.id);
                                  localStorage.setItem('sarvatra_search_history', JSON.stringify(updated));
                                  return updated;
                                });
                              }}
                              className="p-2 rounded-xl text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/10 cursor-pointer"
                              title="Delete Record"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'memories' && (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="mx-auto max-w-7xl"
                >
                  <div className="mb-10 flex items-center justify-between">
                    <div>
                      <h2 className="text-4xl font-bold tracking-tight">Memory Vault</h2>
                      <p className="text-white/40 font-light tracking-widest uppercase text-xs mt-2">Geographical Memory Archives</p>
                    </div>
                    <button 
                      onClick={() => setNewMemoryOpen(true)}
                      className="flex items-center gap-2 rounded-full bg-brand-primary px-6 py-3 font-bold text-black shadow-[0_0_20px_rgba(0,242,255,0.3)] transition-transform hover:scale-105"
                    >
                      <Plus size={20} /> New Capsule
                    </button>
                  </div>
                  
                  {memories.length === 0 ? (
                    <div className="flex h-96 flex-col items-center justify-center rounded-[40px] border border-white/5 bg-white/5 text-center">
                      <div className="mb-6 rounded-full bg-white/10 p-6 text-white/20">
                        <Globe size={48} />
                      </div>
                      <h3 className="text-2xl font-bold">No memories recorded yet</h3>
                      <p className="mt-2 text-white/40">Begin your infinite journey by marking your first location.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {memories.map((memory) => (
                        <MemoryCard key={memory.id} memory={memory} />
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'stats' && (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="mx-auto max-w-7xl"
                >
                  <h2 className="mb-10 text-4xl font-bold tracking-tight">Geographic Intelligence</h2>
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {[
                      { label: 'Countries', value: stats?.countriesVisited || 0, icon: Globe },
                      { label: 'Cities', value: stats?.citiesExplored || 0, icon: MapPin },
                      { label: 'km Traveled', value: stats?.totalDistance || 0, icon: Navigation },
                      { label: 'Memories', value: stats?.memoriesCount || 0, icon: History },
                    ].map((s, i) => (
                      <div key={i} className="glass rounded-3xl p-8">
                        <s.icon className="mb-6 text-brand-primary" size={32} />
                        <div className="text-4xl font-black">{s.value}</div>
                        <div className="text-xs font-bold uppercase tracking-widest text-white/40">{s.label}</div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Absolute Bottom Left Map Zoom Controls (horizontal, reduced size) */}
            <AnimatePresence>
              {activeTab === 'explore' && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="fixed bottom-10 z-50 flex flex-row gap-1.5 p-1 rounded-xl bg-black/60 backdrop-blur-xl border border-white/10 shadow-2xl transition-all duration-300"
                  style={{ left: sidebarOpen ? '328px' : '88px' }}
                >
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      if (viewMode === 'globe') setAltitude(prev => Math.max(0.1, prev - 0.4));
                      else setZoom(prev => Math.min(19, prev + 1));
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 border border-white/5 text-white/60 hover:text-brand-primary hover:border-brand-primary/50 hover:bg-white/10 transition-all cursor-pointer"
                    title="Zoom In"
                  >
                    <Plus size={16} />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      if (viewMode === 'globe') setAltitude(prev => Math.min(5, prev + 0.4));
                      else setZoom(prev => Math.max(2, prev - 1));
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 border border-white/5 text-white/60 hover:text-brand-primary hover:border-brand-primary/50 hover:bg-white/10 transition-all cursor-pointer"
                    title="Zoom Out"
                  >
                    <Minus size={16} />
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Float Controls */}
            <div className="fixed bottom-10 right-10 z-50 flex flex-col gap-4">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setChatOpen(!chatOpen)}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-primary text-black shadow-[0_0_20px_rgba(0,242,255,0.4)]"
              >
                <MessageSquare size={24} />
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setNewMemoryOpen(true)}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 backdrop-blur-md border border-white/20"
              >
                <Plus size={24} />
              </motion.button>
            </div>
          </main>
        </div>
      </div>

      {/* Overlays */}
      <AIChat isOpen={chatOpen} onClose={() => setChatOpen(false)} />
      <NewMemoryModal 
        isOpen={newMemoryOpen} 
        onClose={() => setNewMemoryOpen(false)} 
        onSave={async (data) => {
          if (user) {
            try {
              await saveMemory(user.uid, {
                ...data,
                location: { name: data.location, lat: 0, lng: 0 } // Default for now
              });
              // Realtime progressive system: award 250 XP for saving a memory capsule
              awardXp(250, `Milestone Logged: ${data.title || 'Memory'}`);
              setNewMemoryOpen(false);
            } catch (err) {
              console.error("Save failed", err);
            }
          }
        }}
      />

      {/* Loading/Auth Overlay */}
      {authLoading ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#030303] text-white">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center"
          >
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="mx-auto mb-8 h-16 w-16 rounded-full border-2 border-brand-primary/20 border-t-brand-primary"
            />
            <p className="text-xs font-light tracking-widest text-white/50 uppercase font-mono">Synchronizing Quantum Core...</p>
          </motion.div>
        </div>
      ) : !user ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-lg">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="mx-auto mb-8 h-32 w-32 rounded-full border-2 border-brand-primary/20 border-t-brand-primary"
            />
            <h1 className="mb-2 text-6xl font-bold tracking-tighter text-brand-primary">SARVATRA</h1>
            <p className="mb-8 text-xl font-light tracking-widest text-white/60 uppercase">INFINITE PATHS</p>
            <button 
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="flex items-center gap-3 rounded-full bg-white px-10 py-5 font-bold text-black transition-all hover:scale-105 hover:bg-brand-primary active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
            >
              <UserIcon size={20} />
              {isLoggingIn ? "Connecting Beacon..." : "Initiate Discovery"}
            </button>
          </motion.div>
        </div>
      ) : null}

      {/* Real-time progressive system floating XP gains notifications */}
      <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {xpToasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="flex items-center gap-3 rounded-full bg-black/90 border border-brand-primary/30 px-5 py-2.5 shadow-[0_0_20px_rgba(0,242,255,0.2)] text-xs backdrop-blur-md"
            >
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-primary/20 text-brand-primary font-black text-[9px] shadow-[0_0_8px_rgba(0,242,255,0.4)] animate-pulse">
                +
              </div>
              <span className="text-white font-mono font-black tracking-wider text-[11px]">+{toast.amount} XP</span>
              <span className="h-3 w-[1px] bg-white/10" />
              <span className="text-white/60 font-medium">{toast.reason}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Cybernetic Level Up Card Celebration */}
      <AnimatePresence>
        {showLevelUpCard !== null && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 backdrop-blur-xl">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md rounded-[40px] border border-brand-primary/40 bg-gradient-to-b from-[#0e0e0e] to-black p-10 text-center shadow-[0_0_50px_rgba(0,242,255,0.25)] mx-4"
            >
              {/* Pulsating back glow */}
              <div className="absolute inset-0 rounded-[40px] bg-brand-primary/5 blur-3xl pointer-events-none" />
              
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-brand-primary/10 border border-brand-primary/30 text-brand-primary animate-bounce shadow-[0_0_25px_rgba(0,242,255,0.3)]">
                <Sparkles size={28} />
              </div>
              
              <div className="text-[10px] font-mono font-bold tracking-[0.3em] text-brand-primary uppercase mb-1">Explorer Progression</div>
              <h2 className="text-4xl font-black tracking-tighter text-white mb-2">LEVEL UP!</h2>
              <div className="text-white/50 text-xs mb-8">You have unlocked a new cartographic frequency</div>
              
              <div className="relative mx-auto mb-8 flex h-32 w-32 items-center justify-center rounded-3xl border border-white/10 bg-white/5 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-brand-primary/10 to-brand-secondary/10" />
                <div className="text-center">
                  <div className="text-white/40 font-mono text-[10px] tracking-widest uppercase">Now Level</div>
                  <div className="text-6xl font-black text-brand-primary drop-shadow-[0_0_15px_rgba(0,242,255,0.5)]">{showLevelUpCard}</div>
                </div>
              </div>

              <p className="text-white/70 text-sm mb-6 leading-relaxed">
                Your mapping coordinates have completed synchronization. Level {showLevelUpCard} telemetry channels initialized.
              </p>
              
              <button
                onClick={() => setShowLevelUpCard(null)}
                className="w-full py-4 rounded-2xl bg-brand-primary text-black font-extrabold uppercase text-xs tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-[0_0_25px_rgba(0,242,255,0.3)] cursor-pointer"
              >
                Engage Telemetry
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

