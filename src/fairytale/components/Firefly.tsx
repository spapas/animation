import {useCurrentFrame} from 'remotion';
import {fairy} from '../palette';

export type FireflyMood = 'happy' | 'worried' | 'determined' | 'sleepy' | 'amazed';

type FireflyProps = {
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  /** Target brightness: 0 = dark, 1 = warm glow, 1.3 = full shine. */
  glow?: number;
  /** 0 = wings folded, 1 = wings open. */
  wingOpen?: number;
  mood?: FireflyMood;
  /** Bob amplitude in local px (0 = static). */
  bob?: number;
  bobSpeed?: number;
  phase?: number;
  /** Wing flutter speed factor (0 = still wings). */
  flutter?: number;
  /** Pupil offset -1..1. */
  look?: number;
  showHalo?: boolean;
  rotate?: number;
  /** Extra breathing amplitude (default 0.025). */
  breatheAmp?: number;
};

/**
 * Φωτεινούλης the firefly: glowing body, fluttering wings, antennae, rosy
 * cheeks and an expressive face. Origin (0,0) is the middle of the body.
 */
export const Firefly = ({
  x,
  y,
  scale = 1,
  facing = 1,
  glow = 1,
  wingOpen = 1,
  mood = 'happy',
  bob = 0,
  bobSpeed = 0.12,
  phase = 0,
  flutter = 1,
  look = 0,
  showHalo = true,
  rotate = 0,
  breatheAmp = 0.025,
}: FireflyProps) => {
  const frame = useCurrentFrame();

  const bobY = Math.sin(frame * bobSpeed + phase) * bob;
  const breathe = 1 + breatheAmp * Math.sin(frame * 0.16 + phase);
  const pulse = 0.88 + 0.12 * Math.sin(frame * 0.22 + phase);
  const glowLevel = Math.max(0, glow) * pulse;

  // Wing flap angle (degrees); flapping slows down when folded.
  const flap = Math.sin(frame * (0.5 + flutter * 0.55) + phase) * 17 * (0.25 + 0.75 * wingOpen);
  const wingRot = 24 - 62 * wingOpen + flap;
  const wingScaleX = 0.52 + 0.48 * wingOpen;
  const wingScaleY = 0.3 + 0.7 * wingOpen;

  const antennaWiggle = Math.sin(frame * 0.17 + phase) * 3.5;
  const blinkCycle = (frame + Math.round(phase * 20)) % 86;
  const blink = mood === 'sleepy' ? 0.12 : blinkCycle < 4 ? 0.14 : 1;
  const sleeping = mood === 'sleepy';

  const browLeft =
    mood === 'worried'
      ? 'M -22,-63 L -4,-69'
      : mood === 'determined'
        ? 'M -22,-69 L -4,-62'
        : mood === 'amazed'
          ? 'M -21,-70 Q -12,-75 -4,-70'
          : 'M -21,-65 Q -12,-70 -4,-65';
  const browRight =
    mood === 'worried'
      ? 'M 4,-69 L 22,-63'
      : mood === 'determined'
        ? 'M 4,-62 L 22,-69'
        : mood === 'amazed'
          ? 'M 4,-70 Q 12,-75 21,-70'
          : 'M 4,-65 Q 12,-70 21,-65';
  const showBrows = mood !== 'sleepy';

  const pupilX = look * 3.2;

  return (
    <g
      transform={`translate(${x} ${y + bobY}) rotate(${rotate}) scale(${scale * facing} ${scale})`}
    >
      {/* pulsing glow halo behind everything */}
      {showHalo ? (
        <>
          <circle r={168} fill="url(#glowHalo)" opacity={Math.min(1, glowLevel * 0.95)} />
        </>
      ) : null}

      {/* wings (behind the body) */}
      <g transform={`translate(-17 -20) rotate(${wingRot}) scale(${wingScaleX} ${wingScaleY})`}>
        <path
          d="M 0,0 C -18,-44 -62,-88 -88,-68 C -100,-56 -58,-12 0,0 Z"
          fill="url(#wingGrad)"
          stroke="#ffffff"
          strokeOpacity={0.4}
          strokeWidth={4}
        />
        <path d="M 0,0 C -30,-28 -56,-50 -80,-64" fill="none" stroke="#ffffff" strokeOpacity={0.4} strokeWidth={4} />
      </g>
      <g transform={`translate(17 -20) rotate(${wingRot}) scale(${-wingScaleX} ${wingScaleY})`}>
        <path
          d="M 0,0 C -18,-44 -62,-88 -88,-68 C -100,-56 -58,-12 0,0 Z"
          fill="url(#wingGrad)"
          stroke="#ffffff"
          strokeOpacity={0.4}
          strokeWidth={4}
        />
        <path d="M 0,0 C -30,-28 -56,-50 -80,-64" fill="none" stroke="#ffffff" strokeOpacity={0.4} strokeWidth={4} />
      </g>

      {/* antennae */}
      <g transform={`rotate(${antennaWiggle} 0 -66)`}>
        <path d="M -10,-68 Q -22,-90 -34,-96" fill="none" stroke={fairy.fireflyLine} strokeWidth={5} strokeLinecap="round" />
        <circle cx={-36} cy={-97} r={6} fill={fairy.glowCore} opacity={0.6 + 0.4 * Math.min(1, glowLevel)} />
        <path d="M 10,-68 Q 22,-90 34,-96" fill="none" stroke={fairy.fireflyLine} strokeWidth={5} strokeLinecap="round" />
        <circle cx={36} cy={-97} r={6} fill={fairy.glowCore} opacity={0.6 + 0.4 * Math.min(1, glowLevel)} />
      </g>

      {/* abdomen + glowing belly */}
      <g transform={`scale(1 ${breathe})`}>
        <ellipse cx={0} cy={2} rx={40} ry={46} fill={fairy.fireflyBody} />
        <ellipse cx={0} cy={12} rx={29} ry={31} fill={fairy.fireflyBelly} opacity={0.95} />
        <path d="M -24,26 Q 0,36 24,26" fill="none" stroke="#e8b23a" strokeWidth={4} opacity={0.5} strokeLinecap="round" />
        <path d="M -16,40 Q 0,47 16,40" fill="none" stroke="#e8b23a" strokeWidth={4} opacity={0.45} strokeLinecap="round" />
        {/* tail tip spark */}
        <circle cx={0} cy={48} r={12} fill={fairy.glowCore} opacity={0.5 + 0.4 * Math.min(1, glowLevel)} />
      </g>

      {/* head */}
      <circle cx={0} cy={-46} r={30} fill={fairy.fireflyBody} />
      {/* cheeks */}
      <circle cx={-20} cy={-34} r={7.5} fill={fairy.fireflyCheek} opacity={0.8} />
      <circle cx={20} cy={-34} r={7.5} fill={fairy.fireflyCheek} opacity={0.8} />

      {/* eyes */}
      {sleeping ? (
        <>
          <path d="M -21,-48 Q -12,-40 -3,-48" fill="none" stroke={fairy.fireflyLine} strokeWidth={4.5} strokeLinecap="round" />
          <path d="M 3,-48 Q 12,-40 21,-48" fill="none" stroke={fairy.fireflyLine} strokeWidth={4.5} strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx={-12} cy={-48} rx={9} ry={9 * blink} fill="#fffdf2" stroke={fairy.fireflyLine} strokeWidth={2.5} />
          <ellipse cx={12} cy={-48} rx={9} ry={9 * blink} fill="#fffdf2" stroke={fairy.fireflyLine} strokeWidth={2.5} />
          <circle cx={-12 + pupilX} cy={-47} r={4.6 * Math.min(1, blink)} fill="#132a3a" />
          <circle cx={12 + pupilX} cy={-47} r={4.6 * Math.min(1, blink)} fill="#132a3a" />
          <circle cx={-13.5 + pupilX} cy={-48.8} r={1.6 * Math.min(1, blink)} fill="#ffffff" />
          <circle cx={10.5 + pupilX} cy={-48.8} r={1.6 * Math.min(1, blink)} fill="#ffffff" />
        </>
      )}

      {/* eyebrows */}
      {showBrows ? (
        <>
          <path d={browLeft} fill="none" stroke={fairy.fireflyLine} strokeWidth={4} strokeLinecap="round" />
          <path d={browRight} fill="none" stroke={fairy.fireflyLine} strokeWidth={4} strokeLinecap="round" />
        </>
      ) : null}

      {/* mouth */}
      {mood === 'worried' ? (
        <path d="M -9,-28 q 4.5,-5 9,0 q 4.5,5 9,0" fill="none" stroke={fairy.fireflyLine} strokeWidth={4} strokeLinecap="round" />
      ) : mood === 'amazed' ? (
        <ellipse cx={0} cy={-26} rx={5} ry={7} fill={fairy.fireflyLine} />
      ) : mood === 'sleepy' ? (
        <path d="M -7,-29 Q 0,-24 7,-29" fill="none" stroke={fairy.fireflyLine} strokeWidth={4} strokeLinecap="round" />
      ) : (
        <path d="M -11,-30 Q 0,-19 11,-30" fill="none" stroke={fairy.fireflyLine} strokeWidth={4.5} strokeLinecap="round" />
      )}
    </g>
  );
};
