export type ThemeType = 'adventure' | 'devotional' | 'spiritual' | 'forest' | 'mountains' | 'tech' | 'science' | 'library';
export type MapType = 'satellite' | 'terrain' | 'street' | 'dark';
export type TravelMode = 'car' | 'bicycle' | 'foot';

export interface ThemeConfig {
  id: ThemeType;
  label: string;
  primary: string;
  secondary: string;
  bg: string;
  glass: string;
  atmosphere: string;
  glow: string;
  font: string;
}

export const MAP_LAYERS = {
  satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  terrain: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
  street: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
};

export const THEMES: Record<ThemeType, ThemeConfig> = {
  adventure: {
    id: 'adventure',
    label: 'Adventure',
    primary: '#f97316', // orange-500
    secondary: '#15803d', // green-700
    bg: '#052e16',
    glass: 'rgba(20, 83, 45, 0.2)',
    atmosphere: '#22c55e',
    glow: 'rgba(249, 115, 22, 0.4)',
    font: 'Space Grotesk'
  },
  devotional: {
    id: 'devotional',
    label: 'Devotional',
    primary: '#fbbf24', // amber-400
    secondary: '#c2410c', // orange-700
    bg: '#2d0a0a',
    glass: 'rgba(124, 45, 18, 0.2)',
    atmosphere: '#f59e0b',
    glow: 'rgba(251, 191, 36, 0.5)',
    font: 'Space Grotesk'
  },
  spiritual: {
    id: 'spiritual',
    label: 'Spiritual',
    primary: '#a78bfa', // violet-400
    secondary: '#4c1d95', // violet-900
    bg: '#0f0720',
    glass: 'rgba(76, 29, 149, 0.2)',
    atmosphere: '#8b5cf6',
    glow: 'rgba(167, 139, 250, 0.4)',
    font: 'Space Grotesk'
  },
  forest: {
    id: 'forest',
    label: 'Forest',
    primary: '#4ade80', // green-400
    secondary: '#064e3b', // green-900
    bg: '#021a11',
    glass: 'rgba(6, 78, 59, 0.3)',
    atmosphere: '#10b981',
    glow: 'rgba(74, 222, 128, 0.3)',
    font: 'Space Grotesk'
  },
  mountains: {
    id: 'mountains',
    label: 'Mountains',
    primary: '#e2e8f0', // slate-200
    secondary: '#0ea5e9', // sky-500
    bg: '#0c1d2e',
    glass: 'rgba(14, 165, 233, 0.1)',
    atmosphere: '#ffffff',
    glow: 'rgba(226, 232, 240, 0.3)',
    font: 'Space Grotesk'
  },
  tech: {
    id: 'tech',
    label: 'Tech Park',
    primary: '#00f2ff', // cyan-400
    secondary: '#7000ff', // purple-700
    bg: '#030303',
    glass: 'rgba(0, 242, 255, 0.1)',
    atmosphere: '#00f2ff',
    glow: 'rgba(0, 242, 255, 0.4)',
    font: 'JetBrains Mono'
  },
  science: {
    id: 'science',
    label: 'Science Park',
    primary: '#38bdf8', // sky-400
    secondary: '#1e3a8a', // blue-900
    bg: '#050b1a',
    glass: 'rgba(30, 58, 138, 0.3)',
    atmosphere: '#60a5fa',
    glow: 'rgba(56, 189, 248, 0.3)',
    font: 'Space Grotesk'
  },
  library: {
    id: 'library',
    label: 'Library',
    primary: '#d4d4d8', // zinc-300
    secondary: '#71717a', // zinc-500
    bg: '#18181b',
    glass: 'rgba(161, 161, 170, 0.1)',
    atmosphere: '#a1a1aa',
    glow: 'rgba(212, 212, 216, 0.2)',
    font: 'Inter'
  }
};
