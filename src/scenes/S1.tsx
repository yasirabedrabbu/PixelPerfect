import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {Sfx, Txt, pop, prog, shake, useCue, useFrame} from '../fx';
import {Character, Desk} from '../Character';
import {DigitalZoom, HeadlineStack, SnapZoom, StudioReveal, ZoomThrough, Cursor, UiBar} from '../effects';
import {LogoMark} from '../Logo';

/** The login screen with the 9px-off button (lives on the laptop, then fills the frame). */
const LoginUI: React.FC<{mis: number}> = ({mis}) => {
  const f = useFrame();
  const flag = prog(f, mis + 2, 8);
  return (
    <AbsoluteFill style={{background: '#F4F5F8', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{width: 760, padding: 56, borderRadius: 40, background: '#fff', boxShadow: '0 20px 60px rgba(20,30,50,0.12)'}}>
        <Txt size={52} weight={800} color="#121722" align="left">Welcome back</Txt>
        <div style={{height: 20}} />
        <UiBar w="70%" c="#E3E6ED" />
        <div style={{height: 40}} />
        {['Email', 'Password'].map((l) => (
          <div key={l} style={{height: 96, borderRadius: 20, border: '3px solid #E3E6ED', marginBottom: 22, display: 'flex', alignItems: 'center', padding: '0 28px'}}>
            <Txt size={32} weight={600} color="#9AA2B1" align="left">{l}</Txt>
          </div>
        ))}
        <div style={{position: 'relative', height: 110, marginTop: 20}}>
          <div style={{position: 'absolute', left: 9, right: -9, top: 0, height: 104, borderRadius: 22, background: C.orange, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Txt size={38} weight={800}>Sign in</Txt>
          </div>
          <div style={{position: 'absolute', left: 0, top: -14, bottom: -14, borderLeft: '3px dashed #25B6FF', opacity: flag}} />
          <div style={{position: 'absolute', left: 9, top: -14, bottom: -14, borderLeft: '3px dashed #FF2D55', opacity: flag}} />
          <div style={{position: 'absolute', left: -6, top: -64, background: '#FF2D55', borderRadius: 10, padding: '4px 12px', opacity: flag, transform: `scale(${0.6 + flag * 0.4})`}}>
            <Txt size={26} weight={800}>+9px</Txt>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const S1: React.FC = () => {
  const f = useFrame();
  const reason = useCue('reason');
  const mis = useCue('misaligned');
  const brand = useCue('brand');
  const sh = shake(f, 32, 10, 12);
  const toast = pop(f, 30, 28, 12);
  const deskOut = prog(f, reason - 4, 10);

  const studio = (
    <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`}}>
      {/* character at desk: typing, then the rejection lands */}
      <AbsoluteFill style={{opacity: 1 - deskOut}}>
        <div style={{position: 'absolute', top: 520, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <Character size={560} poses={[{at: 0, pose: 'type'}, {at: 34, pose: 'shrug'}]} mood={f < 34 ? 'happy' : 'sad'} glow={C.orange} />
        </div>
        <div style={{position: 'absolute', top: 1110, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <Desk />
        </div>
        {/* SaaS toast: application status */}
        <div style={{position: 'absolute', top: 430, right: 70, width: 470, padding: '22px 26px', borderRadius: 24, background: '#fff', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', display: 'flex', gap: 18, alignItems: 'center', opacity: toast, transform: `translateX(${(1 - toast) * 300}px)`}}>
          <div style={{width: 56, height: 56, borderRadius: 16, background: '#FF2D55', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Txt size={34} weight={900}>✕</Txt></div>
          <div>
            <Txt size={26} weight={800} color="#121722" align="left">Application update</Txt>
            <Txt size={24} weight={600} color="#6b7385" align="left">Junior UI Designer · Rejected</Txt>
          </div>
        </div>
        <div style={{position: 'absolute', top: 120, left: 0, right: 0}}>
          <HeadlineStack size={96} lines={[{t: 'YOUR FRESHER', at: 4}, {t: 'DESIGNER JUST', at: 12}, {t: 'GOT REJECTED.', at: 28, color: '#FF2D55'}]} />
        </div>
      </AbsoluteFill>
      {/* SNAP ZOOM onto the screen -> the login UI */}
      {f >= reason - 4 ? (
        <SnapZoom at={reason - 4} to={1} >
          <AbsoluteFill style={{opacity: deskOut, transform: `scale(${0.3 + deskOut * 0.7})`}}>
            <DigitalZoom at={mis} to={2.6} ox="18%" oy="66%">
              <LoginUI mis={mis} />
            </DigitalZoom>
            <Cursor x={760 - prog(f, reason + 4, 20) * 160} y={1400 - prog(f, reason + 4, 20) * 220} />
            <div style={{position: 'absolute', top: 160, left: 0, right: 0, opacity: prog(f, reason, 8) * (1 - prog(f, mis, 6))}}>
              <Txt size={92} weight={900} color="#121722">REASON?</Txt>
            </div>
          </AbsoluteFill>
        </SnapZoom>
      ) : null}
    </AbsoluteFill>
  );

  const brandShot = (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 50, paddingBottom: 360}}>
      <LogoMark size={300} build={prog(f, brand + 4, 24)} />
      <div style={{opacity: prog(f, brand + 16, 12)}}>
        <Txt size={46} weight={600} color={C.dim}>I’m from</Txt>
        <Txt size={96} weight={900}>CoDesign Forge</Txt>
      </div>
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill>
      <Sfx at={0} name="hit" volume={0.7} />
      <Sfx at={28} name="glitch" volume={0.5} />
      <Sfx at={reason - 4} name="whoosh" volume={0.5} />
      <Sfx at={mis} name="tick" volume={0.6} />
      <Sfx at={brand - 6} name="whoosh" volume={0.5} />
      <Sfx at={brand + 6} name="sting" volume={0.35} />
      <ZoomThrough at={brand - 8} ox="18%" oy="66%" from={studio} to={brandShot} />
      <StudioReveal at={0} x={540} y={760} />
    </AbsoluteFill>
  );
};