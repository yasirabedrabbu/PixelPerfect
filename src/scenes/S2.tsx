import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, H, W} from '../theme';
import {CL, DuckCrop, GlitchText, Sfx, Slam, Txt, pop, prog, shake, useCue, FONT} from '../fx';

const Bubble: React.FC<{side: 'l' | 'r'; at: number; text: string; typingFor?: number; accent?: boolean; y: number}> = ({
  side,
  at,
  text,
  typingFor = 14,
  accent,
  y,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = pop(frame, fps, at, 13);
  const typing = frame >= at && frame < at + typingFor;
  const shown = frame >= at + typingFor;
  const sh = text === 'Be honest.' ? shake(frame, at + typingFor + 2, 14, 7) : {x: 0, y: 0};
  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: side === 'l' ? 70 : undefined,
        right: side === 'r' ? 70 : undefined,
        transform: `scale(${s}) translate(${sh.x}px, ${sh.y}px)`,
        transformOrigin: side === 'l' ? 'left bottom' : 'right bottom',
        background: accent ? C.orange : '#1d1d20',
        border: accent ? 'none' : `2px solid ${C.line}`,
        borderRadius: 40,
        borderBottomLeftRadius: side === 'l' ? 8 : 40,
        borderBottomRightRadius: side === 'r' ? 8 : 40,
        padding: '28px 44px',
        maxWidth: 760,
        boxShadow: accent ? '0 0 60px rgba(220,83,44,0.55)' : 'none',
      }}
    >
      {typing && (
        <div style={{display: 'flex', gap: 12, padding: '10px 6px'}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{width: 20, height: 20, borderRadius: 10, background: C.dim, opacity: 0.4 + 0.6 * Math.abs(Math.sin((frame - at) / 3 - i * 0.8))}} />
          ))}
        </div>
      )}
      {shown && <Txt size={54} weight={800} align="left">{text}</Txt>}
    </div>
  );
};

// Part 2: thesis + chat
export const S2: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const really = useCue('really');
  const thesis = useCue('thesis');
  const think = useCue('think');
  const honest = useCue('honest');

  const duckZoom = interpolate(frame, [0, think], [2.1, 2.7], CL);
  const chatOn = prog(frame, think - 8, 10);
  const strike = prog(frame, really - 12, 8);
  const hundredOut = 1 - prog(frame, thesis - 4, 6);
  const reallyOut = 1 - prog(frame, thesis - 2, 6);
  const sh = shake(frame, really, 12, 18);
  const thesisOut = 1 - prog(frame, think - 8, 8);

  return (
    <AbsoluteFill>
      <Sfx at={2} name="glitch" volume={0.4} />
      <Sfx at={really - 12} name="strike" volume={0.45} />
      <Sfx at={really} name="hit" volume={0.8} />
      <Sfx at={thesis} name="whoosh" volume={0.5} />
      <Sfx at={think} name="pop" volume={0.5} />
      <Sfx at={think + 40} name="pop" volume={0.5} />
      <Sfx at={honest} name="hit" volume={0.5} />

      <AbsoluteFill style={{opacity: 1 - chatOn * 0.82, transform: `translate(${sh.x}px, ${sh.y}px)`}}>
        <DuckCrop w={W} h={H} fx={0.52} fy={0.36} zoom={duckZoom} style={{filter: 'brightness(0.62) saturate(1.2)'}} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.65), rgba(120,0,0,0.15) 40%, rgba(0,0,0,0.8))'}} />
      </AbsoluteFill>

      {/* 100% pixel perfect + strike */}
      <div style={{position: 'absolute', top: 210, left: 0, right: 0, opacity: hundredOut, transform: `scale(${1 + (1 - hundredOut) * 0.1})`}}>
        <Slam at={4} size={190} color={C.white}>100%</Slam>
        <GlitchText text="PIXEL PERFECT" size={96} amount={interpolate(frame, [0, 14], [1, 0], CL)} />
        <div style={{position: 'absolute', left: 90, top: 330, height: 14, width: 900 * strike, background: C.red, boxShadow: '0 0 30px #ff2a2a'}} />
      </div>

      {/* really */}
      <div style={{position: 'absolute', top: 760, left: 0, right: 0, opacity: reallyOut, transform: `translate(${sh.x}px, ${sh.y}px)`}}>
        <Slam at={really} size={230} color={C.white} glow="rgba(224,22,15,0.9)">REALLY?</Slam>
      </div>

      {/* thesis stack */}
      <div style={{position: 'absolute', top: 360, left: 0, right: 0, opacity: thesisOut}}>
        <Txt size={34} weight={700} color={C.orange} style={{letterSpacing: 10, marginBottom: 24, opacity: prog(frame, thesis, 8)}}>THE TRUTH</Txt>
        {[
          ['PIXEL PERFECTION', C.white],
          ["ISN'T THE BEST", C.white],
          ['WAY TO EVALUATE', C.white],
          ['A FRESHER.', C.red],
        ].map(([line, col], i) => {
          const p = prog(frame, thesis + 4 + i * 7, 14);
          return (
            <div key={line} style={{overflow: 'hidden', height: 128}}>
              <div style={{transform: `translateY(${(1 - p) * 120}%)`, opacity: p}}>
                <Txt size={102} weight={900} color={col as string} style={{textShadow: i === 3 ? '0 0 50px rgba(224,22,15,0.9)' : undefined}}>
                  {line}
                </Txt>
              </div>
            </div>
          );
        })}
      </div>

      {/* chat takeover */}
      <AbsoluteFill style={{opacity: chatOn, background: 'rgba(6,6,6,0.88)'}}>
        <div style={{position: 'absolute', top: 130, left: 0, right: 0, opacity: prog(frame, think, 10)}}>
          <Txt size={34} weight={700} color={C.dim} style={{letterSpacing: 6}}>● ● ●  A QUICK QUESTION</Txt>
        </div>
        <Bubble side="l" at={think} text="Think back." typingFor={8} y={300} />
        <Bubble side="l" at={think + 26} text="Was your first design perfect?" typingFor={20} y={520} />
        <Bubble side="r" at={honest - 16} text="Be honest." typingFor={14} accent y={880} />
        <div style={{position: 'absolute', top: 1100, left: 0, right: 0, opacity: prog(frame, honest + 14, 12)}}>
          <Txt size={46} weight={700} color={C.dim}>Everyone says "no".</Txt>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
