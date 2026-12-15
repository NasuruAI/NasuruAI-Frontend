/**
 * The hero flight map: a stylised route map with planes flying out of Nigeria.
 *
 * Why it exists: the landing page read as a wall of text, not as a thing that
 * moves people abroad. This gives the first screen the feel of an airline route
 * map — a departure hub in Lagos, destination cities across Europe and beyond,
 * and planes tracing the arcs between them on a loop.
 *
 * It is deliberately a *stylised* map, not a geographic one: a faint graticule
 * and labelled nodes carry the read, so there are no fragile continent outlines
 * to get wrong. Everything is one inline SVG driven by one scoped stylesheet —
 * no map library, no images, no JavaScript — so it costs the landing page
 * almost nothing and stays crisp at any width.
 *
 * Three things to keep if this is edited:
 *
 *   - `prefers-reduced-motion` parks every plane at its destination and stills
 *     the pulses and the route flow. Looping flight paths are exactly what that
 *     preference is for.
 *   - Colours are theme tokens (`var(--accent)`, `var(--brand-gold)`, …), so the
 *     map is correct in light and dark by construction — never hard-code a hex.
 *   - Planes ride the arcs with CSS `offset-path`; the string in each plane's
 *     `offsetPath` must stay identical to the matching arc's `d`, or the plane
 *     and its route drift apart.
 */

const HUB = { x: 430, y: 420 };

type Destination = {
  id: string;
  city: string;
  x: number;
  y: number;
  /** The arc from the hub to this city. Also the plane's offset-path. */
  d: string;
  /** Seconds for one fly-through, and when it first departs. */
  dur: number;
  delay: number;
};

// Nasuru's real destinations (Germany leads), spread for a legible layout.
const DESTINATIONS: Destination[] = [
  {
    id: "yyz",
    city: "Toronto",
    x: 150,
    y: 176,
    d: "M430 420 Q210 250 150 176",
    dur: 7.5,
    delay: 0,
  },
  { id: "lhr", city: "London", x: 412, y: 134, d: "M430 420 Q392 250 412 134", dur: 6, delay: 2.1 },
  {
    id: "ams",
    city: "Amsterdam",
    x: 512,
    y: 124,
    d: "M430 420 Q476 250 512 124",
    dur: 6.6,
    delay: 3.6,
  },
  {
    id: "ber",
    city: "Berlin",
    x: 606,
    y: 150,
    d: "M430 420 Q548 268 606 150",
    dur: 7.1,
    delay: 1.1,
  },
  {
    id: "dxb",
    city: "Dubai",
    x: 800,
    y: 258,
    d: "M430 420 Q650 338 800 258",
    dur: 8.2,
    delay: 4.4,
  },
];

// A filled paper-plane dart, nose at +x so CSS `offset-rotate: auto` points it
// along the arc; the tail notch at (-3 0) gives it direction at a glance.
const PLANE = "M14 0 L-10 -8 L-3 0 L-10 8 Z";

const STYLES = `
.flight-map { width: 100%; }
.flight-map svg { display: block; width: 100%; height: auto; }

/* Route arcs: a faint rail, with dots drifting along it toward the city. */
.flight-map .fm-rail { stroke: var(--accent); opacity: .18; }
.flight-map .fm-flow {
  stroke: var(--accent);
  stroke-dasharray: 1.5 13;
  stroke-linecap: round;
  opacity: .5;
  animation: fm-flow 1.3s linear infinite;
}
@keyframes fm-flow { to { stroke-dashoffset: -14.5; } }

/* Planes ride their arc on a loop, fading in just after take-off. */
.flight-map .fm-plane {
  offset-rotate: auto;
  fill: var(--accent);
  animation: fm-fly var(--dur) cubic-bezier(.45,.05,.55,.95) infinite;
  animation-delay: var(--delay);
  will-change: offset-distance;
}
@keyframes fm-fly {
  0%   { offset-distance: 0%;   opacity: 0; }
  7%   { opacity: 1; }
  88%  { opacity: 1; }
  100% { offset-distance: 100%; opacity: 0; }
}

/* A city lights up as a plane reaches it. */
.flight-map .fm-pulse {
  transform-box: fill-box;
  transform-origin: center;
  fill: var(--brand-gold);
  animation: fm-pulse var(--dur) ease-out infinite;
  animation-delay: var(--delay);
}
@keyframes fm-pulse {
  0%, 82% { transform: scale(.35); opacity: 0; }
  90%     { transform: scale(.35); opacity: .55; }
  100%    { transform: scale(2.1); opacity: 0; }
}

/* The departure hub breathes steadily. */
.flight-map .fm-hub-ring {
  transform-box: fill-box;
  transform-origin: center;
  animation: fm-hub 3.4s ease-out infinite;
}
@keyframes fm-hub {
  0%   { transform: scale(.5); opacity: .55; }
  80%  { opacity: 0; }
  100% { transform: scale(2.4); opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .flight-map .fm-plane {
    animation: none !important;
    offset-distance: 100% !important;
    opacity: 1 !important;
  }
  .flight-map .fm-flow,
  .flight-map .fm-pulse,
  .flight-map .fm-hub-ring { animation: none !important; opacity: 0 !important; }
}
`;

