import { CSSProperties } from "react";

// ? ---------------------------------------------------------------------------
// ? NetworkBackdrop — the landing page background: a gateway core with circuit
// ? traces branching out to the services around it, and light travelling along
// ? them in both directions. Drawn in code (no image), so it follows the theme
// ? tokens in light and dark mode and carries no product wordmark.
// ? ---------------------------------------------------------------------------

const WIDTH = 1400;
const HEIGHT = 800;
const CX = WIDTH / 2;
const CY = HEIGHT / 2;

type Point = [number, number];

interface Trace {
  d: string;
  end: Point;
  side: "left" | "right";
  shape: "ring" | "dot" | "square";
  /** Seconds before the trace draws itself and its pulse starts. */
  delay: number;
  /** Seconds one pulse takes to travel the trace and rest. */
  duration: number;
  inbound: boolean;
}

/** Small deterministic generator: the drawing is the same on every visit. */
function seeded(seed: number) {
  let state = seed;

  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;

    return state / 4294967296;
  };
}

const step = (from: Point, direction: number, length: number): Point => {
  const angle = (direction * Math.PI) / 4;

  return [
    Math.round(from[0] + Math.cos(angle) * length),
    Math.round(from[1] + Math.sin(angle) * length),
  ];
};

const toPath = (points: Point[]) =>
  points.map(([x, y], index) => `${index ? "L" : "M"}${x} ${y}`).join(" ");

/**
 * Traces leave the core along the eight compass directions and bend by 45°,
 * like tracks on a circuit board. The wedge under the core stays empty.
 */
function buildTraces(): Trace[] {
  const random = seeded(7);
  const traces: Trace[] = [];
  const COUNT = 34;

  for (let index = 0; index < COUNT; index++) {
    // 120°..420°: everything but the 60° wedge pointing straight down
    const degrees = 120 + (300 * (index + 0.5)) / COUNT;
    const radians = (degrees * Math.PI) / 180;
    const start: Point = [
      Math.round(CX + Math.cos(radians) * 104),
      Math.round(CY + Math.sin(radians) * 104),
    ];
    const heading = Math.round(degrees / 45);
    const turn = random() > 0.5 ? 1 : -1;

    const first = step(start, heading, 50 + random() * 110);
    const second = step(first, heading + turn, 40 + random() * 120);
    const third =
      random() > 0.35 ? step(second, heading, 30 + random() * 110) : null;

    const side = Math.cos(radians) < 0 ? "left" : "right";
    const common = { side, inbound: random() > 0.5 } as const;

    traces.push({
      ...common,
      d: toPath(third ? [start, first, second, third] : [start, first, second]),
      end: third ?? second,
      shape: random() > 0.75 ? "square" : random() > 0.5 ? "dot" : "ring",
      delay: random() * 1.8,
      duration: 4 + random() * 5,
    });

    // Some traces fork at their first bend
    if (random() > 0.6) {
      const fork = step(first, heading - turn, 30 + random() * 70);

      traces.push({
        ...common,
        d: toPath([first, fork]),
        end: fork,
        shape: "dot",
        delay: 1 + random() * 1.8,
        duration: 5 + random() * 5,
      });
    }
  }

  return traces;
}

const TRACES = buildTraces();

const hexagon = (radius: number, rotation = -90): Point[] =>
  Array.from({ length: 6 }, (_, index) => {
    const angle = ((rotation + index * 60) * Math.PI) / 180;

    return [
      Math.round(CX + Math.cos(angle) * radius),
      Math.round(CY + Math.sin(angle) * radius),
    ];
  });

const OUTER = hexagon(92);
const INNER = hexagon(46, -60);
const polygon = (points: Point[]) => points.map((p) => p.join(",")).join(" ");

// The facets: each outer corner joined to the two inner corners beside it
const FACETS = OUTER.flatMap((outer, index) =>
  INNER.filter((_, inner) => inner === index || inner === (index + 5) % 6).map(
    (inner) => toPath([outer, inner])
  )
);

const STYLES = `
.nb-trace {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: nb-draw 1.6s ease-out var(--nb-delay) forwards;
}
.nb-pulse {
  stroke-dasharray: 0.14 1;
  stroke-dashoffset: 0.14;
  animation: nb-flow var(--nb-duration) linear calc(var(--nb-delay) + 1.6s) infinite;
}
.nb-pulse-inbound { animation-direction: reverse; }
.nb-node {
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  animation:
    nb-appear 0.6s ease-out calc(var(--nb-delay) + 1.4s) forwards,
    nb-blink var(--nb-duration) ease-in-out calc(var(--nb-delay) + 2s) infinite;
}
.nb-core {
  transform-box: fill-box;
  transform-origin: center;
  animation: nb-breathe 7s ease-in-out infinite;
}
@keyframes nb-draw { to { stroke-dashoffset: 0; } }
@keyframes nb-flow {
  0% { stroke-dashoffset: 0.14; }
  55%, 100% { stroke-dashoffset: -1; }
}
@keyframes nb-appear { to { opacity: 1; } }
@keyframes nb-blink {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.35); }
}
@keyframes nb-breathe {
  0%, 100% { opacity: 0.75; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.03); }
}
@media (prefers-reduced-motion: reduce) {
  .nb-trace { animation: none; stroke-dashoffset: 0; }
  .nb-pulse { animation: none; opacity: 0; }
  .nb-node { animation: none; opacity: 1; }
  .nb-core { animation: none; }
}
`;

