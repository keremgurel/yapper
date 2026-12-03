/**
 * A damped spring from 0 to 1, solved in closed form so it needs no render
 * engine. Same parameters as Remotion's `spring` (mass, damping, stiffness),
 * so a recipe tuned there keeps its feel here.
 */
export interface SpringConfig {
  damping: number;
  stiffness: number;
  mass?: number;
}

/** Where the spring is `seconds` after it was let go. 0 before, 1 at rest. */
export function springAt(seconds: number, config: SpringConfig): number {
  if (seconds <= 0) return 0;
  const mass = config.mass ?? 1;
  const omega = Math.sqrt(config.stiffness / mass);
  const zeta = config.damping / (2 * Math.sqrt(config.stiffness * mass));
  const t = seconds;

  if (zeta < 1) {
    const omegaD = omega * Math.sqrt(1 - zeta * zeta);
    return (
      1 -
      Math.exp(-zeta * omega * t) *
        (Math.cos(omegaD * t) +
          ((zeta * omega) / omegaD) * Math.sin(omegaD * t))
    );
  }
  if (zeta === 1) return 1 - Math.exp(-omega * t) * (1 + omega * t);

  const root = omega * Math.sqrt(zeta * zeta - 1);
  const fast = -zeta * omega - root;
  const slow = -zeta * omega + root;
  return (
    1 - (fast * Math.exp(slow * t) - slow * Math.exp(fast * t)) / (fast - slow)
  );
}
