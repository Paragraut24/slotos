import { useEffect, useRef, useState } from 'react';
import {
  motion, type MotionValue, useAnimationFrame, useMotionValueEvent, useReducedMotion,
  useSpring, useTransform, useVelocity,
} from 'motion/react';

const IDLE_MS = 1800;
const CRUISE_MS = 12000;
const START_POSITION = 0.32;
const TURN_THRESHOLD = 0.025;
const WHEEL_CENTERS = [119, 225];

export function SkatingMascot() {
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);
  const stopped = paused || reducedMotion;
  const position = useSpring(START_POSITION, { stiffness: 68, damping: 17 });
  const left = useTransform(position, [0, 1], ['0%', '100%']);
  const velocity = useVelocity(position);
  const lean = useTransform(velocity, [-2, 0, 2], [-8, 0, 8]);
  const rotation = useTransform(position, [0, 1], [0, 1080]);
  const lastMove = useRef(0);
  const phase = useRef(Math.asin(START_POSITION * 2 - 1));

  useEffect(() => {
    if (stopped) {
      position.jump(reducedMotion ? START_POSITION : position.get());
      return;
    }

    const followPointer = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      lastMove.current = performance.now();
      const target = Math.max(0, Math.min(1, event.clientX / window.innerWidth));
      phase.current = Math.asin(target * 2 - 1);
      position.set(target);
    };

    window.addEventListener('pointermove', followPointer);
    return () => window.removeEventListener('pointermove', followPointer);
  }, [position, stopped, reducedMotion]);

  useAnimationFrame((_, delta) => {
    if (stopped || performance.now() - lastMove.current < IDLE_MS) return;
    phase.current += (2 * Math.PI * delta) / CRUISE_MS;
    position.set((1 + Math.sin(phase.current)) / 2);
  });

  useMotionValueEvent(velocity, 'change', (speed) => {
    if (Math.abs(speed) > TURN_THRESHOLD && (speed < 0) !== facingLeft) {
      setFacingLeft(speed < 0);
    }
  });

  return (
    <div className="skate-stage" data-paused={Boolean(stopped)}>
      <div className="skate-track">
        <motion.div className="skater" style={{ left }}>
          <SkaterArt facingLeft={facingLeft} lean={lean} rotation={rotation} />
        </motion.div>
      </div>
      {!reducedMotion && (
        <button
          type="button"
          className="skate-control"
          aria-label={paused ? 'Play animation' : 'Pause animation'}
          onClick={() => setPaused(!paused)}
        >
          <span className={paused ? 'play' : 'pause'} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

interface ArtProps {
  pose?: 'watch' | 'cheer' | 'calendar';
  facingLeft?: boolean;
  lean?: MotionValue<number>;
  rotation?: MotionValue<number>;
}

export function SkaterArt({ pose, facingLeft, lean, rotation }: ArtProps) {
  return (
    <svg viewBox="0 0 340 400" aria-hidden="true">
      <motion.g style={{ rotate: lean, transformOrigin: '50% 100%' }}>
        <g transform={facingLeft ? 'translate(340 0) scale(-1 1)' : undefined}>
          <g className="skater-hop">
            {/* The feet pivot at the hips and land back on the deck together. */}
            <g className="skater-back-leg">
              <path fill="var(--surface)" d="M117 326h34l-4 24c9 0 24 4 24 17h-61l1-16z" />
              <path fill="#252429" d="M110 361h61v3h-61zM143 350l-3 6h3l3-6zm8 1-3 6h3l3-6z" />
              <path fill="#57575e" d="M126 254h56l-28 86q-23 10-48-3z" />
            </g>
            <g className="skater-front-leg">
              <path fill="var(--surface)" d="M178 328h35l-1 20q33 3 33 19h-73l2-16z" />
              <path fill="#252429" d="M172 361h73v3h-73zM210 349l-3 6h3l3-6zm8 1-3 6h3l3-6z" />
              <path fill="#77777d" d="M168 262h57l-9 77q-21 9-49 0l7-45z" />
            </g>
            {/* Flared coat, shirt, lapels and pocket square. */}
            <path fill="#39383e" d="M142 158q-37 7-47 57L61 278q41-2 63-17l-5 27q59 8 126-3l-13-89q-6-34-38-38z" />
            <path fill="var(--surface)" d="M153 172l54 3 3 73z" />
            <path fill="var(--mint)" d="M179 182h24l-5 12 15 35-5 23-14-13-4-43z" />
            <path fill="#606067" d="M151 164l-30 32 26 3-8 13 73 43zM210 171l19 25-10 5 9 8-16 46z" />
            <path fill="var(--mint)" d="M168 238l8-8 5 5 7-4 3 7z" />
            <path stroke="#222127" strokeWidth="3" d="M162 239h31m-73 27 9-45" />
            <circle fill="#111116" cx="213" cy="267" r="4" />
            {(!pose || pose === 'calendar') && (
              <g>
                <path fill="#d28a60" d="M99 243q-7 12 2 24c7 9 29 6 32-6l-7-13z" />
                <path fill="var(--surface)" d="M92 236l35 9-2 12-35-9z" />
                <path fill="#4c4b52" d="M121 177q-26 9-37 65l45 9 14-44q8-32-22-30" />
              </g>
            )}
            {pose === 'calendar' && (
              <g transform="translate(44 212) rotate(-10)">
                <rect width="94" height="81" rx="9" fill="var(--mint)" stroke="#111" strokeWidth="4" />
                <path d="M0 23H94M20 -5V11M74 -5V11" stroke="#111" strokeWidth="6" strokeLinecap="round" />
                <path d="M27 48l14 14 26-27" stroke="#111" strokeWidth="7" fill="none" strokeLinecap="round" />
                <ellipse cx="92" cy="54" rx="10" ry="15" fill="#d28a60" />
              </g>
            )}
            {pose === 'watch' && (
              <g transform="rotate(-24 120 235)">
                <rect x="93" y="219" width="96" height="37" rx="18" fill="#d28a60" />
                <path d="M97 237h43" stroke="#4c4b52" strokeWidth="40" strokeLinecap="round" />
                <circle cx="150" cy="237" r="18" fill="var(--mint)" stroke="#111" strokeWidth="4" />
                <path d="M150 225v12h9" fill="none" stroke="#111" strokeWidth="3" />
              </g>
            )}
            {pose === 'cheer' && (
              <g strokeLinecap="round">
                <path d="M113 210L61 190 34 121" stroke="#4c4b52" strokeWidth="38" fill="none" />
                <circle cx="30" cy="105" r="19" fill="#d28a60" />
                <path d="M12 65l-7-18m29 14 5-24m231 80 28-13m-26 42 32 8" stroke="var(--mint)" strokeWidth="8" />
              </g>
            )}
            {/* A single broad profile with a round spectacle and an exaggerated quiff. */}
            <g className="skater-head">
              <path fill="#d28a60" d="M108 66q0-42 53-44l72 17 10 66 15 21q3 7-13 8l2 28q0 23-24 24l-63-2q-46-1-48-46z" />
              <path fill="#492a25" d="M91 142q-13-6-9-24-13-12-6-29-15-23 4-40-3-22 25-25 7-23 37-12 22-18 49-2 35 15 59-1 12 19-3 35-12 16-50 14l-42-5q-17 1-11 21l7 30-12 8-12 48q-31 2-36-18" />
              <path fill="#784237" d="M99 49q21-29 73-16 31 8 54-2-11 15-55 8-48-10-72 10" />
              <path fill="#492a25" d="M183 73q23-12 47-3l-1 11q-23-8-44 2z" />
              <g className="skater-eye">
                <path fill="#fff" d="M184 106q0-12 22-13 21-1 21 11t-22 12q-21 1-21-10" />
                <ellipse cx="213" cy="104" rx="10" ry="11" fill="#38201e" />
              </g>
              <g fill="none" stroke="#1f191a" strokeWidth="5">
                <circle cx="205" cy="105" r="32" />
                <path d="M173 103l-41 5m105-5 6-1" />
              </g>
              <path fill="#d28a60" d="M139 116c-10-30-46-16-35 14l20 40 27-3z" />
              <path d="M115 122q7-12 15 6m86 18q11 13 28 3" fill="none" stroke="#542622" strokeWidth="4" strokeLinecap="round" />
              <ellipse fill="#f19979" cx="173" cy="137" rx="13" ry="7" />
            </g>
          </g>
        </g>
      </motion.g>
      <g className="skater-board">
        <path d="M72 362q19 6 40 5h118q20 0 39-5-6 15-37 15H109q-31 0-37-15" fill="var(--surface)" />
        {WHEEL_CENTERS.map((cx) => (
          <g key={cx} transform={`translate(${cx} 385)`}>
            <circle r="10" fill="var(--mint)" />
            <motion.g style={{ rotate: rotation, transformOrigin: 'center' }}>
              <circle r="4" fill="#171519" />
              <circle cx="6" r="1.8" fill="#171519" />
              <circle cx="-6" r="1.8" fill="#171519" />
            </motion.g>
          </g>
        ))}
      </g>
    </svg>
  );
}
