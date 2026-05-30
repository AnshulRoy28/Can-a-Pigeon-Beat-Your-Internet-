/**
 * Haversine formula to calculate great-circle distance between two points in km.
 */
export function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the Earth in km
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
}

/**
 * Spherical linear interpolation (SLERP) along a great-circle path.
 * Returns array of coordinates {lat, lng} from start to end.
 */
export function getGreatCirclePath(lat1, lon1, lat2, lon2, pointsCount = 100) {
  const path = [];
  const rLat1 = (lat1 * Math.PI) / 180;
  const rLon1 = (lon1 * Math.PI) / 180;
  const rLat2 = (lat2 * Math.PI) / 180;
  const rLon2 = (lon2 * Math.PI) / 180;

  // Angular distance
  const d =
    2 *
    Math.asin(
      Math.sqrt(
        Math.sin((rLat2 - rLat1) / 2) ** 2 +
          Math.cos(rLat1) * Math.cos(rLat2) * Math.sin((rLon2 - rLon1) / 2) ** 2
      )
    );

  if (d === 0) {
    for (let i = 0; i < pointsCount; i++) {
      path.push({ lat: lat1, lng: lon1 });
    }
    return path;
  }

  const sinD = Math.sin(d);

  for (let i = 0; i < pointsCount; i++) {
    const f = i / (pointsCount - 1); // fraction from 0 to 1
    const A = Math.sin((1 - f) * d) / sinD;
    const B = Math.sin(f * d) / sinD;

    const x = A * Math.cos(rLat1) * Math.cos(rLon1) + B * Math.cos(rLat2) * Math.cos(rLon2);
    const y = A * Math.cos(rLat1) * Math.sin(rLon1) + B * Math.cos(rLat2) * Math.sin(rLon2);
    const z = A * Math.sin(rLat1) + B * Math.sin(rLat2);

    const lat = (Math.atan2(z, Math.sqrt(x * x + y * y)) * 180) / Math.PI;
    const lon = (Math.atan2(y, x) * 180) / Math.PI;

    path.push({ lat, lng: lon });
  }

  return path;
}

/**
 * Calculates transmission time for a method.
 * File size in bytes.
 * Distance in km.
 */
export function calculateTransmission(method, fileSizeBytes, distanceKm) {
  const result = {
    methodId: method.id,
    name: method.name,
    type: method.type,
    icon: method.icon,
    color: method.color,
    totalSeconds: 0,
    trips: 1,
    isInfinity: false,
    breakdown: ""
  };

  if (method.type === "physical") {
    // Capacity check
    const capacity = method.payloadCapacityBytes;
    const trips = Math.ceil(fileSizeBytes / capacity);
    result.trips = trips;

    // A single trip goes: start -> end.
    // Multiple trips require: return trips.
    // For N trips, flight count is (2N - 1)
    const totalFlights = 2 * trips - 1;
    const totalFlightDistance = totalFlights * distanceKm;
    const flightTimeHours = totalFlightDistance / method.speedKmh;
    const flightTimeSeconds = flightTimeHours * 3600;

    // Overhead for loading/unloading is incurred every trip
    let tripOverhead = 0;
    if (method.copySpeedBps) {
      const dataInTrip = Math.min(capacity, fileSizeBytes / trips);
      const copySeconds = (dataInTrip * 8) / method.copySpeedBps;
      // Copy to media at source + copy from media at dest + physical strap/setup time
      tripOverhead = method.baseOverheadSeconds + (copySeconds * 2);
    } else {
      tripOverhead = method.overheadSeconds;
    }
    const totalOverheadSeconds = trips * tripOverhead;

    result.totalSeconds = flightTimeSeconds + totalOverheadSeconds;

    if (trips > 1) {
      result.breakdown = `Requires ${trips} round trips carrying max payload. Flown distance: ${Math.round(totalFlightDistance)} km. Prep/upload overhead: ${formatDuration(totalOverheadSeconds)}.`;
    } else {
      result.breakdown = `Single flight of ${Math.round(distanceKm)} km. Prep/upload overhead: ${formatDuration(tripOverhead)}.`;
    }
  } else {
    // Internet connection speed check
    const speedBps = method.bandwidthBps;
    
    // Check for dial-up or extremely slow connections with huge sizes (would exceed JS float/integers or take millions of years)
    const bits = fileSizeBytes * 8;
    const transmissionSeconds = bits / speedBps;

    // If it takes more than 1000 years, cap/flag it
    if (transmissionSeconds > 1000 * 365 * 24 * 3600) {
      result.isInfinity = true;
      result.totalSeconds = Infinity;
      result.breakdown = "Would take literally hundreds of years, exceeding the lifespan of the hardware itself.";
    } else {
      const latencyOverhead = method.overheadSeconds || 0;
      result.totalSeconds = transmissionSeconds + latencyOverhead;
      result.breakdown = `Direct bandwidth transfer at ${formatSpeed(speedBps)}. Latency/negotiation overhead: ${latencyOverhead ? formatDuration(latencyOverhead) : "none"}.`;
    }
  }

  return result;
}

// Utility to format durations
export function formatDuration(seconds) {
  if (seconds === Infinity) return "Infinite Time";
  if (seconds < 1) return `${Math.round(seconds * 1000)}ms`;
  if (seconds < 60) return `${seconds.toFixed(1)}s`;

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.round(seconds % 60);

  if (minutes < 60) {
    return `${minutes}h ${remainingSeconds}s`.replace("h", "m");
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours < 24) {
    return `${hours}h ${remainingMinutes}m`;
  }

  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;

  if (days < 365) {
    return `${days}d ${remainingHours}h`;
  }

  const years = Math.floor(days / 365);
  const remainingDays = days % 365;
  return `${years}y ${remainingDays}d`;
}

// Utility to format data speeds
function formatSpeed(bps) {
  if (bps < 1000) return `${bps} bps`;
  if (bps < 1000 * 1000) return `${(bps / 1000).toFixed(1)} Kbps`;
  if (bps < 1000 * 1000 * 1000) return `${(bps / (1000 * 1000)).toFixed(1)} Mbps`;
  return `${(bps / (1000 * 1000 * 1000)).toFixed(1)} Gbps`;
}

// Format raw byte sizes into human readable text
export function formatBytes(bytes) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}