// Cyan (the gateway's group accent) on one side, violet (the lab brand) on the
// other. Light mode takes the deeper steps of each scale so the lines hold on
// the soft grey page; dark mode takes the bright ones.
const SIDE_COLOR = {
  left: "text-infra-600 dark:text-infra-400",
  right: "text-brand-500 dark:text-brand-300",
};

function Node({ trace }: { trace: Trace }) {
  const [x, y] = trace.end;

  if (trace.shape === "square") {
    return (
      <rect
        x={x - 5}
        y={y - 5}
        width={10}
        height={10}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
      />
    );
  }

  if (trace.shape === "dot") {
    return <circle cx={x} cy={y} r={4} fill="currentColor" />;
  }

  return (
    <circle
      cx={x}
      cy={y}
      r={6}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
    />
  );
}

export default function NetworkBackdrop() {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      className="fixed inset-0 z-0 h-full w-full pointer-events-none opacity-60 dark:opacity-70"
    >
      <style>{STYLES}</style>

      <defs>
        <pattern
          id="nb-grid"
          width={50}
          height={50}
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M50 0H0V50"
            fill="none"
            stroke="currentColor"
            strokeWidth={1}
          />
        </pattern>

        {/* Fades the drawing where the sign-in panel sits, and at the edges */}
        <radialGradient id="nb-fade" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="white" stopOpacity={0.35} />
          <stop offset="22%" stopColor="white" stopOpacity={0.5} />
          <stop offset="40%" stopColor="white" stopOpacity={1} />
          <stop offset="75%" stopColor="white" stopOpacity={0.9} />
          <stop offset="100%" stopColor="white" stopOpacity={0} />
        </radialGradient>
        <mask id="nb-mask">
          <rect width={WIDTH} height={HEIGHT} fill="url(#nb-fade)" />
        </mask>

        <linearGradient id="nb-core-stroke" x1="0%" x2="100%">
          <stop offset="0%" className="[stop-color:var(--color-infra-600)] dark:[stop-color:var(--color-infra-400)]" />
          <stop offset="100%" className="[stop-color:var(--color-brand-500)] dark:[stop-color:var(--color-brand-300)]" />
        </linearGradient>
      </defs>

      <g mask="url(#nb-mask)">
        <rect
          width={WIDTH}
          height={HEIGHT}
          fill="url(#nb-grid)"
          className="text-brand-700 dark:text-infra-300 opacity-[0.07] dark:opacity-[0.06]"
        />

        {(["left", "right"] as const).map((side) => (
          <g
            key={side}
            className={SIDE_COLOR[side]}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {TRACES.filter((trace) => trace.side === side).map((trace) => {
              const timing = {
                "--nb-delay": `${trace.delay.toFixed(2)}s`,
                "--nb-duration": `${trace.duration.toFixed(2)}s`,
              } as CSSProperties;

              return (
                <g key={trace.d} style={timing}>
                  <path
                    d={trace.d}
                    pathLength={1}
                    stroke="currentColor"
                    strokeWidth={2}
                    className="nb-trace opacity-40 dark:opacity-45"
                  />
                  <path
                    d={trace.d}
                    pathLength={1}
                    stroke="currentColor"
                    strokeWidth={3}
                    className={`nb-pulse dark:[filter:drop-shadow(0_0_5px_currentColor)] ${
                      trace.inbound ? "nb-pulse-inbound" : ""
                    }`}
                  />
                  <g className="nb-node">
                    <Node trace={trace} />
                  </g>
                </g>
              );
            })}
          </g>
        ))}

        <g
          className="nb-core"
          fill="none"
          stroke="url(#nb-core-stroke)"
          strokeLinejoin="round"
        >
          <polygon
            points={polygon(OUTER)}
            strokeWidth={3}
            className="[fill:var(--color-infra-600)] dark:[fill:var(--color-infra-400)] [fill-opacity:0.08]"
          />
          <polygon points={polygon(INNER)} strokeWidth={2} />
          {FACETS.map((d) => (
            <path key={d} strokeWidth={1.5} d={d} />
          ))}
        </g>
      </g>
    </svg>
  );
}
