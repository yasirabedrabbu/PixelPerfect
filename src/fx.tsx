import React, {createContext, useContext} from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {Audio} from '@remotion/media';
import type {Caption} from '@remotion/captions';
import {loadFont} from '@remotion/google-fonts/Poppins';
import {C, H, W} from './theme';

export const {fontFamily: FONT} = loadFont('normal', {
  weights: ['500', '600', '700', '800', '900'],
  subsets: ['latin'],
});

/* ---------- timeline context ---------- */
export type Timeline = {
  cues: Record<string, number>;
  captions: Caption[];
  total: number;
  hasAudio: boolean;
};
export const TimelineCtx = createContext<Timeline>({cues: {}, captions: [], total: 0, hasAudio: false});
export const SceneStartCtx = createContext(0);

/** Cue frame relative to the current scene. */
export const useCue = (key: string) => {
  const {cues} = useContext(TimelineCtx);
  const start = useContext(SceneStartCtx);
  return (cues[key] ?? start) - start;
};

/* ---------- animation helpers ---------- */
/** Frame relative to the current Sequence (scene-local). */
export const useFrame = () => useCurrentFrame();
export const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const prog = (frame: number, start: number, dur: number) =>
  interpolate(frame, [start, start + dur], [0, 1], {...CL, easing: EASE});

export const pop = (frame: number, fps: number, start: number, damping = 11) =>
  spring({frame: frame - start, fps, config: {damping, stiffness: 190, mass: 0.6}});

export const pulse = (f: number, period = 40) => {
  const t = ((f % period) + period) % period;
  return Math.exp(-t / 3) + 0.6 * (t >= 8 ? Math.exp(-Math.abs(t - 12) / 3) : 0);
};

export const shake = (frame: number, start: number, dur: number, amp: number) => {
  const k = interpolate(frame, [start, start + dur], [1, 0], CL);
  if (frame < start) return {x: 0, y: 0};
  return {
    x: (random(`sx${frame}`) - 0.5) * 2 * amp * k,
    y: (random(`sy${frame}`) - 0.5) * 2 * amp * k,
  };
};

/* ---------- background ---------- */
export const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 80) * 90;
  const gridShift = (frame * 0.6) % 90;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(900px 900px at ${50 + drift / 40}% ${30 + Math.cos(frame / 110) * 4}%, rgba(224,22,15,0.55), rgba(110,7,4,0.25) 45%, rgba(0,0,0,0) 72%)`,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: 0.22,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.10) 1px, transparent 1px)',
          backgroundSize: '90px 90px',
          backgroundPosition: `${gridShift}px ${gridShift}px`,
          maskImage: 'radial-gradient(ellipse at 50% 40%, black 10%, transparent 70%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 40%, black 10%, transparent 70%)',
        }}
      />
      {new Array(26).fill(0).map((_, i) => {
        const x = random(`px${i}`) * W;
        const base = random(`py${i}`) * H;
        const sp = 0.4 + random(`ps${i}`) * 1.2;
        const size = 3 + random(`pz${i}`) * 7;
        const y = (((base - frame * sp) % H) + H) % H;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x + Math.sin(frame / 40 + i) * 14,
              top: y,
              width: size,
              height: size,
              borderRadius: '50%',
              background: i % 3 === 0 ? C.orange : '#ff5a4d',
              opacity: 0.25 + random(`po${i}`) * 0.4,
              boxShadow: '0 0 14px rgba(255,70,50,0.8)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Vignette + film grain on top of everything. */
export const Finish: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)'}}
      />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: 0.16}}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 9} />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- text ---------- */
export const Txt: React.FC<{
  children: React.ReactNode;
  size: number;
  weight?: number;
  color?: string;
  align?: 'left' | 'center' | 'right';
  style?: React.CSSProperties;
}> = ({children, size, weight = 800, color = C.white, align = 'center', style}) => (
  <div
    style={{
      fontFamily: FONT,
      fontSize: size,
      fontWeight: weight,
      color,
      textAlign: align,
      lineHeight: 1.04,
      letterSpacing: size > 80 ? -2 : 0,
      ...style,
    }}
  >
    {children}
  </div>
);

/** RGB-split glitch text. `amount` 0..1 */
export const GlitchText: React.FC<{text: string; size: number; amount: number; color?: string}> = ({
  text,
  size,
  amount,
  color = C.white,
}) => {
  const frame = useCurrentFrame();
  const jx = (random(`gx${frame}`) - 0.5) * 30 * amount;
  const jy = (random(`gy${frame}`) - 0.5) * 8 * amount;
  const base: React.CSSProperties = {position: 'absolute', inset: 0};
  return (
    <div style={{position: 'relative'}}>
      <div style={{...base, transform: `translate(${-jx}px, ${jy}px)`, mixBlendMode: 'screen', opacity: amount ? 0.9 : 0}}>
        <Txt size={size} color="#ff2a2a">{text}</Txt>
      </div>
      <div style={{...base, transform: `translate(${jx}px, ${-jy}px)`, mixBlendMode: 'screen', opacity: amount ? 0.9 : 0}}>
        <Txt size={size} color="#25e6ff">{text}</Txt>
      </div>
      <div style={{transform: `translateX(${jx * 0.3}px)`}}>
        <Txt size={size} color={color}>{text}</Txt>
      </div>
    </div>
  );
};

/** Word that slams in (scale from big), used for headline stacks. */
export const Slam: React.FC<{
  at: number;
  size: number;
  children: React.ReactNode;
  color?: string;
  glow?: string;
}> = ({at, size, children, color = C.white, glow}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = pop(frame, fps, at, 13);
  const o = interpolate(frame, [at, at + 3], [0, 1], CL);
  return (
    <div
      style={{
        opacity: o,
        transform: `scale(${1.7 - 0.7 * s})`,
        textShadow: glow ? `0 0 40px ${glow}, 0 0 90px ${glow}` : undefined,
      }}
    >
      <Txt size={size} weight={900} color={color}>
        {children}
      </Txt>
    </div>
  );
};

/* ---------- sound ---------- */
/** Plays public/sfx/<name>.wav at frame `at` (relative to the parent Sequence). */
export const Sfx: React.FC<{at: number; name: string; volume?: number}> = ({at, name, volume = 0.5}) => {
  if (at < 0) return null;
  return (
    <Sequence from={at} durationInFrames={90} layout="none">
      <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
    </Sequence>
  );
};

/* ---------- duck poster crop ---------- */
export const DuckCrop: React.FC<{
  w: number;
  h: number;
  fx: number;
  fy: number;
  zoom: number;
  dx?: number;
  dy?: number;
  style?: React.CSSProperties;
}> = ({w, h, fx, fy, zoom, dx = 0, dy = 0, style}) => {
  const iw = w * zoom;
  const ih = iw * 1.25; // poster is 1024 x 1280
  return (
    <div style={{width: w, height: h, overflow: 'hidden', position: 'relative', ...style}}>
      <Img
        src={staticFile('duck.png')}
        style={{
          position: 'absolute',
          width: iw,
          height: ih,
          maxWidth: 'none',
          left: w / 2 - fx * iw + dx,
          top: h / 2 - fy * ih + dy,
        }}
      />
    </div>
  );
};
