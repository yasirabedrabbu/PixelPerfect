import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../theme';
import {CL, Sfx, Txt, pop, prog, useCue} from '../fx';

const SERVICES = [
  {k: 'ui', t: 'UI/UX & Product Design', d: 'M4 20l4-1 11-11-3-3L5 16zM14 6l3 3'},
  {k: 'saas', t: 'SaaS & Dashboards', d: 'M4 5h16v14H4zM4 10h16M9 10v9'},
  {k: 'apps', t: 'Web & Mobile Apps', d: 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2'},
  {k: 'fullstack', t: 'Full-Stack Dev', d: 'M9 8l-5 4 5 4M15 8l5 4-5 4M13 5l-2 14'},
  {k: 'brandid', t: 'Brand Identity', d: 'M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.6l1.1-6L3.4 9.4l6-.8z'},
  {k: 'webflow', t: 'Webflow & Framer', d: 'M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'},
  {k: 'api', t: 'API Integrations', d: 'M8 8V4M16 8V4M6 8h12v4a6 6 0 0 1-12 0zM12 18v3'},
];

// Part 7: services
export const S7: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cues = SERVICES.map((s) => useCue(s.k));
  const launch = useCue('launch');

  const panel = prog(frame, 4, 14);
  const toCurve = prog(frame, launch - 8, 14);
  const move = Math.sin(frame / 18);
  const codeLines = [
    'const product = await design();',
    'const app = build(product);',
    'ship(app); // together',
    'scale(app, users);',
  ];
  const typed = Math.floor(interpolate(frame, [10, 120], [0, 112], CL));
  let acc = 0;

  return (
    <AbsoluteFill>
      <Sfx at={0} name="whoosh" volume={0.45} />
      {cues.map((c, i) => (
        <Sfx key={i} at={c} name="pop" volume={0.45} />
      ))}
      <Sfx at={launch - 4} name="whoosh" volume={0.4} />

      <div style={{position: 'absolute', top: 100, left: 0, right: 0, opacity: prog(frame, 0, 10)}}>
        <Txt size={36} weight={800} color={C.orange} style={{letterSpacing: 8}}>ONE TEAM. ONE ROOF.</Txt>
        <Txt size={78} weight={900}>DESIGN + CODE</Txt>
      </div>

      {/* design <-> code panel */}
      <div style={{position: 'absolute', top: 290, left: 60, right: 60, height: 420, opacity: panel * (1 - toCurve), transform: `scale(${0.94 + panel * 0.06})`, display: 'flex', gap: 24}}>
        <div style={{flex: 1, borderRadius: 30, background: '#101012', border: `2px solid ${C.line}`, position: 'relative', overflow: 'hidden'}}>
          <Txt size={22} weight={700} color={C.dim} style={{position: 'absolute', top: 14, left: 20}}>FIGMA</Txt>
          <div style={{position: 'absolute', left: 40, top: 70, width: 150, height: 150, borderRadius: 24, background: C.orange, transform: `translate(${move * 12}px, ${Math.cos(frame / 14) * 10}px)`}} />
          <div style={{position: 'absolute', left: 150, top: 160, width: 170, height: 90, borderRadius: 18, border: '3px solid #fff', transform: `translate(${-move * 10}px, 0)`}} />
          <div style={{position: 'absolute', left: 40, top: 280, width: 280, height: 18, borderRadius: 9, background: 'rgba(255,255,255,0.5)'}} />
          <div style={{position: 'absolute', left: 40, top: 320, width: 190, height: 18, borderRadius: 9, background: 'rgba(255,255,255,0.25)'}} />
        </div>
        <div style={{alignSelf: 'center'}}>
          <svg width="70" height="70" viewBox="0 0 24 24" fill="none" stroke={C.orange} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{transform: `translateX(${Math.sin(frame / 6) * 6}px)`}}>
            <path d="M4 12h16M14 6l6 6-6 6" />
          </svg>
        </div>
        <div style={{flex: 1, borderRadius: 30, background: '#0a0a0c', border: `2px solid ${C.line}`, padding: '50px 24px 20px', position: 'relative', overflow: 'hidden'}}>
          <Txt size={22} weight={700} color={C.dim} style={{position: 'absolute', top: 14, left: 20}}>CODE</Txt>
          {codeLines.map((l, i) => {
            const take = Math.max(0, Math.min(l.length, typed - acc));
            acc += l.length;
            return (
              <div key={i} style={{fontFamily: 'monospace', fontSize: 25, color: i % 2 ? '#7dd3fc' : '#fda4af', marginBottom: 20, whiteSpace: 'pre', minHeight: 30}}>
                {l.slice(0, take)}
              </div>
            );
          })}
        </div>
      </div>

      {/* growth curve */}
      <div style={{position: 'absolute', top: 290, left: 60, right: 60, height: 420, opacity: toCurve, borderRadius: 30, background: '#101012', border: `2px solid ${C.line}`, overflow: 'hidden'}}>
        <svg width="960" height="420" viewBox="0 0 960 420" fill="none">
          <path d="M40 360 C 260 350, 360 320, 520 230 S 800 70, 920 40" stroke={C.orange} strokeWidth="10" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(frame, launch - 2, 40)} />
          {[
            {x: 60, y: 350, t: 'IDEA'},
            {x: 480, y: 250, t: 'LAUNCH'},
            {x: 880, y: 60, t: 'SCALE'},
          ].map((m, i) => (
            <g key={m.t} opacity={prog(frame, launch + 4 + i * 14, 8)}>
              <circle cx={m.x} cy={m.y} r="16" fill={C.white} />
              <text x={m.x} y={m.y + 56} textAnchor="middle" fill="#fff" fontSize="34" fontWeight="800">{m.t}</text>
            </g>
          ))}
        </svg>
      </div>

      {/* service cards */}
      <div style={{position: 'absolute', top: 770, left: 60, right: 60, display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center'}}>
        {SERVICES.map((s, i) => {
          const p = pop(frame, fps, cues[i] - 2, 12);
          const on = frame >= cues[i] - 2;
          const draw = prog(frame, cues[i], 14);
          return (
            <div key={s.k} style={{width: 468, height: 150, borderRadius: 30, background: on ? 'rgba(220,83,44,0.16)' : C.card, border: `3px solid ${on ? C.orange : C.line}`, display: 'flex', alignItems: 'center', gap: 20, padding: '0 26px', opacity: 0.25 + p * 0.75, transform: `scale(${0.85 + p * 0.15})`, boxShadow: on && frame < cues[i] + 20 ? '0 0 50px rgba(220,83,44,0.6)' : 'none'}}>
              <svg width="70" height="70" viewBox="0 0 24 24" fill="none" stroke={on ? C.orange : C.dim} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d={s.d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
              </svg>
              <Txt size={37} weight={800} align="left" style={{flex: 1}}>{s.t}</Txt>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
