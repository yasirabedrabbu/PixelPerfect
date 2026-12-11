import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, H, W} from '../theme';
import {CL, DuckCrop, Sfx, Txt, pop, prog, pulse, useCue} from '../fx';

const POINTS = [
  {k: 'p1', t: 'Understand the problem', icon: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4.2-4.2'},
  {k: 'p2', t: 'Think like the user', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9c0-4 3.6-6 8-6s8 2 8 6'},
  {k: 'p3', t: 'Logical user flow', icon: 'M4 6h6v4H4zM14 14h6v4h-6zM10 8h4a2 2 0 0 1 2 2v4'},
  {k: 'p4', t: 'Clear visual hierarchy', icon: 'M4 6h16M4 12h11M4 18h6'},
  {k: 'p5', t: 'Consistent spacing & type', icon: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'},
  {k: 'p6', t: 'Explain design decisions', icon: 'M4 5h16v11H9l-5 4z'},
  {k: 'p7', t: 'Accept feedback & improve', icon: 'M4 14l5-5 4 4 7-8M15 5h5v5'},
];

const Row: React.FC<{i: number; at: number; current: boolean; seven: number}> = ({i, at, current, seven}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = POINTS[i];
  const s = pop(frame, fps, at, 12);
  const draw = prog(frame, at + 4, 18);
  const tick = prog(frame, at + 22, 8);
  const count = Math.round(interpolate(frame, [at, at + 12], [0, i + 1], CL));
  const hide = i < 6 ? seven : 0;
  const y = 330 + i * 170;
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        top: y,
        height: 144,
        borderRadius: 34,
        background: current ? 'rgba(220,83,44,0.22)' : C.card,
        border: `3px solid ${current ? C.orange : C.line}`,
        boxShadow: current ? '0 0 60px rgba(220,83,44,0.55)' : 'none',
        opacity: s * (current ? 1 : 0.55) * (1 - hide * 0.85),
        transform: `translateX(${(1 - s) * 260}px) scale(${current ? 1.03 : 1}) ${hide ? `scale(${1 - hide * 0.06})` : ''}`,
        display: 'flex',
        alignItems: 'center',
        padding: '0 36px',
        gap: 30,
      }}
    >
      <Txt size={64} weight={900} color={current ? C.orange : C.dim} style={{width: 100}}>{String(count).padStart(2, '0')}</Txt>
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke={current ? C.white : C.dim} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={p.icon} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      </svg>
      <Txt size={46} weight={800} align="left" style={{flex: 1}}>{p.t}</Txt>
      <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke={C.green} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5l4.5 4.5L19 7" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tick} />
      </svg>
    </div>
  );
};

// Part 4: 7 things that matter more than pixels
export const S4: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const seven = useCue('seven');
  const cues = POINTS.map((p) => useCue(p.k));
  const big7 = useCue('big7');

  const portal = interpolate(frame, [0, 22], [0, 1], {...CL});
  const current = cues.reduce((acc, c, i) => (frame >= c - 2 ? i : acc), -1);
  const bigOn = prog(frame, big7 - 6, 14);
  const listFade = 1 - bigOn;

  return (
    <AbsoluteFill style={{clipPath: `circle(${portal * 1500}px at 50% 45%)`}}>
      <Sfx at={0} name="whoosh" volume={0.5} />
      {cues.map((c, i) => (
        <Sfx key={i} at={c} name="pop" volume={0.45} />
      ))}
      <Sfx at={big7} name="hit" volume={0.8} />

      {/* progress dots */}
      <div style={{position: 'absolute', top: 120, left: 0, right: 0, opacity: prog(frame, 12, 10)}}>
        <Txt size={38} weight={800} color={C.orange} style={{letterSpacing: 8}}>7 THINGS THAT MATTER</Txt>
        <Txt size={72} weight={900}>MORE THAN PIXELS</Txt>
        <div style={{display: 'flex', justifyContent: 'center', gap: 18, marginTop: 26}}>
          {POINTS.map((_, i) => (
            <div key={i} style={{width: i === current ? 70 : 24, height: 14, borderRadius: 7, background: i <= current ? C.orange : C.line}} />
          ))}
        </div>
      </div>

      <AbsoluteFill style={{opacity: listFade}}>
        {POINTS.map((_, i) => (
          <Row key={i} i={i} at={cues[i] - 2} current={i === current} seven={bigOn} />
        ))}
      </AbsoluteFill>

      {/* number seven spotlight (magazine cover) */}
      <AbsoluteFill style={{opacity: bigOn, alignItems: 'center'}}>
        <div style={{position: 'absolute', top: 330, width: 860, height: 1050, borderRadius: 40, overflow: 'hidden', border: `6px solid ${C.white}`, boxShadow: '0 0 90px rgba(224,22,15,0.8)', transform: `scale(${0.9 + pop(frame, fps, big7 - 4, 12) * 0.1}) rotate(${(1 - bigOn) * 4}deg)`}}>
          <DuckCrop w={860} h={1050} fx={0.52} fy={0.4} zoom={2.1 + Math.sin(frame / 10) * 0.02} dy={Math.sin(frame / 14) * 10} style={{filter: 'brightness(0.7)'}} />
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.65), rgba(0,0,0,0) 35%, rgba(0,0,0,0.85))'}} />
          <div style={{position: 'absolute', top: 36, left: 0, right: 0}}>
            <Txt size={58} weight={900} style={{letterSpacing: 16}}>THE BIG ONE</Txt>
          </div>
          <div style={{position: 'absolute', bottom: 40, left: 0, right: 0, transform: `scale(${1 + pulse(frame, 36) * 0.03})`}}>
            <Txt size={330} weight={900} color={C.orange} style={{textShadow: '0 0 70px rgba(220,83,44,0.9)', lineHeight: 0.9}}>07</Txt>
            <Txt size={52} weight={800}>ACCEPT FEEDBACK</Txt>
            <Txt size={52} weight={800} color={C.dim}>LEARN. IMPROVE.</Txt>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
