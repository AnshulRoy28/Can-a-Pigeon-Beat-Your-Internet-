// Preset cities with coordinates
export const cities = [
  { name: "Mumbai", lat: 19.0760, lng: 72.8777, country: "India" },
  { name: "Delhi", lat: 28.7041, lng: 77.1025, country: "India" },
  { name: "Bengaluru", lat: 12.9716, lng: 77.5946, country: "India" },
  { name: "London", lat: 51.5074, lng: -0.1278, country: "United Kingdom" },
  { name: "New York", lat: 40.7128, lng: -74.0060, country: "United States" },
  { name: "Los Angeles", lat: 34.0522, lng: -118.2437, country: "United States" },
  { name: "San Francisco", lat: 37.7749, lng: -122.4194, country: "United States" },
  { name: "Tokyo", lat: 35.6762, lng: 139.6503, country: "Japan" },
  { name: "Sydney", lat: -33.8688, lng: 151.2093, country: "Australia" },
  { name: "Paris", lat: 48.8566, lng: 2.3522, country: "France" },
  { name: "Cape Town", lat: -33.9249, lng: 18.4241, country: "South Africa" },
  { name: "Singapore", lat: 1.3521, lng: 103.8198, country: "Singapore" },
  { name: "Dubai", lat: 25.2048, lng: 55.2708, country: "United Arab Emirates" },
  { name: "Rio de Janeiro", lat: -22.9068, lng: -43.1729, country: "Brazil" },
  { name: "Cairo", lat: 30.0444, lng: 31.2357, country: "Egypt" },
  { name: "Berlin", lat: 52.5200, lng: 13.4050, country: "Germany" },
  { name: "Toronto", lat: 43.6532, lng: -79.3832, country: "Canada" },
];

// Presets for city connections
export const cityPresets = [
  { source: "Mumbai", destination: "Delhi", label: "Mumbai ➔ Delhi (Domestic Run)" },
  { source: "New York", destination: "Los Angeles", label: "New York ➔ Los Angeles (Coast to Coast)" },
  { source: "London", destination: "Sydney", label: "London ➔ Sydney (The Long Haul)" },
  { source: "Paris", destination: "Tokyo", label: "Paris ➔ Tokyo (Trans-Eurasia)" },
  { source: "Cape Town", destination: "London", label: "Cape Town ➔ London (Winston's Roots)" },
];

// File size presets with bytes
export const filePresets = [
  { id: "1kb", label: "Tiny Message", size: 1024, description: "A simple SMS or text message (1 KB)" },
  { id: "1gb", label: "Photo Album", size: 1024 * 1024 * 1024, description: "Your holiday photos in high-res (1 GB)" },
  { id: "100gb", label: "Steam Game", size: 100 * 1024 * 1024 * 1024, description: "Downloading a modern AAA game like GTA VI (100 GB)" },
  { id: "10tb", label: "ML Dataset", size: 10 * 1024 * 1024 * 1024 * 1024, description: "A medium-sized LLM training corpus (10 TB)" },
  { id: "100tb", label: "Enterprise Backup", size: 100 * 1024 * 1024 * 1024 * 1024, description: "Weekly cold-storage database backup (100 TB)" },
  { id: "1pb", label: "Entire Data Center", size: 1024 * 1024 * 1024 * 1024 * 1024 * 1024, description: "Total server migration to another region (1 PB / 1000 TB)" },
];

