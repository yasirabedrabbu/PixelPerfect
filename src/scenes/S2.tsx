import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {Sfx, Txt, prog, shake, useCue, useFrame} from '../fx';
import {Character} from '../Character';
import {ChatTakeover, HeadlineStack} from '../effects';

export const S2: React.FC = () => {
  const f = useFrame();
  const really = useCue('really');
  const thesis = useCue('thesis');
  const think = useCue('think');
  const honest = useCue('honest');

  const strike = prog(f, really, 8);
  const sh = shake(f, really, 12, 14);
  const partA = 1 - prog(f, thesis - 6, 10);
  const partB = prog(f, thesis - 4, 10) * (1 - prog(f, think - 8, 10));
  const chat = prog(f, think - 6, 12);
  const hs = shake(f, honest, 14, 10);

  return (
    <AbsoluteFill>
      <Sfx at={0} name="hit" volume={0.5} />
      <Sfx at={really} name="strike" volume={0.6} />
      <Sfx at={think} name="pop" volume={0.5} />
      <Sfx at={honest} name="hit" volume={0.5} />

      {/* A: 100% pixel perfect -> "Really?" */}
      <AbsoluteFill style={{opacity: partA, transform: `translate(${sh.x}px, ${sh.y}px)`}}>
        <div style={{position: 'absolute', top: 170, left: 0, right: 0}}>
          <HeadlineStack size={150} lines={[{t: '100%', at: 0, color: C.orange}, {t: 'PIXEL', at: 6}, {t: 'PERFECT.', at: 12}]} />
          <div style={{position: 'absolute', left: 120, right: 120, top: 330, height: 16, background: '#FF2D55', transform: `scaleX(${strike}) rotate(-4deg)`, transformOrigin: 'left', boxShadow: '0 0 30px #FF2D55'}} />
        </div>
        <div style={{position: 'absolute', top: 730, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <Character size={520} poses={[{at: 0, pose: 'point'}, {at: really, pose: 'shrug'}]} mood={f < really ? 'neutral' : 'wow'} look={f < really ? -0.6 : 0} />
        </div>
        <div style={{position: 'absolute', top: 700, right: 90, padding: '18px 34px', borderRadius: 30, background: C.white, opacity: prog(f, really, 6), transform: `scale(${0.6 + prog(f, really, 8) * 0.4}) rotate(6deg)`}}>
          <Txt size={64} weight={900} color="#121722">Really?</Txt>
        </div>
      </AbsoluteFill>

      {/* B: thesis */}
      <AbsoluteFill style={{opacity: partB, padding: '200px 80px'}}>
        <Txt size={34} weight={800} color={C.orange} align="left" style={{letterSpacing: 6, marginBottom: 30}}>THE TRUTH</Txt>
        <HeadlineStack
          align="left"
          size={104}
          lines={[
            {t: 'Pixel perfection', at: thesis},
            {t: 'isn’t the best way', at: thesis + 8},
            {t: 'to evaluate', at: thesis + 16},
            {t: 'a fresher.', at: thesis + 30, color: C.orange},
          ]}
        />
      </AbsoluteFill>

      {/* C: CHAT TAKEOVER */}
      <AbsoluteFill style={{opacity: chat, transform: `translate(${hs.x}px, ${hs.y}px)`}}>
        <div style={{position: 'absolute', top: 120, left: 60, right: 60, display: 'flex', alignItems: 'center', gap: 22, paddingBottom: 26, borderBottom: `2px solid ${C.line}`}}>
          <div style={{width: 96, height: 96, borderRadius: 48, background: '#2a3344', overflow: 'hidden', display: 'flex', justifyContent: 'center'}}>
            <div style={{marginTop: 4}}><Character size={110} mood="happy" seed="avatar" /></div>
          </div>
          <div>
            <Txt size={40} weight={800} align="left">CoDesign Forge</Txt>
            <Txt size={26} weight={600} color={C.green} align="left">● online</Txt>
          </div>
        </div>
        <ChatTakeover
          bottom={560}
          msgs={[
            {t: 'Think back. 🤔', at: think},
            {t: 'Was your first design perfect?', at: think + 30},
            {t: 'umm… define perfect 😅', at: honest - 26, me: true},
            {t: 'Be honest.', at: honest},
          ]}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};