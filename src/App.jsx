import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Play, RotateCcw, Share2, Copy, Award, Info, 
  MapPin, Search, Globe, Activity, Check, Volume2, HelpCircle 
} from 'lucide-react';
import canvasConfetti from 'canvas-confetti';
import MapComponent from './MapComponent';
import { cities, cityPresets, filePresets, transferMethods } from './data';
import { 
  getDistanceKm, calculateTransmission, formatDuration, formatBytes 
} from './SimulationEngine';
import flyingPigeonUrl from './assets/flying_pigeon.png';

export default function App() {
  // Base location configurations
  const [sourcePreset, setSourcePreset] = useState("Mumbai");
  const [destPreset, setDestPreset] = useState("Delhi");
  const [customLocationMode, setCustomLocationMode] = useState(false);

  // Custom coordinates states
  const [srcSearch, setSrcSearch] = useState("");
  const [dstSearch, setDstSearch] = useState("");
  const [srcLoading, setSrcLoading] = useState(false);
  const [dstLoading, setDstLoading] = useState(false);
  
  const [srcCoord, setSrcCoord] = useState({ name: "Mumbai", lat: 19.0760, lng: 72.8777 });
  const [dstCoord, setDstCoord] = useState({ name: "Delhi", lat: 28.7041, lng: 77.1025 });

  // Map Picking Mode: 'source' | 'destination' | null
  const [mapPickingMode, setMapPickingMode] = useState(null);

  // File size states
  const [selectedPresetId, setSelectedPresetId] = useState("100gb");
  const [customFileSizeBytes, setCustomFileSizeBytes] = useState(null);

  // Custom User Internet Speed state
  const [userSpeedMbps, setUserSpeedMbps] = useState(50);

  // Define custom user speed method dynamically
  const userInternetMethod = useMemo(() => {
    return {
      id: "user_internet",
      name: `Your Internet (${userSpeedMbps} Mbps)`,
      type: "internet",
      icon: "🏠",
      bandwidthBps: userSpeedMbps * 1000 * 1000,
      overheadSeconds: 0,
      color: "#f59e0b", // Amber 500
      description: "Your custom internet speed.",
      roasts: [
        "Starting download on your router. Let's see if you can beat a pigeon.",
        "Bits are flowing over your ISP. Winston is flapping his wings.",
        "Your download is halfway. Winston is dodging a drone. Tight race.",
        "Data streaming... Winston is taking a quick snack break.",
        "Almost there. Your modem is feeling the heat.",
        "Finished! Check the podium to see if Winston humiliated your ISP."
      ]
    };
  }, [userSpeedMbps]);

  // Combine standard methods with user's custom speed
  const allMethodsList = useMemo(() => {
    return [...transferMethods, userInternetMethod];
  }, [userInternetMethod]);

  // Enabled methods state
  const [enabledMethodIds, setEnabledMethodIds] = useState(allMethodsList.map(m => m.id));

  // Simulation play state
  const [isPlaying, setIsPlaying] = useState(false);
  const [progressMap, setProgressMap] = useState({});
  const [commentaryLogs, setCommentaryLogs] = useState([]);
  const [winners, setWinners] = useState([]); // List of methodIds that finished
  const [hasFinished, setHasFinished] = useState(false);

  // Share link details
  const [shareToast, setShareToast] = useState(false);
  const animationRef = useRef(null);
  const startTimeRef = useRef(null);
  const loggedMilestones = useRef({}); // Tracks { [methodId-milestone]: true }

  // 1. Calculate active city locations based on mode
  const currentSource = useMemo(() => {
    if (!customLocationMode) {
      return cities.find(c => c.name === sourcePreset) || cities[0];
    }
    return srcCoord;
  }, [customLocationMode, sourcePreset, srcCoord]);

  const currentDest = useMemo(() => {
    if (!customLocationMode) {
      return cities.find(c => c.name === destPreset) || cities[1];
    }
    return dstCoord;
  }, [customLocationMode, destPreset, dstCoord]);

  // 2. Calculate Distance
  const distanceKm = useMemo(() => {
    if (!currentSource || !currentDest) return 0;
    return getDistanceKm(currentSource.lat, currentSource.lng, currentDest.lat, currentDest.lng);
  }, [currentSource, currentDest]);

  // 3. Get file size in bytes
  const fileSizeBytes = useMemo(() => {
    if (customFileSizeBytes !== null) return customFileSizeBytes;
    const preset = filePresets.find(p => p.id === selectedPresetId);
    return preset ? preset.size : 100 * 1024 * 1024 * 1024;
  }, [selectedPresetId, customFileSizeBytes]);

  // 4. Calculate static times for enabled methods based on distance and file size
  const calculatedResults = useMemo(() => {
    return allMethodsList
      .filter(m => enabledMethodIds.includes(m.id))
      .map(method => {
        return calculateTransmission(method, fileSizeBytes, distanceKm);
      });
  }, [fileSizeBytes, distanceKm, enabledMethodIds, allMethodsList]);

  // 5. Locate the winner (fastest time)
  const winnerMethod = useMemo(() => {
    if (calculatedResults.length === 0) return null;
    const sorted = [...calculatedResults].sort((a, b) => a.totalSeconds - b.totalSeconds);
    return sorted[0];
  }, [calculatedResults]);

  // 6. Locate coordinate using text search
  const searchCity = async (query, isSource) => {
    if (!query.trim()) return;
    const loadingSetter = isSource ? setSrcLoading : setDstLoading;
    const coordSetter = isSource ? setSrcCoord : setDstCoord;

    loadingSetter(true);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`);
      const data = await response.json();
      if (data && data.length > 0) {
        const item = data[0];
        setCustomLocationMode(true);
        coordSetter({
          name: item.display_name.split(',')[0],
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon)
        });
      } else {
        alert(`Could not find coordinates for: "${query}". Try another query.`);
      }
    } catch (error) {
      console.error(error);
      alert("Error contacting geocoding service. Please check connection.");
    } finally {
      loadingSetter(false);
    }
  };

  // 7. Handle click on map to set coords
  const handleMapClick = async (latlng) => {
    if (!mapPickingMode) return;

    const lat = latlng.lat;
    const lng = latlng.lng;
    const isSource = mapPickingMode === 'source';

    setCustomLocationMode(true);
    
    // Set temp loading state
    const coordSetter = isSource ? setSrcCoord : setDstCoord;
    coordSetter({
      name: `Loading coordinates...`,
      lat,
      lng
    });

    // Reset picking state
    setMapPickingMode(null);

    // Reverse geocode to get name
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`);
      const data = await res.json();
      const address = data.address || {};
      const placeName = address.city || address.town || address.village || address.hamlet || address.suburb || address.state || `Custom (${lat.toFixed(2)}, ${lng.toFixed(2)})`;
      
      coordSetter({
        name: placeName,
        lat,
        lng
      });
    } catch (err) {
      coordSetter({
        name: `Location (${lat.toFixed(2)}, ${lng.toFixed(2)})`,
        lat,
        lng
      });
    }
  };

  // Toggle method checkbox
  const toggleMethod = (id) => {
    setEnabledMethodIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(mId => mId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // 8. Parse URL parameters on initial load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const srcName = params.get('src');
    const dstName = params.get('dst');
    const sizeId = params.get('size');
    const customSize = params.get('customSize');
    const customSpeed = params.get('user_speed');
    const autoPlay = params.get('auto') === 'true';
    const enabledStr = params.get('methods');

    if (srcName) {
      const foundSrc = cities.find(c => c.name.toLowerCase() === srcName.toLowerCase());
      if (foundSrc) {
        setSourcePreset(foundSrc.name);
      } else {
        const srcLat = parseFloat(params.get('src_lat'));
        const srcLng = parseFloat(params.get('src_lng'));
        if (!isNaN(srcLat) && !isNaN(srcLng)) {
          setCustomLocationMode(true);
          setSrcCoord({ name: srcName, lat: srcLat, lng: srcLng });
        }
      }
    }

    if (dstName) {
      const foundDst = cities.find(c => c.name.toLowerCase() === dstName.toLowerCase());
      if (foundDst) {
        setDestPreset(foundDst.name);
      } else {
        const dstLat = parseFloat(params.get('dst_lat'));
        const dstLng = parseFloat(params.get('dst_lng'));
        if (!isNaN(dstLat) && !isNaN(dstLng)) {
          setCustomLocationMode(true);
          setDstCoord({ name: dstName, lat: dstLat, lng: dstLng });
        }
      }
    }

    if (sizeId) {
      const foundPreset = filePresets.find(p => p.id === sizeId);
      if (foundPreset) {
        setSelectedPresetId(sizeId);
      }
    } else if (customSize) {
      const sizeBytes = parseInt(customSize, 10);
      if (!isNaN(sizeBytes)) {
        setCustomFileSizeBytes(sizeBytes);
      }
    }

    if (customSpeed) {
      const parsedSpeed = parseInt(customSpeed, 10);
      if (!isNaN(parsedSpeed)) {
        setUserSpeedMbps(parsedSpeed);
      }
    }

    if (enabledStr) {
      const methodList = enabledStr.split(',');
      const validIds = allMethodsList.map(m => m.id);
      const filtered = methodList.filter(id => validIds.includes(id));
      if (filtered.length > 0) {
        setEnabledMethodIds(filtered);
      }
    }

    if (autoPlay) {
      setTimeout(() => {
        handleStartRace();
      }, 1000);
    }
  }, []);

  // 9. Generate Share Link URL
  const shareLinkUrl = useMemo(() => {
    const base = window.location.origin + window.location.pathname;
    const params = new URLSearchParams();
    
    if (customLocationMode) {
      params.set('src', currentSource.name);
      params.set('src_lat', currentSource.lat);
      params.set('src_lng', currentSource.lng);
      params.set('dst', currentDest.name);
      params.set('dst_lat', currentDest.lat);
      params.set('dst_lng', currentDest.lng);
    } else {
      params.set('src', sourcePreset);
      params.set('dst', destPreset);
    }

    if (customFileSizeBytes !== null) {
      params.set('customSize', customFileSizeBytes);
    } else {
      params.set('size', selectedPresetId);
    }

    params.set('user_speed', userSpeedMbps);
    params.set('methods', enabledMethodIds.join(','));
    params.set('auto', 'true');
    return `${base}?${params.toString()}`;
  }, [customLocationMode, sourcePreset, destPreset, currentSource, currentDest, selectedPresetId, customFileSizeBytes, enabledMethodIds, userSpeedMbps]);

  const copyShareLink = () => {
    navigator.clipboard.writeText(shareLinkUrl);
    setShareToast(true);
    setTimeout(() => setShareToast(false), 2000);
  };

  // 10. Simulation Animation Loop
  const animateRace = () => {
    if (!startTimeRef.current) {
      startTimeRef.current = Date.now();
    }

    const realElapsedSeconds = (Date.now() - startTimeRef.current) / 1000;
    
    // Scale visual race time to winner finish
    const baseVisualDuration = Math.max(2, Math.min(6, winnerMethod.totalSeconds));
    const speedFactor = winnerMethod.totalSeconds / baseVisualDuration;
    const virtualElapsed = realElapsedSeconds * speedFactor;

    const newProgress = {};
    const newlyFinished = [];

    calculatedResults.forEach(res => {
      const totalSec = res.totalSeconds;
      
      let progress = 0;
      if (totalSec === Infinity || res.isInfinity) {
        progress = 0;
      } else {
        progress = Math.min(100, (virtualElapsed / totalSec) * 100);
      }

      newProgress[res.methodId] = progress;

      // Milestone roasting logs
      const milestones = [0, 20, 40, 60, 80, 100];
      milestones.forEach((m, idx) => {
        const key = `${res.methodId}-${m}`;
        if (progress >= m && !loggedMilestones.current[key]) {
          loggedMilestones.current[key] = true;
          
          const methodDef = allMethodsList.find(t => t.id === res.methodId);
          if (methodDef && methodDef.roasts[idx]) {
            const timeStr = formatDuration(virtualElapsed);
            setCommentaryLogs(prev => [
              ...prev,
              { timeText: timeStr, text: `[${methodDef.icon} ${methodDef.name}]: ${methodDef.roasts[idx]}` }
            ]);
          }
        }
      });

      if (progress >= 100 && !winners.includes(res.methodId)) {
        newlyFinished.push(res.methodId);
      }
    });

    setProgressMap(newProgress);

    if (newlyFinished.length > 0) {
      setWinners(prev => {
        const next = [...prev];
        newlyFinished.forEach(id => {
          if (!next.includes(id)) next.push(id);
        });
        return next;
      });
    }

    // Stop conditions
    const allFiniteFinished = calculatedResults.every(res => 
      res.isInfinity || res.totalSeconds === Infinity || (newProgress[res.methodId] >= 100)
    );

    const timeOut = realElapsedSeconds >= 12;

    if (allFiniteFinished || timeOut) {
      setIsPlaying(false);
      setHasFinished(true);
      canvasConfetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 }
      });
      
      setCommentaryLogs(prev => [
        ...prev,
        { timeText: "FINISH", text: `🏆 RACE OVER! Winner is ${winnerMethod.name} in ${formatDuration(winnerMethod.totalSeconds)}!` }
      ]);
    } else {
      animationRef.current = requestAnimationFrame(animateRace);
    }
  };

  const handleStartRace = () => {
    if (isPlaying) return;
    if (calculatedResults.length === 0) {
      alert("Error: You must enable at least one competitor to start the race!");
      return;
    }
    
    // Reset states
    setProgressMap({});
    setWinners([]);
    setHasFinished(false);
    setCommentaryLogs([{ timeText: "0.0s", text: "🏁 The Great Data Race has commenced!" }]);
    loggedMilestones.current = {};
    startTimeRef.current = null;
    setIsPlaying(true);
  };

  useEffect(() => {
    if (isPlaying && winnerMethod) {
      animationRef.current = requestAnimationFrame(animateRace);
    }
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying, calculatedResults, winnerMethod, winners]);

  const handleResetRace = () => {
    setIsPlaying(false);
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    setProgressMap({});
    setWinners([]);
    setHasFinished(false);
    setCommentaryLogs([]);
    loggedMilestones.current = {};
    startTimeRef.current = null;
  };

  return (
    <div className="app-container">
      {/* Editorial Header */}
      <header className="app-header">
        <div className="app-meta">The Sneakernet Infographic Investigation</div>
        <h1 className="app-title">Can a Pigeon Beat Your Internet?</h1>
        <p className="app-subtitle">
          An interactive, mathematically-accurate simulation testing latency, bandwidth, and physical bird travel vs modern network cables.
        </p>
      </header>

      {/* Educational article info card block */}
      <section className="educational-section">
        <div className="edu-grid">
          
          <div>
            <h2 className="edu-title">The Sneakernet Theorem</h2>
            <p className="edu-subtitle">"Never underestimate the bandwidth of a station wagon full of tapes hurting down the highway."</p>
            <p className="edu-text">
              Coined by computer pioneer Andrew Tanenbaum in 1981, this adage highlights a fundamental law of networks: <strong>physical shipping of storage media has incredible bandwidth but terrible latency</strong>. 
            </p>
            <p className="edu-text">
              A carrier pigeon carrying flash drives or an airplane carrying solid-state drives (SSDs) takes hours to reach its destination. If you only want to send a single text message (1 KB), physical shipping is absurdly slow because it incurs a massive latency overhead (loading, flight time, traffic). 
            </p>
            <p className="edu-text">
              However, if you want to move 1 Petabyte (1,000,000 Gigabytes), that massive volume saturates normal internet lines. At a fiber speed of 100 Mbps, downloading 1 PB takes over <strong>2.5 years</strong>! Meanwhile, a commercial airline carrying SSD briefcases can fly it anywhere in the world in under <strong>24 hours</strong>. In this scenario, the pigeon or airplane beats the internet hands-down.
            </p>
          </div>

          <div>
            <h2 className="edu-title">The Famous 2009 Race</h2>
            <p className="edu-subtitle">How Winston the Pigeon entered network engineering folklore.</p>
            <p className="edu-text">
              In September 2009, an IT company in South Africa named Unlimited IT was frustrated with the dial-up/ADSL internet speeds provided by the national telecom Telkom. They decided to race a carrier pigeon named Winston against the ADSL line.
            </p>
            <p className="edu-text">
              A 4 GB dataset was loaded onto a flash drive, strapped to Winston's leg, and sent 80 km from Howick to Durban. Winston flew the distance, and the data was uploaded. 
            </p>
            <p className="edu-text">
              Winston completed his entire journey—flight and upload combined—in <strong>2 hours, 6 minutes, and 57 seconds</strong>. In that exact same time frame, the ADSL connection had successfully sent just <strong>4.3%</strong> of the data. Winston won in a landslide, becoming a viral news sensation and showing the world the practical power of sneakernet in developing infrastructures.
            </p>
          </div>

        </div>
      </section>

      {/* Main Layout */}
      <div className="main-layout">
        
        {/* Top 3-Column Section (Choices | Map | Actions) */}
        <div className="dashboard-top-grid">
          
          {/* Column 1: Left Choices Panel */}
          <aside className="control-panel">
            <h2 className="section-title">Setup Locations</h2>

            {/* Click-to-pick map handlers */}
            <div className="control-group">
              <label className="control-label">Pick Locations on Map</label>
              <div className="map-picker-buttons">
                <button 
                  type="button"
                  className={`pick-trigger-btn ${mapPickingMode === 'source' ? 'active' : ''}`}
                  onClick={() => setMapPickingMode(prev => prev === 'source' ? null : 'source')}
                >
                  <MapPin size={14} />
                  Start Pin
                </button>
                <button 
                  type="button"
                  className={`pick-trigger-btn ${mapPickingMode === 'destination' ? 'active' : ''}`}
                  onClick={() => setMapPickingMode(prev => prev === 'destination' ? null : 'destination')}
                >
                  <MapPin size={14} />
                  Finish Pin
                </button>
              </div>
            </div>

            {/* Location selector toggle */}
            <div className="control-group">
              <div className="preset-toggle">
                <button 
                  type="button"
                  className={`toggle-btn ${!customLocationMode ? 'active' : ''}`}
                  onClick={() => {
                    setCustomLocationMode(false);
                    setMapPickingMode(null);
                  }}
                >
                  Presets
                </button>
                <button 
                  type="button"
                  className={`toggle-btn ${customLocationMode ? 'active' : ''}`}
                  onClick={() => {
                    setCustomLocationMode(true);
                    setMapPickingMode(null);
                  }}
                >
                  Search Custom
                </button>
              </div>
            </div>

            {/* Selector input widgets */}
            {!customLocationMode ? (
              <>
                <div className="control-group">
                  <label className="control-label" htmlFor="source-select">Source Location</label>
                  <select 
                    id="source-select"
                    className="select-input"
                    value={sourcePreset}
                    onChange={(e) => {
                      setSourcePreset(e.target.value);
                      if (e.target.value === destPreset) {
                        const remaining = cities.find(c => c.name !== e.target.value);
                        if (remaining) setDestPreset(remaining.name);
                      }
                    }}
                  >
                    {cities.map(c => <option key={c.name} value={c.name}>{c.name} ({c.country})</option>)}
                  </select>
                </div>

                <div className="control-group">
                  <label className="control-label" htmlFor="dest-select">Destination Location</label>
                  <select 
                    id="dest-select"
                    className="select-input"
                    value={destPreset}
                    onChange={(e) => {
                      setDestPreset(e.target.value);
                      if (e.target.value === sourcePreset) {
                        const remaining = cities.find(c => c.name !== e.target.value);
                        if (remaining) setSourcePreset(remaining.name);
                      }
                    }}
                  >
                    {cities.map(c => <option key={c.name} value={c.name}>{c.name} ({c.country})</option>)}
                  </select>
                </div>
              </>
            ) : (
              <>
                <div className="control-group">
                  <label className="control-label" htmlFor="custom-source-search">Source Search</label>
                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <input 
                      id="custom-source-search"
                      type="text" 
                      className="text-input" 
                      placeholder="e.g. Cape Town"
                      value={srcSearch} 
                      onChange={e => setSrcSearch(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && searchCity(srcSearch, true)}
                    />
                    <button 
                      type="button"
                      className="share-btn" 
                      onClick={() => searchCity(srcSearch, true)} 
                      disabled={srcLoading}
                      style={{ border: '1px solid var(--border-color)' }}
                    >
                      {srcLoading ? "..." : <Search size={14} />}
                    </button>
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                    📍 Start: <strong>{currentSource.name}</strong>
                  </div>
                </div>

                <div className="control-group">
                  <label className="control-label" htmlFor="custom-dest-search">Destination Search</label>
                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <input 
                      id="custom-dest-search"
                      type="text" 
                      className="text-input" 
                      placeholder="e.g. Sydney"
                      value={dstSearch} 
                      onChange={e => setDstSearch(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && searchCity(dstSearch, false)}
                    />
                    <button 
                      type="button"
                      className="share-btn" 
                      onClick={() => searchCity(dstSearch, false)} 
                      disabled={dstLoading}
                      style={{ border: '1px solid var(--border-color)' }}
                    >
                      {dstLoading ? "..." : <Search size={14} />}
                    </button>
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                    📍 Finish: <strong>{currentDest.name}</strong>
                  </div>
                </div>
              </>
            )}

            {/* Popular Presets Quicklinks */}
            {!customLocationMode && (
              <div className="control-group">
                <label className="control-label">Popular Route Presets</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                  {cityPresets.map(preset => (
                    <button
                      key={preset.label}
                      type="button"
                      className="toggle-btn"
                      style={{ 
                        padding: '0.25rem 0.4rem', 
                        fontSize: '0.7rem', 
                        border: '1px solid var(--border-color)',
                        borderRadius: '4px',
                        background: (sourcePreset === preset.source && destPreset === preset.destination) ? '#faf9f6' : 'white',
                        fontWeight: (sourcePreset === preset.source && destPreset === preset.destination) ? 'bold' : 'normal'
                      }}
                      onClick={() => {
                        setSourcePreset(preset.source);
                        setDestPreset(preset.destination);
                      }}
                    >
                      {preset.source}➔{preset.destination}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* User Custom Internet Input */}
            <div className="control-group" style={{ background: '#faf9f6', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
              <label className="control-label" htmlFor="user-speed-input" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Your Speed (Mbps)</span>
                <span style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{userSpeedMbps} Mbps</span>
              </label>
              <input 
                id="user-speed-input"
                type="range" 
                min="1" 
                max="1000" 
                step="1"
                className="select-input" 
                style={{ padding: '0.25rem 0', cursor: 'pointer', height: '24px' }}
                value={userSpeedMbps}
                onChange={e => setUserSpeedMbps(Math.max(1, parseInt(e.target.value, 10) || 1))}
              />
            </div>

            {/* Competitor pickers */}
            <div className="control-group">
              <label className="control-label">Select Race Competitors</label>
              <div className="methods-toggle-grid">
                {allMethodsList.map(m => {
                  const isEnabled = enabledMethodIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      className={`method-toggle-card ${isEnabled ? 'enabled' : 'disabled'}`}
                      onClick={() => toggleMethod(m.id)}
                    >
                      <span className="checkbox-indicator">
                        {isEnabled && <Check size={10} strokeWidth={3} />}
                      </span>
                      <span>{m.icon} {m.name.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Route Distance Box */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#faf9f6', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
              <Globe size={16} style={{ color: 'var(--text-secondary)' }} />
              <div>
                <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600 }}>Route Distance</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, fontFamily: 'monospace' }}>{Math.round(distanceKm).toLocaleString()} km</div>
              </div>
            </div>
          </aside>

          {/* Column 2: Center Map Panel */}
          <section className="map-wrapper">
            <MapComponent 
              startCity={currentSource} 
              endCity={currentDest} 
              activeMethods={calculatedResults} 
              progressMap={progressMap}
              onMapClick={handleMapClick}
              pickingMode={mapPickingMode}
            />
          </section>

          {/* Column 3: Right Action Panel */}
          <aside className="control-panel">
            <h2 className="section-title">Payload & Start</h2>

            {/* File sizes scroll grid */}
            <div className="control-group">
              <label className="control-label">Data Payload Size</label>
              <div className="size-grid">
                {filePresets.map(preset => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`size-option-card ${selectedPresetId === preset.id ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedPresetId(preset.id);
                      setCustomFileSizeBytes(null);
                    }}
                  >
                    <div className="size-option-header">
                      <span className="size-option-label">{preset.label}</span>
                      <span className="size-option-val">{formatBytes(preset.size)}</span>
                    </div>
                    <div className="size-option-desc">{preset.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Start Race controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: 'auto' }}>
              <button 
                type="button"
                className="race-button" 
                onClick={handleStartRace} 
                disabled={isPlaying}
                style={{ fontSize: '1.05rem', padding: '1rem' }}
              >
                <Play size={20} fill="white" />
                {isPlaying ? "Racing..." : "Start Race"}
              </button>
              <button 
                type="button"
                className="race-button reset" 
                onClick={handleResetRace}
                style={{ padding: '0.75rem' }}
              >
                <RotateCcw size={16} />
                Reset Board
              </button>
            </div>

            {/* Share config links */}
            <div className="share-section" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '0.25rem', marginTop: '0.5rem' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Share link config:</span>
              <div style={{ display: 'flex', gap: '0.25rem' }}>
                <input 
                  type="text" 
                  readOnly 
                  className="share-input"
                  value={shareLinkUrl}
                  onClick={(e) => e.target.select()}
                  style={{ fontSize: '0.7rem', padding: '0.35rem' }}
                />
                <button 
                  type="button"
                  className="share-btn"
                  onClick={copyShareLink}
                  style={{ padding: '0.35rem' }}
                >
                  <Copy size={10} />
                </button>
              </div>
            </div>
          </aside>

        </div>

        {/* Bottom Section: Progress Bars, Logs, and Podium results */}
        <section className="dashboard-bottom-section">
          
          {/* Progress Tracker Card */}
          <div className="race-card">
            <h3 className="section-title" style={{ fontSize: '1.4rem', borderBottom: 'none', padding: '0', margin: '0' }}>Transmission Progress</h3>
            
            <div className="race-tracks-container">
              {calculatedResults.length === 0 ? (
                <div style={{ color: 'var(--text-secondary)', fontStyle: 'italic', padding: '1.5rem 0', textAlign: 'center' }}>
                  Enable at least one network option to begin the race.
                </div>
              ) : (
                calculatedResults.map(res => {
                  const progress = progressMap[res.methodId] || 0;
                  const isWinner = winners[0] === res.methodId;
                  
                  return (
                    <div key={res.methodId} className="track-row">
                      
                      {/* Track Details */}
                      <div className="track-info">
                        <span className="track-icon">{res.icon}</span>
                        <div>
                          <div className="track-name">{res.name}</div>
                          <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
                            {res.type === 'physical' ? 'Sneakernet' : 'Bandwidth'}
                          </div>
                        </div>
                        {isWinner && hasFinished && (
                          <span style={{ fontSize: '0.7rem', background: '#fef08a', color: '#854d0e', padding: '0.1rem 0.4rem', borderRadius: '4px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.1rem', marginLeft: '0.25rem' }}>
                            <Award size={10} /> WIN
                          </span>
                        )}
                      </div>

                      {/* Progress bar track */}
                      <div className="progress-bar-wrapper">
                        <div 
                          className="progress-bar-fill" 
                          style={{ 
                            width: `${progress}%`, 
                            backgroundColor: res.color 
                          }}
                        >
                          {progress > 0 && progress < 100 && (
                            <div className="progress-marker" style={{ borderColor: res.color }}>
                              {res.id === 'pigeon' ? (
                                <img src={flyingPigeonUrl} style={{ width: '18px', height: 'auto' }} alt="" />
                              ) : res.icon}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Duration Text */}
                      <div className={`track-time ${res.isInfinity ? 'infinity' : ''}`}>
                        {progress >= 100 ? (
                          <span style={{ color: 'var(--success-color)' }}>
                            {formatDuration(res.totalSeconds)}
                          </span>
                        ) : res.isInfinity ? (
                          "💀 Infinity"
                        ) : (
                          formatDuration(res.totalSeconds)
                        )}
                      </div>

                    </div>
                  );
                })
              )}
            </div>

            {/* Commentary logging ticker console */}
            <div className="commentary-ticker">
              {commentaryLogs.length === 0 ? (
                <div style={{ color: '#a09e9a', fontStyle: 'italic' }}>Logs will stream here when race starts...</div>
              ) : (
                commentaryLogs.map((log, index) => (
                  <div key={index} className="commentary-entry">
                    <span className="commentary-timestamp">[{log.timeText}]</span>
                    <span className="commentary-text">{log.text}</span>
                  </div>
                ))
              )}
            </div>

          </div>

          {/* Winner podium with Internet Humiliation Index */}
          {hasFinished && winnerMethod && (
            <div className="results-box">
              <div className="results-header">
                <h3 className="results-title">Race Summary & Scoreboard</h3>
                <div className="podium-winner">
                  <span>🏆 Champion:</span>
                  <strong>{winnerMethod.name} ({formatDuration(winnerMethod.totalSeconds)})</strong>
                </div>
              </div>

              <div className="humiliation-index-container">
                <h4 className="humiliation-title">Internet Humiliation Index (IHI)</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  Calculated ratio of how many times slower other methods are compared to {winnerMethod.name}:
                </p>

                <div className="humiliation-grid">
                  {calculatedResults.map(res => {
                    if (res.methodId === winnerMethod.methodId) return null;

                    const indexRatio = res.totalSeconds / winnerMethod.totalSeconds;
                    let displayValue = "";

                    if (res.isInfinity || res.totalSeconds === Infinity) {
                      displayValue = "💀 Heat Death (Infinite)";
                    } else {
                      displayValue = `${indexRatio.toLocaleString(undefined, { maximumFractionDigits: 1 })}× slower`;
                    }

                    return (
                      <div key={res.methodId} className="humiliation-card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <span>{res.icon}</span>
                          <span className="humiliation-name">{res.name}</span>
                        </div>
                        <span className="humiliation-value">
                          {displayValue}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

        </section>

      </div>

      {/* Giant Flying Winston Screen Overlay */}
      {isPlaying && enabledMethodIds.includes("pigeon") && (
        <img 
          src={flyingPigeonUrl} 
          className="flying-winston-overlay" 
          alt="Flying Winston" 
        />
      )}

      {/* Copy link success toast */}
      {shareToast && (
        <div className="toast-msg">
          <Check size={14} style={{ display: 'inline', marginRight: '0.25rem', verticalAlign: 'middle' }} />
          Link copied to clipboard! Share the humiliation!
        </div>
      )}

    </div>
  );
}
