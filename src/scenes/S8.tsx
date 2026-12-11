import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, H, W} from '../theme';
import {CL, DuckCrop, FONT, Sfx, Slam, Txt, pop, prog, pulse, useCue} from '../fx';
import {LogoMark} from '../Logo';

// Part 8: outro, CTA, brand reveal
export const S8: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const book = useCue('book');
  const tell = useCue('tell');
  const tag = useCue('tagline');

  const duckZoom = interpolate(frame, [0, tag], [2.0, 2.35], CL);
  const stage1 = 1 - prog(frame, book - 10, 10);
  const stage2 = prog(frame, book - 6, 10) * (1 - prog(frame, tell - 8, 10));
  const stage3 = prog(frame, tell - 4, 10) * (1 - prog(frame, tag - 10, 10));
  const reveal = prog(frame, tag - 10, 16);
  const build = prog(frame, tag, 30);
  const tagline = 'DESIGN. ENGINEER. INNOVATE.';
  const letters = Math.floor(interpolate(frame, [tag + 26, tag + 70], [0, tagline.length], CL));
  const fadeEnd = interpolate(frame, [durationInFrames - 18, durationInFrames], [1, 0.0], CL);

  return (
    <AbsoluteFill>
      <Sfx at={0} name="whoosh" volume={0.4} />
      <Sfx at={book} name="pop" volume={0.6} />
      <Sfx at={tell} name="pop" volume={0.5} />
      <Sfx at={tag - 4} name="sting" volume={0.7} />

      {/* duck */}
      <AbsoluteFill style={{opacity: 1 - reveal}}>
        <div style={{position: 'absolute', top: 120, left: 40, transform: `scale(${1 + pulse(frame, 48) * 0.012})`}}>
          <DuckCrop w={1000} h={760} fx={0.52} fy={0.4} zoom={duckZoom} style={{borderRadius: 48, filter: 'brightness(0.9)', boxShadow: '0 0 120px rgba(224,22,15,0.65)'}} />
        </div>
        <div style={{position: 'absolute', top: 120, left: 40, width: 1000, height: 760, borderRadius: 48, background: 'linear-gradient(180deg, rgba(0,0,0,0.15), rgba(0,0,0,0.55))'}} />
      </AbsoluteFill>

      {/* stage 1: got an idea */}
      <div style={{position: 'absolute', top: 930, left: 0, right: 0, opacity: stage1 * (1 - reveal)}}>
        <Slam at={6} size={118}>GOT AN IDEA?</Slam>
        <div style={{opacity: prog(frame, 22, 10), marginTop: 18}}>
          <Txt size={46} weight={700} color={C.dim}>A SaaS product to build, or one to improve?</Txt>
        </div>
      </div>

      {/* stage 2: CTA */}
      <div style={{position: 'absolute', top: 930, left: 0, right: 0, opacity: stage2 * (1 - reveal)}}>
        <div style={{margin: '0 auto', width: 900, borderRadius: 70, background: C.orange, padding: '34px 20px', transform: `scale(${1 + pulse(frame, 36) * 0.03})`, boxShadow: '0 0 90px rgba(220,83,44,0.8)'}}>
          <Txt size={50} weight={900}>BOOK A FREE</Txt>
          <Txt size={64} weight={900}>30-MIN STRATEGY CALL</Txt>
        </div>
        <Txt size={38} weight={700} color={C.white} style={{marginTop: 34}}>cal.com/codesignforge</Txt>
        <Txt size={34} weight={600} color={C.dim} style={{marginTop: 8}}>Link in the comments</Txt>
      </div>

      {/* stage 3: question */}
      <div style={{position: 'absolute', top: 930, left: 0, right: 0, opacity: stage3 * (1 - reveal)}}>
        <Txt size={96} weight={900}>PIXEL PERFECTION</Txt>
        <Txt size={54} weight={700} color={C.dim} style={{margin: '8px 0'}}>or</Txt>
        <Txt size={96} weight={900} color={C.orange}>UX THINKING?</Txt>
        <Txt size={40} weight={700} color={C.dim} style={{marginTop: 24}}>Tell us in the comments</Txt>
      </div>

      {/* studio reveal */}
      <AbsoluteFill style={{opacity: reveal}}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #060606 0%, #0d0705 38%, #8a2f12 78%, #DC532C 100%)'}} />
        <AbsoluteFill style={{display: 'flex', flexDirection: 'row'}}>
          {new Array(11).fill(0).map((_, i) => (
            <div key={i} style={{flex: 1, background: `linear-gradient(90deg, rgba(255,255,255,${0.05 + (i % 2) * 0.03}), rgba(0,0,0,0.18))`, borderRight: '1px solid rgba(255,255,255,0.05)'}} />
          ))}
        </AbsoluteFill>
        <div style={{position: 'absolute', top: 360, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${0.85 + build * 0.15})`}}>
          <LogoMark size={440} build={build} />
        </div>
        <div style={{position: 'absolute', top: 880, left: 0, right: 0, textAlign: 'center', opacity: prog(frame, tag + 16, 14), transform: `translateY(${(1 - prog(frame, tag + 16, 14)) * 24}px)`}}>
          <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 112, letterSpacing: -4, color: '#fff'}}>codesignforge</div>
        </div>
        <div style={{position: 'absolute', top: 1040, left: 0, right: 0}}>
          <Txt size={40} weight={700} color="#fff" style={{letterSpacing: 8, minHeight: 50}}>{tagline.slice(0, letters)}</Txt>
        </div>
        <div style={{position: 'absolute', top: 1140, left: 0, right: 0, opacity: prog(frame, tag + 74, 12)}}>
          <Txt size={38} weight={700} color="rgba(255,255,255,0.9)">codesignforge.com</Txt>
          <Txt size={30} weight={600} color="rgba(255,255,255,0.65)" style={{marginTop: 6}}>hello@codesignforge.com</Txt>
        </div>
        {new Array(16).fill(0).map((_, i) => {
          const a = random(`sp${i}`) * Math.PI * 2;
          const d = 300 + random(`sd${i}`) * 420;
          const k = prog(frame, tag, 40);
          return (
            <div key={i} style={{position: 'absolute', left: W / 2 + Math.cos(a) * d * k, top: 560 + Math.sin(a) * d * k, width: 10, height: 10, borderRadius: 5, background: '#fff', opacity: (1 - k) * 0.9}} />
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#000', opacity: 1 - fadeEnd}} />
      <div style={{display: 'none'}}>{H}{fps}{pop(0, 30, 0)}</div>
    </AbsoluteFill>
  );
};
