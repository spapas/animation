import {useCurrentFrame} from 'remotion';
import {fairy} from '../palette';

/** Layered far hills. */
export const FarHills = () => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame * 0.006) * 5;
  return (
    <g>
      <path
        d="M -40,760 C 180,650 400,700 600,745 C 800,650 1030,655 1240,735 C 1450,650 1720,660 1960,745 L 1960,1080 L -40,1080 Z"
        fill={fairy.hillFar}
        opacity={0.85}
        transform={`translate(${drift} 0)`}
      />
      <path
        d="M -40,830 C 220,750 430,800 660,815 C 900,745 1140,770 1380,820 C 1600,760 1800,790 1960,825 L 1960,1080 L -40,1080 Z"
        fill={fairy.hillMid}
        transform={`translate(${-drift} 0)`}
      />
    </g>
  );
};

type TreeSpec = {
  x: number;
  baseY: number;
  scale: number;
  kind: 'pine' | 'round';
  tone: 'far' | 'mid' | 'dark';
};

const TONE_FILL: Record<TreeSpec['tone'], string> = {
  far: fairy.treeFar,
  mid: fairy.treeMid,
  dark: fairy.treeDark,
};

const TONE_TOP: Record<TreeSpec['tone'], string> = {
  far: '#17475d',
  mid: '#123d50',
  dark: '#0c2c3c',
};

const TREES: TreeSpec[] = [
  {x: 90, baseY: 960, scale: 1.65, kind: 'pine', tone: 'dark'},
  {x: 230, baseY: 905, scale: 0.95, kind: 'round', tone: 'mid'},
  {x: 330, baseY: 900, scale: 1.05, kind: 'pine', tone: 'far'},
  {x: 445, baseY: 915, scale: 0.8, kind: 'round', tone: 'far'},
  {x: 560, baseY: 902, scale: 1.15, kind: 'pine', tone: 'mid'},
  {x: 700, baseY: 912, scale: 0.9, kind: 'round', tone: 'far'},
  {x: 860, baseY: 900, scale: 1.2, kind: 'pine', tone: 'mid'},
  {x: 1010, baseY: 912, scale: 0.85, kind: 'round', tone: 'far'},
  {x: 1150, baseY: 903, scale: 1.1, kind: 'pine', tone: 'mid'},
  {x: 1290, baseY: 915, scale: 0.95, kind: 'round', tone: 'far'},
  {x: 1420, baseY: 900, scale: 1.2, kind: 'pine', tone: 'far'},
  {x: 1560, baseY: 910, scale: 0.9, kind: 'round', tone: 'mid'},
  {x: 1680, baseY: 905, scale: 1.15, kind: 'pine', tone: 'mid'},
  {x: 1820, baseY: 965, scale: 1.7, kind: 'pine', tone: 'dark'},
];

const Pine = ({fill, top}: {fill: string; top: string}) => {
  return (
    <g>
      <rect x={-11} y={-46} width={22} height={52} rx={4} fill={fairy.trunk} />
      <polygon points="0,-176 108,-16 -108,-16" fill={fill} />
      <polygon points="0,-264 88,-104 -88,-104" fill={fill} />
      <polygon points="0,-344 66,-198 -66,-198" fill={fill} />
      <polygon points="0,-344 66,-198 0,-198" fill={top} opacity={0.35} />
      <polygon points="0,-176 108,-16 24,-16" fill={top} opacity={0.22} />
    </g>
  );
};

const RoundTree = ({fill, top}: {fill: string; top: string}) => {
  return (
    <g>
      <rect x={-10} y={-96} width={20} height={102} rx={5} fill={fairy.trunk} />
      <circle cx={0} cy={-172} r={96} fill={fill} />
      <circle cx={-72} cy={-124} r={62} fill={fill} />
      <circle cx={74} cy={-130} r={64} fill={fill} />
      <circle cx={-26} cy={-206} r={48} fill={top} opacity={0.35} />
    </g>
  );
};

/**
 * Mid-ground row of stylised trees with a gentle sway. `skip` takes
 * [fromX, toX] ranges to leave open for characters.
 */
