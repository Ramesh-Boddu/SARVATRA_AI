import { useEffect, useRef, useState } from 'react';
import Globe from 'react-globe.gl';
import { motion, AnimatePresence } from 'motion/react';
import { ThemeType, THEMES, MapType, TravelMode } from '../constants/themes';
import { ExplorationNode } from '../constants/places';
import Map2D from './Map2D';
import * as THREE from 'three';

const geoUrl = "https://raw.githubusercontent.com/lotusms/world-map-data/main/world.json";

interface WorldGlobeProps {
  mode: 'globe' | 'map';
  theme: ThemeType;
  mapType: MapType;
  center: [number, number];
  travelMode: TravelMode;
  destination: [number, number] | null;
  waypoints?: { lat: number; lng: number; name?: string }[];
  onDestinationSelect: (lat: number, lng: number) => void;
  onRouteFound: (instructions: any[]) => void;
  zoom: number;
  setZoom: (z: number) => void;
  altitude: number;
  setAltitude: (a: number) => void;
  selectedPlace?: ExplorationNode | null;
  onCenterChange?: (center: [number, number]) => void;
}

export default function WorldGlobe({ 
  mode, 
  theme, 
  mapType, 
  center, 
  travelMode, 
  destination, 
  waypoints,
  onDestinationSelect,
  onRouteFound,
  zoom,
  setZoom,
  altitude,
  setAltitude,
  selectedPlace,
  onCenterChange
}: WorldGlobeProps) {
  const globeRef = useRef<any>(null);
  const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });
  const currentTheme = THEMES[theme];

  const globeTextures = {
    satellite: '//unpkg.com/three-globe/example/img/earth-blue-marble.jpg',
    terrain: '//unpkg.com/three-globe/example/img/earth-topology.png',
    street: '//unpkg.com/three-globe/example/img/earth-day.jpg',
    dark: '//unpkg.com/three-globe/example/img/earth-night.jpg', // City lights for dark mode
  };

  useEffect(() => {
    const handleResize = () => {
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    
    // Add clouds safely once globe is loaded
    const checkGlobeReady = setInterval(() => {
      if (globeRef.current) {
        clearInterval(checkGlobeReady);
        const CLOUDS_IMG_URL = '//unpkg.com/three-globe/example/img/earth-clouds.png';
        const CLOUDS_ALT = 0.004;
        const CLOUDS_ROT_SPEED = 0; // Stop cloud rotation

        new THREE.TextureLoader().load(CLOUDS_IMG_URL, cloudsTexture => {
          if (!globeRef.current) return;
          const clouds = new THREE.Mesh(
            new THREE.SphereGeometry(globeRef.current.getGlobeRadius() * (1 + CLOUDS_ALT), 75, 75),
            new THREE.MeshPhongMaterial({ map: cloudsTexture, transparent: true })
          );
          globeRef.current.scene().add(clouds);
        });
      }
    }, 100);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearInterval(checkGlobeReady);
    };
  }, []);

  // Sync controls on change smoothly
  useEffect(() => {
    let timer: any;
    const updateControls = () => {
      if (globeRef.current) {
        const controls = globeRef.current.controls();
        if (controls) {
          controls.enableDamping = true;
          controls.dampingFactor = 0.05;
          controls.autoRotate = false;
          return true;
        }
      }
      return false;
    };

    // Attempt immediate application
    updateControls();

    // Setup fallback polling interval to sync until controls reference is registered
    timer = setInterval(() => {
      if (updateControls()) {
        clearInterval(timer);
      }
    }, 100);

    return () => {
      clearInterval(timer);
    };
  }, []);

  // Handle external camera transition requests defensively to prevent infinite fly loops when user is interactive
  useEffect(() => {
    if (globeRef.current) {
      const currentPov = globeRef.current.pointOfView();
      const latDiff = Math.abs(currentPov.lat - center[0]);
      const lngDiff = Math.abs(currentPov.lng - center[1]);
      const altDiff = Math.abs(currentPov.altitude - altitude);

      // Only fly if target coordinate or zoom changes significantly (external source)
      if (latDiff > 0.5 || lngDiff > 0.5 || altDiff > 0.1) {
        globeRef.current.pointOfView({ lat: center[0], lng: center[1], altitude: altitude }, 1500);
      }
    }
  }, [center, altitude]);

  return (
    <div className="h-full w-full bg-black overflow-hidden relative z-10">
      {/* 3D Cosmic Globe Layer */}
      <div 
        className="absolute inset-0 transition-all duration-[1200ms] cubic-bezier(0.16, 1, 0.3, 1)"
        style={{
          opacity: mode === 'globe' ? 1 : 0,
          transform: mode === 'globe' ? 'scale(1)' : 'scale(0.85)',
          pointerEvents: mode === 'globe' ? 'auto' : 'none',
          zIndex: mode === 'globe' ? 20 : 10
        }}
      >
        <Globe
          ref={globeRef}
          width={dimensions.width}
          height={dimensions.height}
          backgroundColor="rgba(0,0,0,0)"
          globeImageUrl={globeTextures[mapType]}
          bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
          showGraticules={mapType === 'dark'}
          atmosphereColor={currentTheme.primary}
          atmosphereAltitude={0.25}
          showAtmosphere={true}
          onGlobeClick={({ lat, lng }) => onDestinationSelect(lat, lng)}
        />
      </div>

      {/* 2D Satellite/Vector Map Layer */}
      <div 
        className="absolute inset-0 transition-all duration-[1200ms] cubic-bezier(0.16, 1, 0.3, 1)"
        style={{
          opacity: mode === 'map' ? 1 : 0,
          transform: mode === 'map' ? 'scale(1)' : 'scale(1.12)',
          pointerEvents: mode === 'map' ? 'auto' : 'none',
          zIndex: mode === 'map' ? 20 : 10
        }}
      >
        <Map2D 
          mapType={mapType} 
          center={center} 
          zoom={zoom} 
          setZoom={setZoom}
          travelMode={travelMode}
          destination={destination}
          waypoints={waypoints}
          onDestinationSelect={onDestinationSelect}
          onRouteFound={onRouteFound}
          selectedPlace={selectedPlace}
          onCenterChange={onCenterChange}
        />
      </div>
    </div>
  );
}

