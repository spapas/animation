/** Shared SVG gradient definitions used by every fairy-tale scene. */
export const FairyDefs = () => {
  return (
    <defs>
      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#06101f" />
        <stop offset="38%" stopColor="#0b2038" />
        <stop offset="72%" stopColor="#12344f" />
        <stop offset="100%" stopColor="#1c4a63" />
      </linearGradient>
      <radialGradient id="moonGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stopColor="#ffe9a0" stopOpacity="0.6" />
        <stop offset="42%" stopColor="#ffe9a0" stopOpacity="0.2" />
        <stop offset="100%" stopColor="#ffe9a0" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="glowHalo" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stopColor="#fff6c2" stopOpacity="1" />
        <stop offset="26%" stopColor="#ffd75e" stopOpacity="0.7" />
        <stop offset="50%" stopColor="#ffb02e" stopOpacity="0.3" />
        <stop offset="76%" stopColor="#ffb02e" stopOpacity="0.1" />
        <stop offset="100%" stopColor="#ffb02e" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="lightPool" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stopColor="#ffe38a" stopOpacity="0.62" />
        <stop offset="55%" stopColor="#ffd75e" stopOpacity="0.25" />
        <stop offset="100%" stopColor="#ffd75e" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="coneGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fff0a8" stopOpacity="0.62" />
        <stop offset="55%" stopColor="#ffd75e" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#ffd75e" stopOpacity="0.04" />
      </linearGradient>
      <linearGradient id="leafGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#68d29f" />
        <stop offset="48%" stopColor="#2fa374" />
        <stop offset="100%" stopColor="#1a6b55" />
      </linearGradient>
      <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#123c4b" />
        <stop offset="35%" stopColor="#0a2334" />
        <stop offset="100%" stopColor="#071826" />
      </linearGradient>
      <linearGradient id="wingGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
        <stop offset="60%" stopColor="#d6f0ff" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#a8d8f0" stopOpacity="0.62" />
      </linearGradient>
    </defs>
  );
};
