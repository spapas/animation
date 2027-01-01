import {useCurrentFrame} from 'remotion';
import {fairy} from '../palette';

export type SnailMood = 'sad' | 'happy' | 'neutral' | 'curious';

type SnailProps = {
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  mood?: SnailMood;
  /** 0 = still, 1 = full crawling wiggle. */
  crawl?: number;
  phase?: number;
  look?: number;
  /** Shows an animated sweat drop when 1. */
  sweat?: number;
};

/**
 * Little snail: peach body, spiral coral shell, eyestalks. Origin (0,0) is
 * the middle of its foot on the ground.
 */
export const Snail = ({
  x,
  y,
  scale = 1,
  facing = 1,
  mood = 'neutral',
  crawl = 1,
  phase = 0,
  look = 0,
  sweat = 0,
}: SnailProps) => {
  const frame = useCurrentFrame();
  const t = frame * 0.24 + phase;
  const wobble = Math.sin(t) * 2.4 * crawl;
  const squash = 1 + 0.04 * Math.sin(t * 2) * crawl;
  const shellRot = Math.sin(t + 0.6) * 2.2 * crawl;
  const stalkSway = Math.sin(t * 0.9 + 0.5) * 5;
  const pupilX = look * 4;

  const mouth =
    mood === 'sad'
      ? 'M 72,-30 Q 83,-38 94,-30'
      : mood === 'happy'
        ? 'M 72,-37 Q 83,-26 94,-37'
        : mood === 'curious'
          ? 'M 76,-34 Q 83,-32 90,-34'
          : 'M 74,-34 Q 83,-30 92,-34';

  const sweatBob = Math.sin(frame * 0.2) * 4;

  return (
    <g transform={`translate(${x} ${y + wobble}) scale(${scale * facing} ${scale})`}>
      {/* shadow */}
      <ellipse cx={-4} cy={8} rx={118} ry={16} fill="#04101c" opacity={0.45} />

      {/* crawling foot bumps */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <ellipse
          key={i}
          cx={-88 + i * 33}
          cy={-2 + Math.sin(t * 1.6 + i * 0.9) * 2 * crawl}
          rx={20}
          ry={7}
          fill={fairy.snailBodyDark}
          opacity={0.55}
        />
      ))}

      {/* body */}
      <g transform={`scale(1 ${squash})`}>
        <ellipse cx={-12} cy={-18} rx={98} ry={25} fill={fairy.snailBody} />
        {/* raised neck + head */}
        <path
          d="M 48,-14 C 54,-44 66,-70 82,-76 L 114,-44 C 108,-20 96,-8 80,-4 Z"
          fill={fairy.snailBody}
        />
        <circle cx={86} cy={-52} r={35} fill={fairy.snailBody} />
        {/* belly highlight */}
        <path d="M -96,-18 Q -30,-4 52,-16" fill="none" stroke="#ffd0b0" strokeWidth={6} opacity={0.45} strokeLinecap="round" />
      </g>

      {/* eyestalks */}
      <g transform={`rotate(${stalkSway} 80 -74)`}>
        <path d="M 76,-78 Q 66,-98 64,-114" fill="none" stroke={fairy.snailBodyDark} strokeWidth={7} strokeLinecap="round" />
        <circle cx={63} cy={-118} r={11} fill="#fffdf2" stroke={fairy.snailBodyDark} strokeWidth={3} />
        <circle cx={63 + pupilX} cy={-117} r={4.6} fill="#132a3a" />
        <circle cx={60 + pupilX} cy={-120} r={1.8} fill="#ffffff" />
        <path d="M 94,-80 Q 98,-100 100,-114" fill="none" stroke={fairy.snailBodyDark} strokeWidth={7} strokeLinecap="round" />
        <circle cx={101} cy={-118} r={11} fill="#fffdf2" stroke={fairy.snailBodyDark} strokeWidth={3} />
        <circle cx={101 + pupilX} cy={-117} r={4.6} fill="#132a3a" />
        <circle cx={98 + pupilX} cy={-120} r={1.8} fill="#ffffff" />
      </g>

      {/* shell */}
      <g transform={`rotate(${shellRot} -16 -58)`}>
        <circle cx={-16} cy={-58} r={56} fill={fairy.snailShell} stroke={fairy.snailShellDark} strokeWidth={5} />
        <path
          d="M -16,-86 C -4,-86 4,-76 3,-64 C 2,-50 -14,-44 -28,-50 C -44,-58 -46,-78 -32,-92 C -16,-106 10,-106 26,-90 C 40,-74 38,-50 22,-36"
          fill="none"
          stroke={fairy.snailShellLight}
          strokeWidth={9}
          strokeLinecap="round"
          opacity={0.95}
        />
        <path d="M -56,-84 Q -70,-66 -64,-44" fill="none" stroke="#ffb694" strokeWidth={7} strokeLinecap="round" opacity={0.55} />
      </g>

      {/* cheek + mouth */}
      <circle cx={100} cy={-40} r={8} fill="#ff8f7a" opacity={0.6} />
      <path d={mouth} fill="none" stroke={fairy.fireflyLine} strokeWidth={4.5} strokeLinecap="round" />
      {/* eyebrows */}
      {mood === 'sad' ? (
        <>
          <path d="M 50,-136 L 66,-130" fill="none" stroke={fairy.fireflyLine} strokeWidth={4} strokeLinecap="round" />
          <path d="M 90,-130 L 106,-136" fill="none" stroke={fairy.fireflyLine} strokeWidth={4} strokeLinecap="round" />
        </>
      ) : null}

      {sweat > 0 ? (
        <g transform={`translate(132 ${-92 + sweatBob})`} opacity={sweat}>
          <path d="M 0,-16 C 10,-2 12,6 0,12 C -12,6 -10,-2 0,-16 Z" fill="#bfe8ff" opacity={0.92} />
          <circle cx={-3} cy={2} r={2.6} fill="#ffffff" opacity={0.8} />
        </g>
      ) : null}
    </g>
  );
};
