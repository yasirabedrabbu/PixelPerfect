import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, W} from '../theme';
import {CL, DuckCrop, Sfx, Txt, pop, prog, useCue} from '../fx';

const KPI = [128, 4.2, 38];
const STEPS = [
  {k: 'users', t: 'USERS FIRST', c: C.orange},
  {k: 'problem', t: 'PROBLEM FIRST', c: '#ff8a4c'},
  {k: 'pixels', t: 'THEN PIXELS', c: '#ffb36b'},
  {k: 'code', t: 'THEN CODE', c: '#ffffff'},
];

// Part 6: bridge to founders and owners
export const S6: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const founder = useCue('founder');
  const cues = STEPS.map((s) => useCue(s.k));

  const duckOut = 1 - prog(frame, 18, 18);
  const dash = prog(frame, 14, 24);
  const bars = [0.45, 0.7, 0.55, 0.9, 0.75, 1];

  return (
    <AbsoluteFill>
      <Sfx at={0} name="whoosh" volume={0.45} />
      <Sfx at={14} name="pop" volume={0.4} />
      <Sfx at={founder} name="pop" volume={0.4} />
      {cues.map((c, i) => (
        <Sfx key={i} at={c} name="pop" volume={0.5} />
      ))}

      {/* duck dissolves into dashboard */}
      <div style={{position: 'absolute', top: 120, left: 60, opacity: duckOut, filter: `blur(${(1 - duckOut) * 20}px)`}}>
        <DuckCrop w={960} h={560} fx={0.52} fy={0.4} zoom={2.0} style={{borderRadius: 40, filter: 'brightness(0.75)'}} />
      </div>

      <div
        style={{
          position: 'absolute',
          top: 120,
          left: 60,
          width: 960,
          height: 560,
          borderRadius: 40,
          background: '#0e0e10',
          border: `2px solid ${C.line}`,
          overflow: 'hidden',
          opacity: dash,
          transform: `scale(${0.92 + dash * 0.08})`,
          boxShadow: '0 0 80px rgba(220,83,44,0.35)',
        }}
      >
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 150, borderRight: `1px solid ${C.line}`, padding: 22}}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{height: 34, borderRadius: 10, background: i === 0 ? C.orange : 'rgba(255,255,255,0.10)', marginBottom: 18, opacity: prog(frame, 20 + i * 4, 8)}} />
          ))}
        </div>
        <div style={{position: 'absolute', left: 180, right: 30, top: 28, display: 'flex', gap: 20}}>
          {['Revenue', 'Users', 'Growth'].map((l, i) => (
            <div key={l} style={{flex: 1, height: 130, borderRadius: 22, background: C.card, border: `1px solid ${C.line}`, padding: 18, opacity: prog(frame, 24 + i * 5, 10)}}>
              <Txt size={24} weight={600} color={C.dim} align="left">{l}</Txt>
              <Txt size={48} weight={900} align="left">{(KPI[i] * interpolate(frame, [26 + i * 5, 70], [0, 1], CL)).toFixed(i === 1 ? 1 : 0)}{['k', 'k', '%'][i]}</Txt>
            </div>
          ))}
        </div>
        <div style={{position: 'absolute', left: 180, right: 30, top: 190, bottom: 28, borderRadius: 22, background: C.card, border: `1px solid ${C.line}`, display: 'flex', alignItems: 'flex-end', gap: 22, padding: 28}}>
          {bars.map((b, i) => (
            <div key={i} style={{flex: 1, height: `${b * prog(frame, 34 + i * 5, 20) * 100}%`, borderRadius: 12, background: i === bars.length - 1 ? C.orange : 'rgba(255,255,255,0.28)'}} />
          ))}
        </div>
      </div>

      {/* founders line */}
      <div style={{position: 'absolute', top: 740, left: 0, right: 0}}>
        <div style={{opacity: prog(frame, 6, 10), transform: `translateY(${(1 - prog(frame, 6, 10)) * 30}px)`}}>
          <Txt size={104} weight={900}>THIS IS YOUR</Txt>
          <Txt size={104} weight={900} color={C.orange} style={{textShadow: '0 0 50px rgba(220,83,44,0.8)'}}>PRODUCT TOO.</Txt>
        </div>
      </div>
      <div style={{position: 'absolute', top: 1010, left: 0, right: 0, opacity: prog(frame, founder - 4, 10)}}>
        <Txt size={40} weight={700} color={C.dim} style={{letterSpacing: 6}}>FOR FOUNDERS & BUSINESS OWNERS</Txt>
      </div>

      {/* 4-step stack */}
      <div style={{position: 'absolute', top: 1090, left: 80, right: 80, display: 'flex', flexDirection: 'column', gap: 14}}>
        {STEPS.map((s, i) => {
          const p = pop(frame, fps, cues[i] - 2, 12);
          return (
            <div key={s.k} style={{height: 64, borderRadius: 18, background: frame >= cues[i] - 2 ? 'rgba(255,255,255,0.08)' : 'transparent', border: `2px solid ${frame >= cues[i] - 2 ? s.c : 'transparent'}`, display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', transform: `translateX(${(1 - p) * 140}px)`, opacity: p}}>
              <Txt size={34} weight={900} color={s.c}>0{i + 1}</Txt>
              <Txt size={42} weight={900} align="left">{s.t}</Txt>
            </div>
          );
        })}
      </div>
      <div style={{display: 'none'}}>{W}</div>
    </AbsoluteFill>
  );
};
