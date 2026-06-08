import { MapContainer, TileLayer, Marker, useMap, ZoomControl, useMapEvents } from 'react-leaflet';
import { motion, AnimatePresence } from 'motion/react';
import { MapType, MAP_LAYERS, TravelMode } from '../constants/themes';
import { ExplorationNode } from '../constants/places';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import { useEffect, useState, useRef } from 'react';
import L from 'leaflet';
import 'leaflet-routing-machine';

// Fix for default marker icons in Leaflet
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface Map2DProps {
  mapType: MapType;
  center: [number, number];
  zoom: number;
  setZoom: (z: number) => void;
  travelMode: TravelMode;
  onDestinationSelect?: (lat: number, lng: number) => void;
  destination: [number, number] | null;
  waypoints?: { lat: number; lng: number; name?: string }[];
  onRouteFound?: (instructions: any[]) => void;
  selectedPlace?: ExplorationNode | null;
  onCenterChange?: (center: [number, number]) => void;
}

function RoutingControl({ 
  start, 
  end, 
  waypoints = [],
  mode, 
  onRouteFound 
}: { 
  start: [number, number]; 
  end: [number, number]; 
  waypoints?: { lat: number; lng: number; name?: string }[];
  mode: TravelMode;
  onRouteFound?: (instructions: any[]) => void;
}) {
  const map = useMap();
  const routingControlRef = useRef<any>(null);

  useEffect(() => {
    if (!map || !start || !end) return;
    if (isNaN(start[0]) || isNaN(start[1]) || isNaN(end[0]) || isNaN(end[1])) return;

    // Map travel modes to OSRM profiles
    const profiles = {
      car: 'driving',
      bicycle: 'cycling',
      foot: 'walking'
    };

    // Filter out waypoints that have NaN
    const validWaypoints = waypoints.filter(w => w && !isNaN(w.lat) && !isNaN(w.lng));

    const allWaypoints = [
      L.latLng(start[0], start[1]),
      ...validWaypoints.map(w => L.latLng(w.lat, w.lng)),
      L.latLng(end[0], end[1])
    ];

    // @ts-ignore
    routingControlRef.current = L.Routing.control({
      waypoints: allWaypoints,
      lineOptions: {
        styles: [{ color: '#00f2ff', weight: 4, opacity: 0.7 }],
        extendToWaypoints: true,
        missingRouteTolerance: 10
      },
      show: false,
      addWaypoints: false,
      routeWhileDragging: true,
      fitSelectedRoutes: true,
      // @ts-ignore
      router: L.Routing.osrmv1({
        serviceUrl: `https://router.project-osrm.org/route/v1/${profiles[mode]}`
      })
    }).addTo(map);

    routingControlRef.current.on('routesfound', (e: any) => {
      const routes = e.routes;
      if (routes && routes[0]) {
        onRouteFound?.(routes[0].instructions);
      }
    });

    return () => {
      if (routingControlRef.current && map) {
        map.removeControl(routingControlRef.current);
      }
    };
  }, [map, start, end, mode]);

  return null;
}

function MapEvents({ onClick, onZoomEnd, onCenterChange }: { onClick: (lat: number, lng: number) => void, onZoomEnd: (z: number) => void, onCenterChange?: (center: [number, number]) => void }) {
  useMapEvents({
    click(e) {
      if (e?.latlng && !isNaN(e.latlng.lat) && !isNaN(e.latlng.lng)) {
        onClick(e.latlng.lat, e.latlng.lng);
      }
    },
    zoomend(e) {
      const z = e.target.getZoom();
      if (!isNaN(z)) {
        onZoomEnd(z);
      }
    },
    dragend(e) {
      const c = e.target.getCenter();
      if (c && !isNaN(c.lat) && !isNaN(c.lng) && onCenterChange) {
        onCenterChange([c.lat, c.lng]);
      }
    }
  });
  return null;
}

function ChangeView({ center, zoom }: { center: [number, number], zoom: number }) {
  const map = useMap();
  useEffect(() => {
    if (!center || isNaN(center[0]) || isNaN(center[1]) || isNaN(zoom)) return;
    const currentCenter = map.getCenter();
    const latDiff = Math.abs(currentCenter.lat - center[0]);
    const lngDiff = Math.abs(currentCenter.lng - center[1]);
    const zoomDiff = Math.abs(map.getZoom() - zoom);

    // Only fly if the change is significant (e.g. not from natural dragging/panning)
    if (latDiff > 0.005 || lngDiff > 0.005 || zoomDiff > 0.5) {
      map.flyTo(center, zoom, {
        duration: 1.5,
        easeLinearity: 0.25
      });
    }
  }, [center, zoom]);
  return null;
}

