import {useCurrentFrame} from 'remotion';
import {fairy} from '../palette';

type LeafProps = {
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
  /** Extra sway amplitude in degrees (gentle breeze). */
  sway?: number;
  phase?: number;
  flip?: boolean;
};

/**
 * Picture-book leaf. Local origin (0,0) is the middle of the blade; the stem
 * runs down to about y = 118. Drawn pointing upwards.
 */
export const Leaf = ({
  x,
  y,
  scale = 1,
  rotation = 0,
  sway = 2.5,
  phase = 0,
  flip = false,
}: LeafProps) => {
  const frame = useCurrentFrame();
  const swayAngle = Math.sin(frame * 0.045 + phase) * sway;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotation + swayAngle}) scale(${flip ? -scale : scale} ${scale})`}>
      {/* stem */}
      <path d="M 0,74 Q 12,104 30,122" fill="none" stroke="#1f7a5c" strokeWidth={10} strokeLinecap="round" />
      {/* blade */}
      <path
        d="M 0,78 C -94,12 -92,-122 0,-180 C 92,-122 94,12 0,78 Z"
        fill="url(#leafGrad)"
        stroke={fairy.vein}
        strokeWidth={5}
      />
      {/* moonlit edge highlight */}
      <path
        d="M -4,-166 C -74,-116 -76,-6 -6,60"
        fill="none"
        stroke={fairy.leafLight}
        strokeWidth={6}
        opacity={0.55}
        strokeLinecap="round"
      />
      {/* midrib */}
      <path d="M 0,72 L 0,-166" fill="none" stroke={fairy.vein} strokeWidth={7} strokeLinecap="round" />
      {/* side veins */}
      {[38, -8, -54, -100].map((vy, i) => (
        <g key={i} opacity={0.85}>
          <path d={`M 0,${vy} Q 32,${vy - 14} 56,${vy - 42}`} fill="none" stroke={fairy.vein} strokeWidth={5} strokeLinecap="round" />
          <path d={`M 0,${vy} Q -32,${vy - 14} -56,${vy - 42}`} fill="none" stroke={fairy.vein} strokeWidth={5} strokeLinecap="round" />
        </g>
      ))}
      {/* dew drop */}
      <ellipse cx={-32} cy={-70} rx={7} ry={9} fill="#d6f0ff" opacity={0.65} />
    </g>
  );
};
