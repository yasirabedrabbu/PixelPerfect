import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../theme';
import {CL, Sfx, Txt, pop, prog, useCue} from '../fx';

const BOXES = [
  {x: 90, y: 560, w: 360, h: 220, r: -4, c: '#1d1d20'},
  {x: 510, y: 600, w: 460, h: 150, r: 3, c: C.orange},
  {x: 130, y: 840, w: 300, h: 300, r: 6, c: '#26262a'},
  {x: 480, y: 800, w: 240, h: 130, r: -7, c: '#3a0e0b'},
  {x: 640, y: 960, w: 340, h: 200, r: 2, c: '#1d1d20'},
  {x: 250, y: 1190, w: 520, h: 110, r: -2, c: '#26262a'},
  {x: 800, y: 1220, w: 180, h: 140, r: 9, c: C.deepRed},
];

const LABELS = [
  {x: 300, y: 520, t: 'gap: 11px'},
  {x: 700, y: 560, t: 'x: 13.7'},
  {x: 470, y: 760, t: 'off by 3px'},
  {x: 820, y: 920, t: 'font? 5 sizes'},
  {x: 120, y: 1160, t: 'not aligned'},
];

// Part 3: everyone starts messy
export const S3: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const admire = useCue('admire');

  const flick = (i: number) => (random(`fl${i}-${Math.floor(frame / 4)}`) > 0.35 ? 1 : 0.15);
  // cursor path
  const t = frame / 26;
  const cx = 540 + Math.sin(t) * 360;
  const cy = 900 + Math.sin(t * 1.7) * 250;
  const tidy = prog(frame, admire + 14, 24);

  return (
    <AbsoluteFill>
      <Sfx at={0} name="whoosh" volume={0.4} />
      {BOXES.map((_, i) => (
        <Sfx key={i} at={8 + i * 6} name="pop" volume={0.22} />
      ))}

      <div style={{position: 'absolute', top: 150, left: 0, right: 0}}>
        <div style={{opacity: prog(frame, 2, 10), transform: `translateY(${(1 - prog(frame, 2, 10)) * 40}px)`}}>
          <Txt size={112} weight={900}>EVERYONE</Txt>
          <Txt size={112} weight={900}>STARTS <span style={{color: C.orange}}>MESSY.</span></Txt>
        </div>
      </div>

      {/* canvas */}
      <div
        style={{
          position: 'absolute',
          left: 50,
          right: 50,
          top: 470,
          height: 940,
          borderRadius: 36,
          border: `2px solid ${C.line}`,
          backgroundColor: 'rgba(10,10,12,0.82)',
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.14) 2px, transparent 2px)',
          backgroundSize: '36px 36px',
          overflow: 'hidden',
          opacity: prog(frame, 4, 10),
        }}
      />

      {BOXES.map((b, i) => {
        const s = pop(frame, fps, 8 + i * 6, 12);
        const rot = b.r * (1 - tidy);
        const nx = interpolate(tidy, [0, 1], [b.x, 90 + (i % 2) * 450]);
        const ny = interpolate(tidy, [0, 1], [b.y, 540 + Math.floor(i / 2) * 210]);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: nx,
              top: ny,
              width: b.w,
              height: b.h,
              background: b.c,
              borderRadius: 22,
              border: '2px solid rgba(255,255,255,0.3)',
              transform: `rotate(${rot}deg) scale(${s})`,
              boxShadow: '0 18px 40px rgba(0,0,0,0.5)',
            }}
          >
            <div style={{margin: 18, height: 14, width: '55%', background: 'rgba(255,255,255,0.35)', borderRadius: 7}} />
            <div style={{margin: 18, height: 14, width: '35%', background: 'rgba(255,255,255,0.2)', borderRadius: 7}} />
          </div>
        );
      })}

      {/* red guides */}
      {[0, 1, 2].map((i) => (
        <div key={`gv${i}`} style={{position: 'absolute', top: 480, height: 920, left: 220 + i * 280 + Math.sin(frame / 9 + i) * 8, borderLeft: '3px dashed rgba(255,42,42,0.9)', opacity: flick(i) * (1 - tidy)}} />
      ))}
      {[0, 1].map((i) => (
        <div key={`gh${i}`} style={{position: 'absolute', left: 60, right: 60, top: 780 + i * 300 + Math.cos(frame / 8 + i) * 8, borderTop: '3px dashed rgba(37,230,255,0.9)', opacity: flick(i + 5) * (1 - tidy)}} />
      ))}

      {LABELS.map((l, i) => (
        <div key={i} style={{position: 'absolute', left: l.x, top: l.y, background: C.red, borderRadius: 12, padding: '6px 14px', opacity: flick(i + 9) * (1 - tidy), transform: `rotate(${(i % 2 ? 1 : -1) * 3}deg)`}}>
          <Txt size={28} weight={800}>{l.t}</Txt>
        </div>
      ))}

      {/* cursor */}
      <svg width="64" height="64" viewBox="0 0 24 24" style={{position: 'absolute', left: cx, top: cy, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.7))', opacity: 1 - tidy}}>
        <path d="M3 2l7 19 3-8 8-3z" fill="#fff" stroke="#000" strokeWidth="1.2" />
      </svg>

      {/* admire line */}
      <div style={{position: 'absolute', top: 1440, left: 0, right: 0, opacity: prog(frame, admire - 6, 12) * (1 - prog(frame, admire + 60, 10)), transform: `translateY(${(1 - prog(frame, admire - 6, 12)) * 30}px)`}} />
      <div style={{position: 'absolute', top: 120, left: 0, right: 0, opacity: prog(frame, admire + 18, 12)}}>
        <Txt size={42} weight={700} color={C.orange} style={{letterSpacing: 6}}>★ EVEN THE BEST STARTED HERE</Txt>
      </div>
    </AbsoluteFill>
  );
};
