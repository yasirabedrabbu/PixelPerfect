import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, W} from '../theme';
import {CL, DuckCrop, GlitchText, Sfx, Slam, Txt, pop, prog, pulse, shake, useCue, FONT} from '../fx';
import {LogoMark} from '../Logo';

// Part 1: hook + intro
export const S1: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const reason = useCue('reason');
  const mis = useCue('misaligned');
  const brand = useCue('brand');

  const phaseA = 1 - prog(frame, reason - 6, 10);
  const phaseB = prog(frame, reason - 2, 10) * (1 - prog(frame, brand - 8, 10));
  const phaseC = prog(frame, brand - 2, 14);

  const flash = interpolate(frame, [0, 2, 10], [1, 0.9, 0], CL);
  const beat = 1 + pulse(frame) * 0.035;
  const eyeZoom = interpolate(frame, [0, reason], [3.9, 3.0], CL);

  // misaligned strike + stamp
  const strike = prog(frame, mis - 4, 8);
  const stamp = pop(frame, fps, mis + 6, 9);
  const sh = shake(frame, mis + 6, 10, 14);

  // pixel perfect card
  const off = 9;
  const guide = 0.55 + 0.45 * Math.sin(frame / 2.2);

  return (
    <AbsoluteFill>
      <Sfx at={0} name="hit" volume={0.8} />
      <Sfx at={10} name="heartbeat" volume={0.5} />
      <Sfx at={mis - 4} name="strike" volume={0.5} />
      <Sfx at={mis + 6} name="hit" volume={0.6} />
      <Sfx at={brand} name="sting" volume={0.35} />

      {/* A: duck eyes + headline */}
      <AbsoluteFill style={{opacity: phaseA, transform: `scale(${1 + (1 - phaseA) * 0.15})`}}>
        <div style={{position: 'absolute', left: 0, top: 120, transform: `scale(${beat})`}}>
          <DuckCrop w={W} h={820} fx={0.52} fy={0.405} zoom={eyeZoom} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 55%, #060606 100%), radial-gradient(circle at 50% 50%, transparent 45%, rgba(120,0,0,0.5))',
            }}
          />
        </div>
        <div style={{position: 'absolute', top: 960, left: 0, right: 0}}>
          <Slam at={12} size={104}>YOUR FRESHER</Slam>
          <Slam at={20} size={104}>DESIGNER JUST</Slam>
          <Slam at={32} size={104} color={C.red} glow="rgba(224,22,15,0.9)">GOT REJECTED.</Slam>
        </div>
      </AbsoluteFill>

      {/* B: misaligned button card */}
      <AbsoluteFill style={{opacity: phaseB, transform: `translate(${sh.x}px, ${sh.y}px)`}}>
        <div style={{position: 'absolute', top: 150, left: 0, right: 0}}>
          <GlitchText text="100% PIXEL PERFECT" size={72} amount={interpolate(frame, [reason, reason + 16], [1, 0.1], CL)} />
          <div
            style={{
              position: 'absolute',
              left: 130,
              top: 36,
              height: 10,
              width: 820 * strike,
              background: C.red,
              boxShadow: '0 0 24px #ff2a2a',
            }}
          />
        </div>

        <div
          style={{
            position: 'absolute',
            left: 90,
            top: 360,
            width: 900,
            height: 780,
            borderRadius: 36,
            background: '#101012',
            border: `2px solid ${C.line}`,
            boxShadow: '0 40px 100px rgba(0,0,0,0.7)',
            transform: `scale(${0.94 + pop(frame, fps, reason, 14) * 0.06})`,
          }}
        >
          <div style={{height: 70, borderBottom: `1px solid ${C.line}`, display: 'flex', alignItems: 'center', gap: 12, padding: '0 28px'}}>
            {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
              <div key={c} style={{width: 18, height: 18, borderRadius: 9, background: c}} />
            ))}
            <Txt size={24} weight={600} color={C.dim} style={{marginLeft: 20}}>Login screen</Txt>
          </div>
          <div style={{position: 'absolute', left: 130, top: 190, width: 640, height: 120, borderRadius: 24, background: C.orange, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Txt size={40} weight={800}>Sign in</Txt>
          </div>
          <div style={{position: 'absolute', left: 130 + off, top: 370, width: 640, height: 120, borderRadius: 24, border: '4px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Txt size={40} weight={800}>Create account</Txt>
          </div>
          {/* guides */}
          <div style={{position: 'absolute', left: 130, top: 150, bottom: 150, width: 0, borderLeft: `3px dashed rgba(255,42,42,${guide})`}} />
          <div style={{position: 'absolute', left: 130 + off, top: 150, bottom: 150, width: 0, borderLeft: `3px dashed rgba(37,230,255,${guide})`}} />
          <div style={{position: 'absolute', left: 130 + off + 20, top: 300, background: C.red, borderRadius: 12, padding: '6px 16px', opacity: prog(frame, reason + 14, 6)}}>
            <Txt size={30} weight={800}>{off}px</Txt>
          </div>
          <Txt size={30} weight={600} color={C.dim} style={{position: 'absolute', left: 0, right: 0, top: 600}}>
            One misaligned button.
          </Txt>
        </div>

        {/* rejected stamp */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 860,
            transform: `rotate(-9deg) scale(${stamp * 1.0})`,
            opacity: stamp,
          }}
        >
          <div style={{width: 700, margin: '0 auto', border: `10px solid ${C.red}`, borderRadius: 18, padding: '6px 0', background: 'rgba(0,0,0,0.55)', boxShadow: '0 0 40px rgba(224,22,15,0.8)'}}>
            <Txt size={120} weight={900} color={C.red}>REJECTED</Txt>
          </div>
        </div>
      </AbsoluteFill>

      {/* C: brand intro */}
      <AbsoluteFill style={{opacity: phaseC, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 420}}>
        <div style={{transform: `scale(${0.8 + phaseC * 0.2}) rotate(${(1 - phaseC) * -12}deg)`}}>
          <LogoMark size={330} build={prog(frame, brand, 26)} />
        </div>
        <div style={{height: 50}} />
        <div style={{opacity: prog(frame, brand + 18, 12), transform: `translateY(${(1 - prog(frame, brand + 18, 12)) * 30}px)`}}>
          <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 100, letterSpacing: -3, color: C.white}}>
            co<span style={{color: C.orange}}>·</span>designforge
          </div>
          <Txt size={34} weight={600} color={C.dim} style={{marginTop: 10, letterSpacing: 8}}>
            DESIGN · ENGINEER · INNOVATE
          </Txt>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{background: '#fff', opacity: flash * 0.9, mixBlendMode: 'overlay'}} />
    </AbsoluteFill>
  );
};
