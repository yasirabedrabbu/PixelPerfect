import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {Sfx, Txt, pop, prog, shake, useCue, useFrame} from '../fx';
import {Character} from '../Character';
import {FrameBreak, HeadlineStack, MagazineCover, PhoneMockup, UiBar} from '../effects';

const AppUI: React.FC<{kind: 'A' | 'B'; t: number}> = ({kind, t}) => {
  const A = kind === 'A';
  const draw = Math.min(1, t / 50);
  return (
    <AbsoluteFill style={{background: A ? '#F6F7FB' : '#F6F7FB', padding: '70px 26px 26px'}}>
      <div style={{height: 150, borderRadius: 22, background: A ? 'linear-gradient(135deg,#7B5CFF,#B86BFF)' : 'linear-gradient(135deg,#19B37A,#2ED4A0)', marginBottom: 22, marginLeft: A ? 0 : 4}} />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{display: 'flex', gap: 14, alignItems: 'center', marginBottom: A ? 18 : 14 + (i === 2 ? 8 : 0), marginLeft: A ? 0 : i === 1 ? 6 : 0}}>
          <div style={{width: 50, height: 50, borderRadius: 14, background: '#E2E6EF'}} />
          <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 8}}>
            <UiBar w="80%" c="#D6DBE6" h={14} />
            <UiBar w="50%" c="#E6E9F0" h={12} />
          </div>
        </div>
      ))}
      <div style={{position: 'absolute', left: 26, right: 26, bottom: 34, height: 80, borderRadius: 20, background: A ? '#7B5CFF' : '#19B37A', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Txt size={28} weight={800}>{A ? 'Continue' : 'Get started'}</Txt>
      </div>
      <svg width="100%" height="100%" viewBox="0 0 400 840" style={{position: 'absolute', inset: 0}}>
        {A ? (
          <>
            <path d="M80 250 C380 260 20 420 300 470 S40 640 330 560 S120 760 200 790" stroke="#FF2D55" strokeWidth={6} strokeDasharray="14 12" fill="none" pathLength={1} strokeDashoffset={0} opacity={draw} />
            {[[300, 470], [60, 600], [330, 560]].map(([x, y], i) => (
              <g key={i} opacity={draw > 0.3 + i * 0.2 ? 1 : 0}><circle cx={x} cy={y} r={22} fill="#FF2D55" /><text x={x} y={y + 10} textAnchor="middle" fontSize={28} fontWeight={900} fill="#fff" fontFamily="Poppins">?</text></g>
            ))}
          </>
        ) : (
          <>
            <path d={`M200 240 L200 ${240 + 550 * draw}`} stroke="#19B37A" strokeWidth={8} strokeLinecap="round" />
            {[330, 470, 610, 760].map((y, i) => (
              <g key={i} opacity={draw * 560 + 240 > y ? 1 : 0}><circle cx={200} cy={y} r={22} fill="#19B37A" /><path d={`M190 ${y} l7 7 l13 -14`} stroke="#fff" strokeWidth={5} fill="none" /></g>
            ))}
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};

export const S5: React.FC = () => {
  const f = useFrame();
  const unreal = useCue('unreal');
  const dA = useCue('designerA');
  const dB = useCue('designerB');
  const hire = useCue('hire');
  const breakAt = dB + Math.round((hire - dB) * 0.55);

  const introOut = prog(f, dA - 8, 10);
  const stamp = pop(f, 30, unreal, 9);
  const sh = shake(f, unreal, 10, 14);
  const pA = pop(f, 30, dA - 4, 13);
  const pB = pop(f, 30, dB - 4, 13);
  const phonesOut = prog(f, hire - 6, 10);

  return (
    <AbsoluteFill>
      <Sfx at={unreal} name="hit" volume={0.6} />
      <Sfx at={dA - 4} name="whoosh" volume={0.4} />
      <Sfx at={dB - 4} name="whoosh" volume={0.4} />
      <Sfx at={breakAt} name="glitch" volume={0.6} />
      <Sfx at={hire} name="sting" volume={0.45} />

      {/* intro: detail matters -> NOT REALISTIC */}
      <AbsoluteFill style={{opacity: 1 - introOut, transform: `translate(${sh.x}px, ${sh.y}px)`}}>
        <div style={{position: 'absolute', top: 220, left: 0, right: 0}}>
          <HeadlineStack size={100} lines={[{t: 'Detail matters.', at: 0}, {t: 'Of course it does.', at: 20, color: C.dim}]} />
        </div>
        <div style={{position: 'absolute', top: 560, left: 0, right: 0, opacity: prog(f, 70, 10)}}>
          <Txt size={64} weight={800}>But perfection from a beginner?</Txt>
        </div>
        <div style={{position: 'absolute', top: 800, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: Math.min(1, stamp * 2), transform: `scale(${2.2 - stamp * 1.2}) rotate(-8deg)`}}>
          <div style={{border: '10px solid #FF2D55', borderRadius: 24, padding: '16px 40px'}}>
            <Txt size={110} weight={900} color="#FF2D55">NOT REALISTIC</Txt>
          </div>
        </div>
      </AbsoluteFill>

      {/* PHONE MOCKUPS: designer A vs B */}
      <AbsoluteFill style={{opacity: introOut * (1 - phonesOut)}}>
        <div style={{position: 'absolute', top: 220, left: 50, opacity: pA, transform: `translateY(${(1 - pA) * 400}px)`}}>
          <FrameBreak at={breakAt} w={440} h={900}>
            <PhoneMockup w={440} h={900} tilt={8} glow={f < dB ? 'rgba(123,92,255,0.5)' : undefined}>
              <AppUI kind="A" t={f - dA} />
            </PhoneMockup>
          </FrameBreak>
          <div style={{marginTop: 26, opacity: f < breakAt + 10 ? 1 : 0.3}}>
            <Txt size={46} weight={900} color="#B86BFF">Designer A</Txt>
            <Txt size={30} weight={600} color={C.dim}>Flawless pixels. Confusing flow.</Txt>
          </div>
        </div>
        <div style={{position: 'absolute', top: 220, right: 50, opacity: pB, transform: `translateY(${(1 - pB) * 400}px) scale(${1 + prog(f, breakAt, 12) * 0.08})`}}>
          <PhoneMockup w={440} h={900} tilt={-8} glow={f >= dB ? 'rgba(46,212,160,0.55)' : undefined}>
            <AppUI kind="B" t={f - dB} />
          </PhoneMockup>
          <div style={{marginTop: 26}}>
            <Txt size={46} weight={900} color="#2ED4A0">Designer B</Txt>
            <Txt size={30} weight={600} color={C.dim}>Tiny spacing issues. Great UX.</Txt>
          </div>
        </div>
      </AbsoluteFill>

      {/* MAGAZINE COVER: who would you hire? */}
      {f >= hire - 6 ? (
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 170}}>
          <MagazineCover at={hire - 4} title="HIRED" lines={['Thinks in flows', 'Explains every call', 'Learns fast']}>
            <div style={{marginRight: -180}}>
              <Character size={560} poses={[{at: 0, pose: 'cheer'}]} mood="happy" seed="mag" />
            </div>
          </MagazineCover>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};