// Transfer methods config
export const transferMethods = [
  {
    id: "pigeon",
    name: "Winston the Pigeon",
    type: "physical",
    icon: "🐦",
    speedKmh: 80, // km/h
    payloadCapacityBytes: 1.5 * 1024 * 1024 * 1024 * 1024, // Max payload 1.5 TB in MicroSD cards
    overheadSeconds: 45 * 60, // Fallback static overhead
    baseOverheadSeconds: 120, // 2 mins catching/strapping
    copySpeedBps: 80 * 1024 * 1024 * 8, // 80 MB/s MicroSD write speed
    color: "#e11d48", // Rose 600
    description: "Equipped with 3x 512GB MicroSD cards strapped to his little legs.",
    roasts: [
      "Winston is stretching his wings. ADSL is already crying.",
      "Located a favorable tailwind. Zooming past dial-up.",
      "Taking a quick break on a billboard to poop. Still winning.",
      "Dodging a hawk over the interstate. High-stakes networking.",
      "Approaching destination. Bandwidth per gram remains legendary.",
      "Winston has landed! Time to unstrap the MicroSD cards."
    ]
  },
  {
    id: "dialup",
    name: "Dial-Up Internet (56k)",
    type: "internet",
    icon: "📞",
    bandwidthBps: 56 * 1000, // 56 Kbps
    overheadSeconds: 60, // 1 minute handshake/modem noise
    color: "#6b7280", // Gray 500
    description: "Classic 1990s telephone line modem connection. Keep the phone line clear!",
    roasts: [
      "SCREEEECH-BOOP-BZZZZ-SHHHH. Negotiating handshake...",
      "Someone picked up the landline! Retrying connection...",
      "Transmitting bits at a crawl. Perfect time to read a trilogy of novels.",
      "We've sent 12 Kilobytes! Keep it up, little soldier.",
      "Dial-up is still trying. Winston has probably raised a family by now.",
      "Error: Mom picked up the phone to call aunt Linda. Progress reset."
    ]
  },
  {
    id: "adsl",
    name: "South African ADSL (2009)",
    type: "internet",
    icon: "🐌",
    bandwidthBps: 4 * 1000 * 1000, // 4 Mbps
    overheadSeconds: 0,
    color: "#d97706", // Amber 600
    description: "The internet connection Winston famously raced in 2009. Speed: 4 Mbps.",
    roasts: [
      "Starting the download. Winston is already in the air.",
      "South African ADSL is trying its best. Winston is 10km away.",
      "Connection throttled. Winston has just done a barrel roll.",
      "ADSL has sent 250 MB. Winston is currently having a snack. ADSL is still losing.",
      "A storm is dampening copper cables. Speeds dropping.",
      "Almost there... Oh wait, that was just the loading spinner."
    ]
  },
  {
    id: "lte",
    name: "Modern 4G LTE",
    type: "internet",
    icon: "📱",
    bandwidthBps: 25 * 1000 * 1000, // 25 Mbps real-world average download
    overheadSeconds: 0,
    color: "#2563eb", // Blue 600
    description: "Standard mobile cellular data. 3 bars of signal.",
    roasts: [
      "4G is cruising. Let's hope we don't hit a tunnel.",
      "Buffering... Buffer reached. Proceeding.",
      "Passing a crowded stadium. Speeds are plummeting.",
      "Winston is looking nervous. Cellular data is steady.",
      "Not bad. But Winston doesn't pay roaming fees."
    ]
  },
  {
    id: "fiber100",
    name: "Home Fiber (100 Mbps)",
    type: "internet",
    icon: "🌐",
    bandwidthBps: 100 * 1000 * 1000, // 100 Mbps
    overheadSeconds: 0,
    color: "#059669", // Emerald 600
    description: "Decent modern broadband fiber. Solid for gaming and streaming.",
    roasts: [
      "Pumping photons through glass. Clean and steady.",
      "Winston is lagging behind on short distances. Physics hurts.",
      "Fiber is flying. No wing flapping required.",
      "Winston is sweating. High-speed fiber is relentless.",
      "Steady stream of bytes. Looking solid."
    ]
  },
  {
    id: "gigabit",
    name: "Gigabit Fiber (1 Gbps)",
    type: "internet",
    icon: "⚡",
    bandwidthBps: 1000 * 1000 * 1000, // 1 Gbps
    overheadSeconds: 0,
    color: "#7c3aed", // Violet 600
    description: "Premium gigabit fiber connection. Blazing fast.",
    roasts: [
      "Photon stream fully engaged.",
      "Completed before Winston even stretched his left wing.",
      "Winston is still stuck in loading screen prep time.",
      "Data sent faster than light... well, through glass, so 30% slower, but still.",
      "Winner energy. Winston is just a bird after all."
    ]
  },
  {
    id: "starlink",
    name: "Starlink Satellites",
    type: "internet",
    icon: "🛰️",
    bandwidthBps: 150 * 1000 * 1000, // 150 Mbps
    overheadSeconds: 0.04, // 40ms latency overhead
    color: "#06b6d4", // Cyan 500
    description: "Beaming data up to low-Earth orbit and back down.",
    roasts: [
      "Connecting to constellation. Space lasers active.",
      "Pigeon is flying below the satellites. Starlink beams pass overhead.",
      "Minor obstruction detected: a passing cloud. Speeds dip.",
      "Beaming down gigabytes. Winston is flapping furiously below.",
      "Starlink is holding steady. Elon would be proud."
    ]
  },
  {
    id: "5g",
    name: "5G Ultra Wideband",
    type: "internet",
    icon: "📶",
    bandwidthBps: 300 * 1000 * 1000, // 300 Mbps real-world avg
    overheadSeconds: 0,
    color: "#10b981", // Emerald 500
    description: "Next-gen cellular data. Requires standing right next to a lamppost.",
    roasts: [
      "5G locked on. Downloading at blistering speeds.",
      "Oh, walked behind a tree. Speed fell back to 4G... just kidding.",
      "Sending gigabytes like it's nothing.",
      "Winston is gasping for air. 5G is cooking.",
      "Super low latency, super high speed. Pigeon who?"
    ]
  },
  {
    id: "motorcycle",
    name: "USB Courier (Motorcycle)",
    type: "physical",
    icon: "🏍️",
    speedKmh: 60, // avg traffic speed
    payloadCapacityBytes: 10 * 1024 * 1024 * 1024 * 1024, // 10 TB in SSD briefcases
    overheadSeconds: 30 * 60, // Fallback static overhead
    baseOverheadSeconds: 600, // 10 mins loading SSDs and strapping helmet
    copySpeedBps: 200 * 1024 * 1024 * 8, // 200 MB/s SSD write speed
    color: "#ea580c", // Orange 600
    description: "Rider in leather jacket carrying a bag of NVMe SSDs. Ignores red lights.",
    roasts: [
      "Splitting lanes in heavy traffic. Nerve-wracking bandwidth.",
      "Rider stopped to fuel up. ADSL is still behind.",
      "Weaving through cars. Hard drives are vibrating, hopefully shockproof.",
      "Winston is flying overhead. A literal bird-vs-bike drag race.",
      "Winston took a shortcut over a park. Courier is stuck at a toll booth."
    ]
  },
  {
    id: "airplane",
    name: "Airplane carrying SSD briefcase",
    type: "physical",
    icon: "✈️",
    speedKmh: 800, // Jet cruise speed
    payloadCapacityBytes: 200 * 1024 * 1024 * 1024 * 1024, // 200 TB
    overheadSeconds: 4 * 3600, // Fallback static overhead
    baseOverheadSeconds: 7200, // 2 hours airport overhead (security checkpoints, cargo boarding)
    copySpeedBps: 500 * 1024 * 1024 * 8, // 500 MB/s high-speed enterprise SSD speed
    color: "#0284c7", // Sky 600
    description: "Commercial jet carrying a cargo suitcase stuffed with 200 TB of high-density SSDs.",
    roasts: [
      "Stuck at TSA. They are suspicious of 50 SSDs wired together.",
      "Boarding completed. Loading data onto the cargo hold.",
      "Cruising at 35,000 feet. Bandwidth density is astronomically high.",
      "Currently transporting more data than most countries exchanged in 1990.",
      "Descending. Winston is currently 1000km behind. Local fiber is shivering.",
      "Landed! Courier is sprinting to the destination data center."
    ]
  }
];
