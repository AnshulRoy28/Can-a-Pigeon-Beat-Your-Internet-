# 🐦 Can a Pigeon Beat Your Internet?

An interactive, mathematically-accurate network simulator testing latency, bandwidth, and physical bird travel against modern internet cables. Styled like a premium editorial infographic (*The Pudding* or *New York Times Upshot*).

🚀 **Live Deployed App:** **[https://pigeon-vs-internet.vercel.app](https://pigeon-vs-internet.vercel.app)**

---

## 📖 The Backstory
In September 2009, an IT company in South Africa, Unlimited IT, grew tired of the dial-up/ADSL speeds from the national telecom. They decided to race a carrier pigeon named **Winston** against their ADSL line. A 4 GB dataset was loaded onto a flash drive, strapped to Winston's leg, and flown 80 km. 

Winston completed his entire journey (flight + upload) in **2 hours, 6 minutes, and 57 seconds**. In that same time, the ADSL connection had sent just **4.3%** of the data. Winston won in a landslide, giving birth to computer networking folklore.

---

## ⚡ Features

1. **Central Interactive Map**: A full-width Leaflet map tracing the geodesic line between nodes.
2. **Interactive Map Coordinates Picker**: Toggle "Start Pin" or "Finish Pin" and click directly on the map. The simulator runs an asynchronous reverse-geocoding lookup to identify the closest city/locality name!
3. **Selectable Competitors**: A checkbox grid letting you pick which network or sneakernet methods participate in the race.
4. **Custom Internet Speed Slider**: Input your own actual home internet speed (1 Mbps to 1000 Mbps) to compare yourself directly against the bird.
5. **Real-Time Map Animations**: Watch custom emoji markers slide along the geodesic curve, with Winston represented as a custom microSD-carrier pigeon sprite.
6. **Meme-Heavy Roasting Logs**: A live console ticker showing milestone-based roasts for each method (e.g., *Winston is taking a quick break to poop. Still winning.* or *TSA is suspicious of 50 SSDs wired together*).
7. **Giant Winston Screen Overlay**: When the race commences, a large animated carrier pigeon sails across your entire viewport.
8. **Internet Humiliation Index (IHI)**: A metric of shame calculating exactly how many times slower other methods are compared to the winner (e.g., *ADSL is 24,000× slower*).
9. **Shareable Replay Links**: Generates URL parameters (`?src=Mumbai&dst=London&size=10tb&methods=pigeon,5g&user_speed=150`) so you can copy and send configurations.

---

## 📐 The Physics Engine

- **Haversine Distance**: Computes exact geodesic distance over the Earth's surface between any two coordinates.
- **Spherical Linear Interpolation (SLERP)**: Interpolates 3D spherical paths between coordinates so flight lines curve naturally over the globe (Great Circle lines).
- **Dynamic Physical Overheads**: Physical sneakernet calculations are modeled realistically instead of using static delays:
  $$\text{Overhead} = \text{Strap/Pack Base Time} + 2 \times \left(\frac{\text{Data Transferred (bits)}}{\text{Read/Write Speed (bps)}}\right)$$
  - Winston writes/reads to MicroSD cards at **80 MB/s** (2-min base catching/strapping time).
  - The Motorcycle Courier writes/reads to external SSDs at **200 MB/s** (10-min packing/fuel base time).
  - The AWS Snowmobile Airplane writes/reads to enterprise SSD arrays at **500 MB/s** (2-hour TSA, boarding, and cargo base time).
- **Tripping Capacity Limit**: If the payload exceeds a physical method's capacity (e.g., Winston's leg limit is 1.5 TB), the engine calculates the required number of round trips, multiplying distance and overhead accordingly!

---

## 🛠️ Tech Stack
- **Frontend**: React (JSX), Vite
- **Mapping**: Leaflet, React-Leaflet
- **Icons**: Lucide React
- **Celebrations**: Canvas Confetti
- **Styling**: Vanilla CSS (Light-mode editorial theme)

---

## 🚀 Running Locally

1. **Clone the repository**:
   ```bash
   git clone <repo-url>
   cd can-a-pigeon-beat-your-internet
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open **[http://localhost:5173/](http://localhost:5173/)** in your browser.

4. **Build for production**:
   ```bash
   npm run build
   ```