/**
 * Decorative by design: the hero's heading already states the offer, so the map
 * is marked `aria-hidden` rather than described line by line to a screen reader.
 */
export function FlightMap() {
  return (
    <div className="flight-map" aria-hidden="true">
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />

      <svg viewBox="0 0 1000 560" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="fmGlow" cx="43%" cy="60%" r="75%">
            <stop offset="0" stopColor="var(--brand-blue-soft)" stopOpacity=".9" />
            <stop offset="1" stopColor="var(--surface)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="fmPanel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--sunken)" />
            <stop offset="1" stopColor="var(--surface)" />
          </linearGradient>
          <filter id="fmSoft" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.2" />
          </filter>
        </defs>

        {/* Panel + atmospheric glow behind the routes. */}
        <rect width="1000" height="560" rx="24" fill="url(#fmPanel)" />
        <rect width="1000" height="560" rx="24" fill="url(#fmGlow)" />

        {/* Graticule: parallels and meridians imply the globe without claiming
            a real coastline. Faint, so the routes stay the subject. */}
        <g stroke="var(--line)" strokeWidth="1" fill="none" opacity=".7">
          {[120, 210, 300, 390, 480].map((y) => (
            <line key={y} x1="40" y1={y} x2="960" y2={y} />
          ))}
          {[180, 360, 540, 720].map((x) => (
            <path key={x} d={`M${x} 60 Q${x + (500 - x) * 0.18} 300 ${x} 500`} />
          ))}
        </g>

        {/* Routes: the rail, then the drifting flow along it. */}
        <g fill="none" strokeWidth="2.5">
          {DESTINATIONS.map((dst) => (
            <path key={`rail-${dst.id}`} className="fm-rail" d={dst.d} />
          ))}
          {DESTINATIONS.map((dst) => (
            <path key={`flow-${dst.id}`} className="fm-flow" d={dst.d} />
          ))}
        </g>

        {/* Destination cities. */}
        {DESTINATIONS.map((dst) => {
          const vars = {
            "--dur": `${dst.dur}s`,
            "--delay": `${dst.delay}s`,
          } as React.CSSProperties;
          const labelRight = dst.x < 820;
          return (
            <g key={dst.id}>
              <circle className="fm-pulse" cx={dst.x} cy={dst.y} r="16" style={vars} />
              <circle
                cx={dst.x}
                cy={dst.y}
                r="5.5"
                fill="var(--surface)"
                stroke="var(--brand-gold)"
                strokeWidth="2.5"
              />
              <text
                x={labelRight ? dst.x + 14 : dst.x - 14}
                y={dst.y + 5}
                textAnchor={labelRight ? "start" : "end"}
                fontSize="19"
                fontWeight="700"
                fill="var(--ink)"
                style={{ fontFamily: "inherit" }}
              >
                {dst.city}
              </text>
            </g>
          );
        })}

        {/* The departure hub: Lagos. */}
        <circle className="fm-hub-ring" cx={HUB.x} cy={HUB.y} r="15" fill="var(--accent)" />
        <circle
          cx={HUB.x}
          cy={HUB.y}
          r="9"
          fill="var(--accent)"
          filter="url(#fmSoft)"
          opacity=".5"
        />
        <circle cx={HUB.x} cy={HUB.y} r="7.5" fill="var(--accent)" />
        <circle cx={HUB.x} cy={HUB.y} r="3" fill="var(--on-accent)" />
        <text
          x={HUB.x}
          y={HUB.y + 34}
          textAnchor="middle"
          fontSize="20"
          fontWeight="800"
          fill="var(--ink)"
          style={{ fontFamily: "inherit" }}
        >
          Lagos
        </text>
        <text
          x={HUB.x}
          y={HUB.y + 54}
          textAnchor="middle"
          fontSize="13"
          fontWeight="600"
          fill="var(--muted)"
          letterSpacing="1.5"
          style={{ fontFamily: "inherit" }}
        >
          YOUR DEPARTURE
        </text>

        {/* Planes, each riding its own arc. Drawn last so they fly over the map. */}
        {DESTINATIONS.map((dst) => {
          const style = {
            offsetPath: `path('${dst.d}')`,
            "--dur": `${dst.dur}s`,
            "--delay": `${dst.delay}s`,
          } as React.CSSProperties;
          return <path key={`plane-${dst.id}`} className="fm-plane" style={style} d={PLANE} />;
        })}
      </svg>
    </div>
  );
}
