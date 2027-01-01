import {useCurrentFrame} from 'remotion';

type StarSpec = {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  base: number;
  sparkle: boolean;
};

const mulberry32 = (seed: number) => {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const STARS: StarSpec[] = (() => {
  const rnd = mulberry32(20260412);
  const stars: StarSpec[] = [];
  for (let i = 0; i < 120; i++) {
    const r = 1 + rnd() * 2.6;
    stars.push({
      x: rnd() * 1920,
      y: 20 + rnd() * 640,
      r,
      phase: rnd() * Math.PI * 2,
      speed: 0.05 + rnd() * 0.11,
      base: 0.45 + rnd() * 0.5,
      sparkle: r > 2.85,
    });
  }
  return stars;
})();

/** Night sky: vertical gradient plus deterministic twinkling stars. */
export const Sky = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <rect x={0} y={0} width={1920} height={1080} fill="url(#skyGrad)" />
      {/* soft horizon haze */}
      <ellipse cx={960} cy={760} rx={1100} ry={230} fill="#2b6680" opacity={0.16} />
      {STARS.map((s, i) => {
        const twinkle = 0.55 + 0.45 * Math.sin(frame * s.speed + s.phase);
        const opacity = Math.min(1, Math.max(0.06, s.base * twinkle));
        if (s.sparkle) {
          const size = s.r * 2.6;
          return (
            <g key={i} transform={`translate(${s.x} ${s.y})`} opacity={opacity}>
              <path
                d={`M 0,${-size} Q ${size * 0.18},${-size * 0.18} ${size},0 Q ${size * 0.18},${size * 0.18} 0,${size} Q ${-size * 0.18},${size * 0.18} ${-size},0 Q ${-size * 0.18},${-size * 0.18} 0,${-size} Z`}
                fill="#fff4d6"
              />
            </g>
          );
        }
        return <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff4d6" opacity={opacity} />;
      })}
    </g>
  );
};

/** Warm full moon with a softly breathing halo. */
export const Moon = ({x, y, r}: {x: number; y: number; r: number}) => {
  const frame = useCurrentFrame();
  const pulse = 0.52 + 0.05 * Math.sin(frame * 0.045);
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * 3.3} fill="url(#moonGlow)" opacity={pulse} />
      <circle r={r} fill="#f8efc4" />
      <circle r={r} fill="#fff6d4" opacity={0.35} transform={`translate(${-r * 0.16} ${-r * 0.18})`} />
      <ellipse cx={-r * 0.32} cy={-r * 0.18} rx={r * 0.2} ry={r * 0.15} fill="#e6d79c" opacity={0.75} />
      <ellipse cx={r * 0.26} cy={r * 0.28} rx={r * 0.24} ry={r * 0.19} fill="#e6d79c" opacity={0.65} />
      <ellipse cx={r * 0.34} cy={-r * 0.36} rx={r * 0.11} ry={r * 0.09} fill="#e6d79c" opacity={0.6} />
      <circle cx={-r * 0.08} cy={r * 0.45} r={r * 0.08} fill="#e6d79c" opacity={0.55} />
    </g>
  );
};
