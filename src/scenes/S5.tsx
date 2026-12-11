import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../theme';
import {CL, Sfx, Txt, pop, prog, pulse, useCue} from '../fx';
import {Phone} from '../Phone';

const PW = 430;
const PH = 880;

const PhoneUI: React.FC<{kind: 'a' | 'b'; t: number}> = ({kind, t}) => {
  const a = kind === 'a';
  const loop = (t / 40) % 1;
  const draw = prog(t, 0, 50);
  return (
    <div style={{position: 'absolute', inset: 0, padding: '70px 26px 26px', background: a ? '#14101f' : '#0f1a17'}}>
      <div style={{height: 150, borderRadius: 26, background: a ? 'linear-gradient(135deg,#7c4dff,#d946ef)' : 'linear-gradient(135deg,#10b981,#06b6d4)', padding: 22}}>
        <div style={{height: 16, width: '55%', borderRadius: 8, background: 'rgba(255,255,255,0.85)'}} />
        <div style={{height: 12, width: '35%', borderRadius: 6, background: 'rgba(255,255,255,0.5)', marginTop: 14}} />
      </div>
      <div style={{display: 'flex', gap: 14, marginTop: 20}}>
        {[0, 1].map((i) => (
          <div key={i} style={{flex: 1, height: 120, borderRadius: 22, background: 'rgba(255,255,255,0.08)', marginLeft: !a && i === 1 ? 7 : 0, marginTop: !a && i === 1 ? -5 : 0}}>
            <div style={{margin: 16, height: 12, width: '60%', borderRadius: 6, background: 'rgba(255,255,255,0.4)'}} />
          </div>
        ))}
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{height: 74, borderRadius: 20, background: 'rgba(255,255,255,0.07)', marginTop: 16, display: 'flex', alignItems: 'center', padding: '0 20px', gap: 16}}>
          <div style={{width: 40, height: 40, borderRadius: 20, background: a ? '#a78bfa' : '#34d399'}} />
          <div style={{height: 12, flex: 1, borderRadius: 6, background: 'rgba(255,255,255,0.3)'}} />
        </div>
      ))}
      <div style={{position: 'absolute', left: 26, right: 26, bottom: 30, height: 84, borderRadius: 42, background: a ? '#7c4dff' : '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Txt size={34} weight={800}>{a ? 'Continue' : 'Get started'}</Txt>
      </div>

      {a ? (
        <>
          {/* confusing looping arrows */}
          <svg width={PW - 20} height={PH - 20} viewBox="0 0 420 860" style={{position: 'absolute', left: 0, top: 0}} fill="none">
            <path d="M60 230 C 380 250, 380 420, 100 440 S 340 640, 110 700" stroke="#ff4d4d" strokeWidth="6" strokeDasharray="14 12" strokeDashoffset={-t * 3} strokeLinecap="round" />
            <path d="M360 200 C 40 330, 400 520, 80 600" stroke="#ffd24d" strokeWidth="6" strokeDasharray="14 12" strokeDashoffset={t * 3} strokeLinecap="round" />
          </svg>
          {[[300, 330], [90, 520], [320, 640]].map(([x, y], i) => (
            <div key={i} style={{position: 'absolute', left: x, top: y, width: 54, height: 54, borderRadius: 27, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + Math.sin(t / 5 + i) * 0.1})`}}>
              <Txt size={36} weight={900}>?</Txt>
            </div>
          ))}
        </>
      ) : (
        <>
          <svg width={PW - 20} height={PH - 20} viewBox="0 0 420 860" style={{position: 'absolute', left: 0, top: 0}} fill="none">
            <path d="M210 240 L210 760" stroke="#34d399" strokeWidth="6" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
          </svg>
          {[300, 480, 660].map((y, i) => (
            <svg key={i} width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="3" strokeLinecap="round" style={{position: 'absolute', left: 190, top: y - 28 + 18, opacity: prog(t, 10 + i * 12, 6), transform: `scale(${pop(t, 30, 10 + i * 12)})`, background: '#0f1a17', borderRadius: 28}}>
              <circle cx="12" cy="12" r="10" fill="#0f1a17" />
              <path d="M7 12.5l3.5 3.5L17 8.5" />
            </svg>
          ))}
          <div style={{position: 'absolute', left: PW - 160, top: 255, border: `3px solid ${C.red}`, borderRadius: 14, padding: '2px 10px', opacity: 0.5 + 0.5 * Math.abs(Math.sin(t / 6))}}>
            <Txt size={22} weight={800} color={C.red}>5px off</Txt>
          </div>
        </>
      )}
      {/* score pill */}
      <div style={{position: 'absolute', top: 70, right: 30, borderRadius: 20, padding: '4px 16px', background: a ? C.green : '#facc15'}}>
        <Txt size={26} weight={900} color="#000">{a ? '100% px' : '96% px'}</Txt>
      </div>
      <div style={{display: 'none'}}>{loop}</div>
    </div>
  );
};

// Part 5: balance + Designer A vs B
export const S5: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const unreal = useCue('unreal');
  const dA = useCue('designerA');
  const dB = useCue('designerB');
  const hire = useCue('hire');

  const textOut = 1 - prog(frame, dA - 12, 10);
  const phones = prog(frame, dA - 14, 16);
  const hireP = prog(frame, hire - 4, 12);
  const aFocus = frame >= dA && frame < dB;
  const bFocus = frame >= dB && frame < hire;
  const zoomHire = interpolate(frame, [hire, hire + 120], [1, 1.12], CL);

  const blurText = (at: number) => {
    const p = prog(frame, at, 14);
    return {opacity: p, filter: `blur(${(1 - p) * 16}px)`, transform: `translateY(${(1 - p) * 24}px)`};
  };

  return (
    <AbsoluteFill>
      <Sfx at={0} name="pop" volume={0.4} />
      <Sfx at={unreal} name="hit" volume={0.5} />
      <Sfx at={dA - 14} name="whoosh" volume={0.5} />
      <Sfx at={dB} name="whoosh" volume={0.35} />
      <Sfx at={hire - 2} name="tick" volume={0.7} />
      <Sfx at={hire + 18} name="heartbeat" volume={0.5} />

      {/* balance text */}
      <div style={{position: 'absolute', top: 470, left: 0, right: 0, opacity: textOut}}>
        <div style={blurText(2)}><Txt size={120} weight={900}>DETAIL</Txt><Txt size={120} weight={900} style={{marginTop: -6}}>MATTERS.</Txt></div>
        <div style={{...blurText(32), marginTop: 50}}><Txt size={60} weight={700} color={C.dim}>But perfection from a beginner?</Txt></div>
        <div style={{...blurText(unreal - 4), marginTop: 40}}><Txt size={110} weight={900} color={C.red} style={{textShadow: '0 0 50px rgba(224,22,15,0.9)'}}>NOT REALISTIC.</Txt></div>
      </div>

      {/* phones */}
      <div style={{position: 'absolute', top: 170, left: 0, right: 0, opacity: phones * (1 - hireP * 0.85), filter: `blur(${hireP * 8}px)`, transform: `scale(${zoomHire})`}}>
        <div style={{display: 'flex', justifyContent: 'center', gap: 36}}>
          {(['a', 'b'] as const).map((k, i) => {
            const focus = k === 'a' ? aFocus : bFocus;
            const start = k === 'a' ? dA : dB;
            const dim = (aFocus || bFocus) && !focus ? 0.45 : 1;
            return (
              <div key={k} style={{width: PW, transform: `translateY(${(1 - phones) * (i ? 300 : -300)}px) scale(${focus ? 1.05 : 0.97})`, opacity: dim}}>
                <Phone w={PW} h={PH} glow={focus ? (k === 'a' ? 'rgba(255,77,77,0.7)' : 'rgba(52,211,153,0.7)') : undefined}>
                  <PhoneUI kind={k} t={Math.max(0, frame - (start - 10))} />
                </Phone>
                <div style={{marginTop: 26, opacity: prog(frame, start - 2, 10)}}>
                  <Txt size={50} weight={900} color={k === 'a' ? '#ff6b6b' : '#34d399'}>DESIGNER {k.toUpperCase()}</Txt>
                  <Txt size={28} weight={700} color={C.dim}>{k === 'a' ? 'Flawless pixels. Confusing flow.' : 'Tiny spacing issues. Great UX.'}</Txt>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* who would you hire */}
      <AbsoluteFill style={{opacity: hireP, background: 'radial-gradient(circle at 50% 45%, rgba(0,0,0,0.2), rgba(0,0,0,0.85))'}}>
        <div style={{position: 'absolute', top: 640, left: 0, right: 0, transform: `scale(${zoomHire * (1 + pulse(frame, 40) * 0.02)})`}}>
          <Txt size={64} weight={700} color={C.dim} style={{letterSpacing: 10, marginBottom: 20}}>SO...</Txt>
          <Txt size={150} weight={900}>WHO WOULD</Txt>
          <Txt size={150} weight={900} color={C.orange} style={{textShadow: '0 0 60px rgba(220,83,44,0.9)'}}>YOU HIRE?</Txt>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
