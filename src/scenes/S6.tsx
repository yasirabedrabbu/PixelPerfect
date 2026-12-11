import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {C} from '../theme';
import {CL, EASE, Sfx, Txt, prog, useCue, useFrame} from '../fx';
import {Character, Desk} from '../Character';
import {BrollOverlay, GreenScreen, GrowthCurve, HeadlineStack, UiBar} from '../effects';

/** The SaaS "set" that gets keyed in behind the character. */
const DashboardSet: React.FC = () => {
  const f = useFrame();
  const kpi = [['MRR', '$48.2k'], ['Users', '12.4k'], ['Churn', '1.8%']];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg,#141A26,#0B0F17)'}}>
      <div style={{position: 'absolute', top: 140, left: 50, right: 50, height: 760, borderRadius: 34, background: 'rgba(255,255,255,0.04)', border: `2px solid ${C.line}`, padding: 34, display: 'flex', gap: 26}}>
        <div style={{width: 130, display: 'flex', flexDirection: 'column', gap: 18}}>
          <div style={{height: 46, borderRadius: 12, background: C.orange}} />
          {[0, 1, 2, 3, 4].map((i) => <UiBar key={i} w="100%" h={30} />)}
        </div>
        <div style={{flex: 1}}>
          <div style={{display: 'flex', gap: 18}}>
            {kpi.map(([l, v], i) => (
              <div key={l} style={{flex: 1, padding: 20, borderRadius: 20, background: 'rgba(255,255,255,0.06)', opacity: prog(f, 4 + i * 4, 10)}}>
                <Txt size={22} weight={600} color={C.dim} align="left">{l}</Txt>
                <Txt size={40} weight={900} align="left">{v}</Txt>
              </div>
            ))}
          </div>
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 14, height: 380, marginTop: 30}}>
            {[0.4, 0.55, 0.48, 0.7, 0.62, 0.85, 0.95].map((h, i) => (
              <div key={i} style={{flex: 1, borderRadius: 12, height: `${h * 100 * prog(f, 10 + i * 3, 16)}%`, background: i === 6 ? C.orange : 'rgba(255,255,255,0.2)'}} />
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const S6: React.FC = () => {
  const f = useFrame();
  const founder = useCue('founder');
  const users = useCue('users');
  const code = useCue('code');
  const steps = ['users', 'problem', 'pixels', 'code'].map((k) => useCue(k));
  const thinks = useCue('team');

  const gsOut = prog(f, thinks - 8, 10);
  const curveIn = prog(f, thinks - 4, 12);
  const p = interpolate(f, [users - 6, code + 24], [0, 1], {...CL, easing: EASE});

  return (
    <AbsoluteFill>
      <Sfx at={founder} name="whoosh" volume={0.5} />
      {steps.map((s, i) => <Sfx key={i} at={s} name="pop" volume={0.45} />)}

      {/* GREEN SCREEN -> keyed dashboard set */}
      <AbsoluteFill style={{opacity: 1 - gsOut}}>
        <GreenScreen
          at={founder - 6}
          set={<DashboardSet />}
          subject={
            <AbsoluteFill>
              <div style={{position: 'absolute', top: 640, left: -60, display: 'flex'}}>
                <Character size={560} poses={[{at: 0, pose: 'wave'}, {at: founder, pose: 'present'}]} mood="happy" look={0.5} />
              </div>
              <div style={{position: 'absolute', top: 980, right: 60, width: 520}}>
                <HeadlineStack align="left" size={64} lines={[{t: 'This applies', at: 6}, {t: 'to your product', at: 12}, {t: 'too.', at: 18, color: C.orange}]} />
                <div style={{opacity: prog(f, founder + 4, 10), marginTop: 18}}>
                  <Txt size={32} weight={700} color={C.dim} align="left">Founders & business owners: pixels alone won’t carry it.</Txt>
                </div>
              </div>
              {/* B-ROLL OVERLAY: the team at work */}
              {f >= founder + 24 ? (
                <div style={{position: 'absolute', top: 170, right: 70}}>
                  <BrollOverlay at={founder + 24} w={400} h={300} label="TEAM">
                    <AbsoluteFill style={{background: '#232a38', alignItems: 'center'}}>
                      <div style={{marginTop: 10}}><Character size={200} poses={[{at: 0, pose: 'type'}]} seed="broll" glow={C.orange} /></div>
                      <div style={{position: 'absolute', bottom: -170, transform: 'scale(0.42)'}}><Desk /></div>
                    </AbsoluteFill>
                  </BrollOverlay>
                </div>
              ) : null}
            </AbsoluteFill>
          }
        />
      </AbsoluteFill>

      {/* GROWTH CURVE: users -> problem -> pixels -> code */}
      <AbsoluteFill style={{opacity: curveIn}}>
        <div style={{position: 'absolute', top: 170, left: 80, right: 80}}>
          <HeadlineStack align="left" size={88} lines={[{t: 'You need a team', at: thinks}, {t: 'that thinks.', at: thinks + 8, color: C.orange}]} />
        </div>
        <div style={{position: 'absolute', top: 640, left: 90}}>
          <GrowthCurve p={p} w={900} h={640} labels={[{t: 'Users first', at: steps[0]}, {t: 'Problem first', at: steps[1]}, {t: 'Then pixels', at: steps[2]}, {t: 'Then code', at: steps[3]}]} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};