export const MidTrees = ({skip = []}: {skip?: Array<[number, number]>}) => {
  const frame = useCurrentFrame();
  const visible = TREES.filter((t) => !skip.some(([a, b]) => t.x >= a && t.x <= b));
  return (
    <g>
      {visible.map((t, i) => {
        const phase = i * 1.7;
        const sway = Math.sin(frame * 0.02 + phase) * 0.7;
        const fill = TONE_FILL[t.tone];
        const top = TONE_TOP[t.tone];
        return (
          <g key={i} transform={`translate(${t.x} ${t.baseY}) scale(${t.scale}) rotate(${sway})`}>
            {t.kind === 'pine' ? <Pine fill={fill} top={top} /> : <RoundTree fill={fill} top={top} />}
          </g>
        );
      })}
    </g>
  );
};

const TUFTS: Array<{x: number; y: number; s: number; phase: number}> = [
  {x: 140, y: 892, s: 1, phase: 0},
  {x: 310, y: 950, s: 1.2, phase: 1.2},
  {x: 520, y: 908, s: 0.9, phase: 2.1},
  {x: 760, y: 968, s: 1.1, phase: 0.7},
  {x: 980, y: 925, s: 0.85, phase: 2.8},
  {x: 1210, y: 975, s: 1.15, phase: 1.9},
  {x: 1440, y: 918, s: 1, phase: 0.4},
  {x: 1650, y: 958, s: 1.2, phase: 2.4},
  {x: 1810, y: 898, s: 0.9, phase: 3.1},
];

const GrassTuft = ({x, y, s, phase}: {x: number; y: number; s: number; phase: number}) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.05 + phase) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -16,0 Q -20,-24 -30,-38 Q -12,-26 -6,0 Z" fill={fairy.grass} transform={`rotate(${sway} 0 0)`} />
      <path d="M -4,0 Q -2,-34 4,-52 Q 8,-28 8,0 Z" fill={fairy.grassLight} opacity={0.8} transform={`rotate(${sway * 0.6} 0 0)`} />
      <path d="M 8,0 Q 18,-22 28,-34 Q 20,-14 16,0 Z" fill={fairy.grass} transform={`rotate(${sway * 0.9} 0 0)`} />
    </g>
  );
};

/** Dark foreground ground band with swaying grass tufts. */
export const Ground = () => {
  return (
    <g>
      <path
        d="M 0,842 C 300,814 640,862 960,842 C 1280,822 1600,866 1920,832 L 1920,1080 L 0,1080 Z"
        fill="url(#groundGrad)"
      />
      <path
        d="M 0,842 C 300,814 640,862 960,842 C 1280,822 1600,866 1920,832"
        fill="none"
        stroke={fairy.grassLight}
        strokeWidth={4}
        opacity={0.22}
      />
      {TUFTS.map((t, i) => (
        <GrassTuft key={i} {...t} />
      ))}
    </g>
  );
};

