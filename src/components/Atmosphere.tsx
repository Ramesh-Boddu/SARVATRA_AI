import { motion, AnimatePresence } from 'motion/react';
import { ThemeType, THEMES } from '../constants/themes';

interface AtmosphereProps {
  theme: ThemeType;
}

export default function Atmosphere({ theme }: AtmosphereProps) {
  const config = THEMES[theme];

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={theme}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2 }}
          className="relative h-full w-full"
        >
          {/* Base Atmospheric Glow */}
          <div 
            className="absolute inset-0 transition-colors duration-1000"
            style={{ 
              background: `radial-gradient(circle at 50% 50%, ${config.glow} 0%, transparent 80%)`,
              backgroundColor: `${config.bg}22` // Very subtle background fill
            }}
          />

          {/* Theme Specific Overlays */}
          {theme === 'forest' && (
            <div className="absolute inset-0 opacity-20">
              <div className="animate-pulse-slow absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
              {/* Rain/Mist Simulation could go here */}
            </div>
          )}

          {theme === 'tech' && (
            <div className="absolute inset-0 opacity-30">
               <div className="h-full w-full bg-[linear-gradient(rgba(0,242,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,242,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
            </div>
          )}

          {theme === 'mountains' && (
            <div className="absolute inset-0">
               <div className="absolute top-0 h-64 w-full bg-gradient-to-b from-white/10 to-transparent"></div>
            </div>
          )}

          {theme === 'devotional' && (
            <div className="absolute inset-0">
               <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(251,191,36,0.1),transparent)]"></div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
