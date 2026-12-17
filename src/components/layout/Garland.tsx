import { cn } from "@/lib/utils";

const SWAGS = 3;
const PER_SWAG = 6;
const WIDTH = 1200;
const TOP = 6;
const SAG = 34;
const COLORS = ["#ffb31a", "#ef6a9b", "#fff1bf"];

const span = WIDTH / SWAGS;
const wire = Array.from({ length: SWAGS }, (_, i) => {
  const x0 = i * span;
  return `${i === 0 ? `M0 ${TOP}` : ""} Q${x0 + span / 2} ${TOP + SAG * 2} ${x0 + span} ${TOP}`;
}).join(" ");

const bulbs = Array.from({ length: SWAGS * PER_SWAG }, (_, i) => {
  const swag = Math.floor(i / PER_SWAG);
  const u = ((i % PER_SWAG) + 0.5) / PER_SWAG;
  return {
    x: swag * span + u * span,
    y: TOP + SAG * 4 * u * (1 - u) + 7,
    color: COLORS[i % COLORS.length],
    delay: (i % 4) * 0.45,
  };
});

export default function Garland({ className }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${WIDTH} 60`} preserveAspectRatio="none" className={cn("pointer-events-none h-12 w-full", className)} aria-hidden="true">
      <path d={wire} fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      {bulbs.map((b, i) => (
        <g key={i} className="animate-twinkle" style={{ animationDelay: `${b.delay}s` }}>
          <line x1={b.x} y1={b.y - 7} x2={b.x} y2={b.y - 3} stroke="currentColor" strokeOpacity="0.3" vectorEffect="non-scaling-stroke" />
          <ellipse cx={b.x} cy={b.y} rx="9" ry="11" fill={b.color} opacity="0.16" />
          <ellipse cx={b.x} cy={b.y} rx="3.2" ry="4" fill={b.color} />
        </g>
      ))}
    </svg>
  );
}
