import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getGreatCirclePath } from './SimulationEngine';
import flyingPigeonUrl from './assets/flying_pigeon.png';

// Leaflet marker default icon fix
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

// Helper component to auto-pan and zoom the map to fit the route.
// Uses primitive lat/lng dependencies so it doesn't fire on every render frame.
function MapController({ startCoords, endCoords }) {
  const map = useMap();

  const startLat = startCoords?.lat;
  const startLng = startCoords?.lng;
  const endLat = endCoords?.lat;
  const endLng = endCoords?.lng;

  useEffect(() => {
    if (startLat !== undefined && startLng !== undefined && endLat !== undefined && endLng !== undefined) {
      const bounds = L.latLngBounds([
        [startLat, startLng],
        [endLat, endLng]
      ]);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 6 });
    }
  }, [startLat, startLng, endLat, endLng, map]);

  return null;
}

// Map events helper to handle clicks
function MapEvents({ onMapClick }) {
  useMapEvents({
    click(e) {
      if (onMapClick) {
        onMapClick(e.latlng);
      }
    }
  });
  return null;
}

export default function MapComponent({ 
  startCity, 
  endCity, 
  activeMethods, 
  progressMap, 
  onMapClick, 
  pickingMode 
}) {
  const startCoords = startCity ? { lat: startCity.lat, lng: startCity.lng } : null;
  const endCoords = endCity ? { lat: endCity.lat, lng: endCity.lng } : null;

  // Local state to animate Winston flying back and forth on the map when idle
  const [idleProgress, setIdleProgress] = useState(0);
  const isRacing = Object.keys(progressMap).length > 0;

  useEffect(() => {
    if (isRacing) return;

    let start = Date.now();
    let frameId;
    
    const tick = () => {
      const elapsed = (Date.now() - start) / 1000;
      const duration = 10; // 10 seconds to cross the map
      const t = (elapsed % duration) / duration; // 0.0 to 1.0
      
      // Move pigeon along the line (0 to 100)
      setIdleProgress(t * 100);
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isRacing]);

  // Generate 100 points along the Great Circle route
  const pathCoordinates = useMemo(() => {
    if (!startCoords || !endCoords) return [];
    return getGreatCirclePath(startCoords.lat, startCoords.lng, endCoords.lat, endCoords.lng, 100);
  }, [startCoords, endCoords]);

  // Create STABLE Leaflet divIcon references once.
  const staticIcons = useMemo(() => {
    const icons = {
      pigeon: L.divIcon({
        className: 'custom-div-icon',
        html: `<img src="${flyingPigeonUrl}" class="map-flying-pigeon" style="
          width: 48px; 
          height: auto; 
          filter: drop-shadow(0 3px 5px rgba(0,0,0,0.4));
          cursor: pointer;
        " alt="Winston" />`,
        iconSize: [48, 48],
        iconAnchor: [24, 24]
      }),
      dialup: L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="font-size: 26px; transform: translate(-13px, -13px); filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3)); cursor: pointer;">📞</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      }),
      adsl: L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="font-size: 26px; transform: translate(-13px, -13px); filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3)); cursor: pointer;">🐌</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      }),
      lte: L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="font-size: 26px; transform: translate(-13px, -13px); filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3)); cursor: pointer;">📱</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      }),
      fiber100: L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="font-size: 26px; transform: translate(-13px, -13px); filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3)); cursor: pointer;">🌐</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      }),
      gigabit: L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="font-size: 26px; transform: translate(-13px, -13px); filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3)); cursor: pointer;">⚡</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      }),
      starlink: L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="font-size: 26px; transform: translate(-13px, -13px); filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3)); cursor: pointer;">🛰️</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      }),
      '5g': L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="font-size: 26px; transform: translate(-13px, -13px); filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3)); cursor: pointer;">📶</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      }),
      motorcycle: L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="font-size: 26px; transform: translate(-13px, -13px); filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3)); cursor: pointer;">🏍️</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      }),
      airplane: L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="font-size: 26px; transform: translate(-13px, -13px); filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3)); cursor: pointer;">✈️</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      }),
      user_internet: L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="font-size: 26px; transform: translate(-13px, -13px); filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3)); cursor: pointer;">🏠</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      })
    };
    return icons;
  }, []);

  // Render method markers along the path based on progress
  const markers = useMemo(() => {
    if (pathCoordinates.length === 0) return [];

    return activeMethods.map(method => {
      // If racing, use actual simulation progress.
      // If idle, show Winston flying along the path as a preview loop.
      let progress = 0;
      if (isRacing) {
        progress = progressMap[method.id] || 0;
      } else if (method.id === 'pigeon') {
        progress = idleProgress;
      }

      const index = Math.min(
        pathCoordinates.length - 1,
        Math.floor((progress / 100) * pathCoordinates.length)
      );
      const position = pathCoordinates[index];
      const icon = staticIcons[method.id] || staticIcons.user_internet;

      return {
        id: method.id,
        name: method.name,
        icon,
        position,
        progress
      };
    });
  }, [pathCoordinates, activeMethods, progressMap, isRacing, idleProgress, staticIcons]);

  // Cursor and height properties
  const containerStyle = useMemo(() => {
    return { 
      cursor: pickingMode ? 'crosshair' : 'grab', 
      height: '100%', 
      minHeight: '450px',
      width: '100%', 
      borderRadius: '6px', 
      zIndex: 1 
    };
  }, [pickingMode]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      
      {/* Banner overlay when in picking mode */}
      {pickingMode && (
        <div style={{
          position: 'absolute',
          top: '12px',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: pickingMode === 'source' ? '#2563eb' : '#dc2626',
          color: 'white',
          padding: '8px 16px',
          borderRadius: '20px',
          zIndex: 1000,
          fontWeight: 'bold',
          fontSize: '0.8rem',
          boxShadow: '0 4px 6px rgba(0,0,0,0.15)',
          pointerEvents: 'none',
          letterSpacing: '0.02em',
          textTransform: 'uppercase',
          animation: 'fadeIn 0.2s ease-out'
        }}>
          📍 Click map to set {pickingMode === 'source' ? 'Start' : 'Finish'} Location
        </div>
      )}

      <MapContainer
        center={startCoords ? [startCoords.lat, startCoords.lng] : [20, 0]}
        zoom={startCoords ? 4 : 2}
        style={containerStyle}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        {/* Click handler */}
        <MapEvents onMapClick={onMapClick} />

        {/* Dashed route path */}
        {pathCoordinates.length > 0 && (
          <Polyline
            positions={pathCoordinates}
            color="#1e293b"
            weight={2.5}
            dashArray="6, 8"
            opacity={0.7}
          />
        )}

        {/* Start Marker */}
        {startCoords && (
          <Marker position={[startCoords.lat, startCoords.lng]}>
            <Popup>
              <strong>Start: {startCity.name}</strong><br />
              Lat: {startCoords.lat.toFixed(4)}, Lng: {startCoords.lng.toFixed(4)}
            </Popup>
          </Marker>
        )}

        {/* Destination Marker */}
        {endCoords && (
          <Marker position={[endCoords.lat, endCoords.lng]}>
            <Popup>
              <strong>Destination: {endCity.name}</strong><br />
              Lat: {endCoords.lat.toFixed(4)}, Lng: {endCoords.lng.toFixed(4)}
            </Popup>
          </Marker>
        )}

        {/* Render all running icons */}
        {markers.map(m => (
          <Marker key={m.id} position={[m.position.lat, m.position.lng]} icon={m.icon}>
            <Popup>
              <strong>{m.name}</strong><br />
              Progress: {m.progress.toFixed(1)}%
            </Popup>
          </Marker>
        ))}

        <MapController startCoords={startCoords} endCoords={endCoords} />
      </MapContainer>
    </div>
  );
}