/** The big storybook pine, base at (x, y). */
export const BigPine = ({x, y, scale = 1}: {x: number; y: number; scale?: number}) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.018) * 0.4;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${sway})`}>
      <path d="M -34,0 C -28,-120 -30,-240 -26,-360 L 26,-360 C 30,-240 28,-120 34,0 Z" fill={fairy.trunk} />
      <path d="M 0,0 L 26,-360 L 34,0 Z" fill={fairy.trunkLit} opacity={0.45} />
      <g>
        <polygon points="0,-760 220,-430 -220,-430" fill={fairy.treeMid} />
        <polygon points="0,-700 244,-330 -244,-330" fill={fairy.treeFar} />
        <polygon points="0,-580 270,-190 -270,-190" fill={fairy.treeMid} />
        <polygon points="0,-470 292,-60 -292,-60" fill={fairy.treeDark} />
        {/* moon-kissed right edges */}
        <polygon points="0,-760 220,-430 40,-430" fill="#1f5a6b" opacity={0.35} />
        <polygon points="0,-580 270,-190 60,-190" fill="#1f5a6b" opacity={0.3} />
        <polygon points="0,-470 292,-60 80,-60" fill="#1f5a6b" opacity={0.25} />
        {/* little warm windows of pine-cone lights */}
        <circle cx={-90} cy={-260} r={8} fill={fairy.glow} opacity={0.5} />
        <circle cx={120} cy={-400} r={7} fill={fairy.glow} opacity={0.4} />
      </g>
    </g>
  );
};

/** Winding forest path fading into the dark; `lit` warms it up. */
export const WindingPath = ({
  lit = 0,
  from = [80, 952],
  to = [1480, 846],
}: {
  lit?: number;
  from?: [number, number];
  to?: [number, number];
}) => {
  const [x0, y0] = from;
  const [x1, y1] = to;
  const midX = (x0 + x1) / 2;
  const d = `M ${x0},${y0} C ${midX - 160},${y0 - 10} ${midX - 120},${(y0 + y1) / 2 + 20} ${midX},${(y0 + y1) / 2} C ${midX + 140},${y1 + 4} ${midX + 180},${y1 - 8} ${x1},${y1}`;
  return (
    <g>
      <path d={d} fill="none" stroke={fairy.path} strokeWidth={68} strokeLinecap="round" opacity={0.9} />
      <path d={d} fill="none" stroke="#24526a" strokeWidth={52} strokeLinecap="round" opacity={0.5} />
      {lit > 0 ? (
        <path
          d={d}
          fill="none"
          stroke="#ffd75e"
          strokeWidth={46}
          strokeLinecap="round"
          opacity={0.32 * lit}
          strokeDasharray="1 1"
        />
      ) : null}
    </g>
  );
};

/** Cozy shell-roofed snail house with a warm glowing window. */
export const SnailHouse = ({x, y, scale = 1}: {x: number; y: number; scale?: number}) => {
  const frame = useCurrentFrame();
  const pulse = 0.78 + 0.1 * Math.sin(frame * 0.09);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={-6} rx={150} ry={22} fill="#061421" opacity={0.45} />
      <ellipse cx={0} cy={-110} rx={190} ry={190} fill="url(#glowHalo)" opacity={0.42 * pulse} />
      {/* walls */}
      <path d="M -112,0 L -112,-118 C -112,-170 -58,-204 0,-204 C 58,-204 112,-170 112,-118 L 112,0 Z" fill={fairy.houseWall} />
      <path d="M 26,0 L 112,0 L 112,-118 C 112,-160 76,-190 26,-202 Z" fill={fairy.houseWallShade} opacity={0.55} />
      {/* shell roof */}
      <path d="M -142,-126 C -150,-232 -72,-314 0,-314 C 72,-314 150,-232 142,-126 C 90,-168 -90,-168 -142,-126 Z" fill={fairy.houseRoof} />
      <path d="M 34,-126 C 90,-312 120,-240 142,-126 C 100,-152 66,-156 34,-150 Z" fill="#a9523f" opacity={0.55} />
      <path
        d="M 0,-292 C 42,-280 66,-244 60,-206 C 52,-168 6,-152 -30,-166 C -66,-180 -80,-224 -52,-256 C -30,-282 22,-282 46,-252 C 64,-228 54,-196 26,-186 C 2,-178 -22,-196 -14,-220 C -8,-236 16,-238 22,-224"
        fill="none"
        stroke={fairy.snailShellLight}
        strokeWidth={13}
        strokeLinecap="round"
        opacity={0.92}
      />
      {/* chimney */}
      <rect x={64} y={-300} width={30} height={62} rx={6} fill={fairy.houseRoof} />
      <rect x={58} y={-306} width={42} height={14} rx={5} fill="#a9523f" />
      {/* door */}
      <path d="M -36,0 L -36,-70 C -36,-98 -16,-112 0,-112 C 16,-112 36,-98 36,-70 L 36,0 Z" fill={fairy.houseDoor} />
      <path d="M -24,0 L -24,-68 C -24,-86 -12,-96 0,-96 C 12,-96 24,-86 24,-68 L 24,0 Z" fill="#5d3d4d" />
      <circle cx={14} cy={-48} r={6} fill={fairy.glow} />
      {/* glowing window */}
      <circle cx={-62} cy={-96} r={62} fill="#ffd75e" opacity={0.3 * pulse} />
      <circle cx={-62} cy={-96} r={34} fill={fairy.houseWindow} stroke={fairy.houseDoor} strokeWidth={7} />
      <path d="M -62,-130 L -62,-62 M -96,-96 L -28,-96" stroke={fairy.houseDoor} strokeWidth={5} />
      {/* tiny warm pollen dots */}
      <circle cx={-110} cy={-250} r={5} fill={fairy.glow} opacity={0.65} />
      <circle cx={96} cy={-210} r={4} fill={fairy.glow} opacity={0.55} />
    </g>
  );
};