export default function Map2D({ 
  mapType, 
  center, 
  zoom, 
  setZoom,
  travelMode, 
  onDestinationSelect, 
  destination,
  waypoints,
  onRouteFound,
  selectedPlace,
  onCenterChange
}: Map2DProps) {
  const [isLocking, setIsLocking] = useState(false);

  // Fallback sanity configurations to fully immune against NaN coordinates
  const safeCenter: [number, number] = (center && !isNaN(center[0]) && !isNaN(center[1])) ? center : [20, 0];
  const safeDestination: [number, number] | null = (destination && !isNaN(destination[0]) && !isNaN(destination[1])) ? destination : null;
  const safeWaypoints = (waypoints || []).filter(w => w && !isNaN(w.lat) && !isNaN(w.lng));
  const safeSelectedPlace = (selectedPlace && !isNaN(selectedPlace.lat) && !isNaN(selectedPlace.lng)) ? selectedPlace : null;
  const safeZoom = (zoom && !isNaN(zoom)) ? zoom : 13;

  // Trigger high-tech rotation and zoom scan effect on coordinate jumps
  useEffect(() => {
    setIsLocking(true);
    const timer = setTimeout(() => setIsLocking(false), 2200);
    return () => clearTimeout(timer);
  }, [safeCenter[0], safeCenter[1]]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`h-full w-full bg-[#030303] relative overflow-hidden ${isLocking ? 'animate-map-lock' : ''}`}
    >
      <MapContainer 
        center={safeCenter} 
        zoom={safeZoom} 
        className="h-full w-full"
        zoomControl={false}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url={MAP_LAYERS[mapType]}
          maxZoom={19}
        />
        <ChangeView center={safeCenter} zoom={safeZoom} />
        
        <MapEvents 
          onClick={(lat, lng) => onDestinationSelect?.(lat, lng)} 
          onZoomEnd={(z) => setZoom(z)}
          onCenterChange={onCenterChange}
        />
        
        {/* Origin Marker (Current Location) */}
        <Marker 
          key="leaflet-origin-marker"
          position={safeCenter}
          icon={L.divIcon({
            className: 'origin-marker',
            html: `
              <div class="relative flex items-center justify-center">
                <div class="absolute h-8 w-8 bg-brand-primary/20 rounded-full animate-ping"></div>
                <div class="h-4 w-4 bg-brand-primary rounded-full border-2 border-black shadow-lg z-10"></div>
              </div>
            `,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
          })}
        />

        {/* Selected Place Orbit Landmark Marker */}
        {safeSelectedPlace && (
          <Marker 
            key={`leaflet-selected-place-${safeSelectedPlace.name}`}
            position={[safeSelectedPlace.lat, safeSelectedPlace.lng]} 
            icon={L.divIcon({
              className: 'selected-place-marker',
              html: `
                <div class="relative flex items-center justify-center">
                  <!-- Outer double pulsing ring system -->
                  <div class="absolute h-16 w-16 bg-brand-primary/10 rounded-full animate-ping" style="animation-duration: 3s;"></div>
                  <div class="absolute h-10 w-10 bg-brand-primary/20 rounded-full animate-ping" style="animation-duration: 1.5s;"></div>
                  <div class="absolute h-6.5 w-6.5 border border-brand-primary rounded-full animate-spin" style="animation-duration: 6s; border-style: dashed; opacity: 0.8;"></div>
                  
                  <!-- Glowing center beacon -->
                  <div class="h-3 w-3 bg-brand-primary rounded-full border-2 border-black shadow-[0_0_12px_#00f2ff] z-10"></div>
                </div>
              `,
              iconSize: [40, 40],
              iconAnchor: [20, 20]
            })}
          />
        )}

        {/* Destination Marker */}
        {safeDestination && (
          <Marker 
            key={`leaflet-destination-${safeDestination[0]}-${safeDestination[1]}`}
            position={safeDestination} 
            icon={L.divIcon({
              className: 'destination-marker',
              html: `
                <div class="relative flex flex-col items-center">
                  <div class="bg-red-500 rounded-lg p-1.5 shadow-2xl border-2 border-white animate-bounce-slow">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="2">
                      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
                    </svg>
                  </div>
                  <div class="h-2 w-2 bg-red-500 rounded-full blur-[2px] mt-1"></div>
                </div>
              `,
              iconSize: [32, 44],
              iconAnchor: [16, 44]
            })}
          />
        )}

        {/* Routing Engine */}
        {safeDestination && (
          <RoutingControl 
            start={safeCenter} 
            end={safeDestination} 
            waypoints={safeWaypoints}
            mode={travelMode} 
            onRouteFound={onRouteFound}
          />
        )}
      </MapContainer>

      {/* Futuristic Scanline Overlay */}
      <div className="pointer-events-none absolute inset-0 z-[1000] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(0,242,255,0.02),rgba(0,0,255,0.02))] bg-[length:100%_4px,4px_100%] opacity-20"></div>
    </motion.div>
  );
}
