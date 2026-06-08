import { motion, AnimatePresence } from 'motion/react';
import { 
  Navigation, 
  MapPin, 
  X, 
  ChevronRight, 
  Car, 
  Bike, 
  Footprints,
  Clock,
  ArrowRight,
  Sparkles,
  Info
} from 'lucide-react';
import { TravelMode } from '../constants/themes';
import { useState } from 'react';

interface Step {
  distance: number;
  time: number;
  text: string;
  type: string;
  index: number;
}

interface AIResponse {
  suggestedMode: TravelMode;
  strategy: string;
  reasoning: string;
  additionalWaypoints?: { lat: number; lng: number; name: string }[];
}

interface NavigationPanelProps {
  instructions: Step[];
  origin: [number, number];
  destination: [number, number] | null;
  onClose: () => void;
  travelMode: TravelMode;
  setTravelMode: (mode: TravelMode) => void;
  setWaypoints: (waypoints: { lat: number; lng: number; name?: string }[]) => void;
  userContext?: any;
}

export default function NavigationPanel({ 
  instructions, 
  origin,
  destination, 
  onClose, 
  travelMode,
  setTravelMode,
  setWaypoints,
  userContext
}: NavigationPanelProps) {
  const [aiSuggestion, setAiSuggestion] = useState<AIResponse | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);

  if (!destination) return null;

  const handleAIOptimize = async () => {
    setIsOptimizing(true);
    try {
      const response = await fetch('/api/ai/route-suggestion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin,
          destination,
          preferences: ['scenic', 'optimized'],
          history: userContext || []
        })
      });
      const data = await response.json();
      setAiSuggestion(data);
      if (data.suggestedMode) {
        setTravelMode(data.suggestedMode);
      }
      if (data.additionalWaypoints) {
        setWaypoints(data.additionalWaypoints);
      }
    } catch (error) {
      console.error("AI Optimization failed:", error);
    } finally {
      setIsOptimizing(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -300 }}
      className="absolute left-24 top-24 z-40 w-96 max-h-[calc(100vh-200px)] flex flex-col"
    >
      <div className="glass rounded-[32px] border border-white/10 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-brand-primary/10 p-6 border-b border-white/5">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-brand-primary h-10 w-10 rounded-xl flex items-center justify-center text-black shadow-lg">
                <Navigation size={20} />
              </div>
              <div>
                <h3 className="font-bold text-lg leading-none">Navigation</h3>
                <span className="text-[10px] uppercase tracking-widest text-white/40">Real-time Pathfinding</span>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="h-8 w-8 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:bg-white/10 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* Mode Selector */}
          <div className="flex gap-2 p-1 bg-white/5 rounded-2xl border border-white/5 mb-4">
            {[
              { id: 'car', icon: Car },
              { id: 'bicycle', icon: Bike },
              { id: 'foot', icon: Footprints },
            ].map((mode) => (
              <button
                key={mode.id}
                onClick={() => setTravelMode(mode.id as TravelMode)}
                className={`flex-1 flex items-center justify-center py-2.5 rounded-xl transition-all ${
                  travelMode === mode.id 
                  ? 'bg-brand-primary text-black font-bold shadow-lg' 
                  : 'text-white/40 hover:text-white hover:bg-white/5'
                }`}
              >
                <mode.icon size={18} />
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs font-bold text-white/60 px-2 mt-4">
            <div className="flex items-center gap-2">
              <MapPin size={14} className="text-red-500" />
              <span>Target: {destination[0].toFixed(4)}, {destination[1].toFixed(4)}</span>
            </div>
            <button 
              onClick={handleAIOptimize}
              disabled={isOptimizing}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border border-brand-primary/20 bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-black transition-all ${isOptimizing ? 'opacity-50 animate-pulse' : ''}`}
            >
              <Sparkles size={14} />
              <span>{isOptimizing ? 'Analyzing...' : 'AI Optimize'}</span>
            </button>
          </div>
        </div>

        {/* AI Suggestion Box */}
        <AnimatePresence>
          {aiSuggestion && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-brand-primary/5 border-b border-brand-primary/10 px-6 py-4"
            >
              <div className="flex items-start gap-3">
                <div className="bg-brand-primary/20 p-2 rounded-lg text-brand-primary">
                  <Info size={16} />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-brand-primary mb-1">
                    AI Suggestion: {aiSuggestion.strategy}
                  </h4>
                  <p className="text-xs text-white/70 italic leading-relaxed">
                    "{aiSuggestion.reasoning}"
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scrollable Instructions */}
        <div className="flex-1 overflow-y-auto p-6 no-scrollbar">
          {instructions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-white/40">
              <div className="animate-spin-slow mb-4 border-2 border-brand-primary/20 border-t-brand-primary h-10 w-10 rounded-full" />
              <p className="text-sm">Calculating optimal path...</p>
            </div>
          ) : (
            <div className="space-y-6 relative">
              {/* Path Line */}
              <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-white/10" />
              
              {instructions.map((step, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex gap-4 relative z-10"
                >
                  <div className={`h-8 w-8 rounded-full border-2 bg-black flex items-center justify-center shrink-0 ${
                    i === 0 ? 'border-brand-primary text-brand-primary' : 'border-white/10 text-white/20'
                  }`}>
                    {i === 0 ? <Clock size={14} /> : (i === instructions.length - 1 ? <MapPin size={14} /> : <div className="h-1 w-1 rounded-full bg-white/20" />)}
                  </div>
                  <div>
                    <p className={`text-sm leading-relaxed ${i === 0 ? 'text-white font-medium' : 'text-white/60'}`}>
                      {step.text}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[10px] font-bold text-brand-primary/60 uppercase tracking-widest">
                       <span>{Math.round(step.distance)}m</span>
                       <div className="h-1 w-1 rounded-full bg-white/10" />
                       <span className="flex items-center gap-1">
                          <ArrowRight size={10} />
                          Next Leg
                       </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-white/5 border-t border-white/5 text-center">
           <p className="text-[10px] text-white/20 uppercase tracking-[0.2em]">Atmospheric Navigation Active</p>
        </div>
      </div>
    </motion.div>
  );
}
