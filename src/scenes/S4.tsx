import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {Sfx, Txt, pop, prog, useCue, useFrame} from '../fx';
import {Character} from '../Character';
import {CheckItem, FrameEscape, HeadlineStack, ZoomPortal} from '../effects';

const POINTS = [
  {k: 'p1', t: 'Understands the problem'},
  {k: 'p2', t: 'Thinks like the user'},
  {k: 'p3', t: 'Logical user flow'},
  {k: 'p4', t: 'Clear visual hierarchy'},
  {k: 'p5', t: 'Consistent spacing & type'},
  {k: 'p6', t: 'Explains design decisions'},
  {k: 'p7', t: 'Accepts feedback & improves'},
];

export const S4: React.FC = () => {
  const f = useFrame();
  const seven = useCue('seven');
  const big7 = useCue('big7');
  const cues = POINTS.map((p) => useCue(p.k));
  const done = cues.filter((c) => f >= c).length;
  const listOut = prog(f, big7 - 6, 10);
  const big = prog(f, big7 - 4, 12);

  return (
    <AbsoluteFill>
      <Sfx at={seven} name="whoosh" volume={0.5} />
      {cues.map((c, i) => <Sfx key={i} at={c + 6} name="tick" volume={0.45} />)}
      <Sfx at={big7} name="sting" volume={0.45} />

      {/* intro question */}
      <AbsoluteFill>
        <div style={{position: 'absolute', top: 160, left: 0, right: 0}}>
          <HeadlineStack size={88} lines={[{t: 'So what should', at: 0}, {t: 'we actually', at: 6}, {t: 'look for?', at: 12, color: C.orange}]} />
        </div>
        <div style={{position: 'absolute', top: 640, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <Character size={500} poses={[{at: 0, pose: 'think'}, {at: seven - 12, pose: 'point'}]} mood="neutral" />
        </div>
      </AbsoluteFill>

      {/* ZOOM PORTAL into the scorecard app */}
      <ZoomPortal at={seven - 4} x={760} y={980}>
        <AbsoluteFill style={{background: '#0B0F17'}}>
          <AbsoluteFill style={{opacity: 1 - listOut, transform: `scale(${1 - listOut * 0.1})`}}>
            <div style={{position: 'absolute', top: 120, left: 60, right: 60}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <div>
                  <Txt size={30} weight={800} color={C.orange} align="left" style={{letterSpacing: 4}}>FRESHER SCORECARD</Txt>
                  <Txt size={64} weight={900} align="left">7 things that matter</Txt>
                  <Txt size={64} weight={900} align="left" color={C.dim}>more than pixels.</Txt>
                </div>
                <div style={{width: 150, height: 150, borderRadius: 75, background: `conic-gradient(${C.green} ${(done / 7) * 360}deg, rgba(255,255,255,0.08) 0)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <div style={{width: 118, height: 118, borderRadius: 59, background: '#0B0F17', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <Txt size={46} weight={900}>{done}/7</Txt>
                  </div>
                </div>
              </div>
              <div style={{display: 'flex', flexDirection: 'column', gap: 16, marginTop: 40}}>
                {POINTS.map((p, i) => (
                  <CheckItem key={p.k} at={cues[i]} i={i} label={p.t} active={f >= cues[i] && (i === 6 || f < cues[i + 1])} />
                ))}
              </div>
            </div>
          </AbsoluteFill>

          {/* FRAME ESCAPE: #7 is the biggest one */}
          {f >= big7 - 6 ? (
            <AbsoluteFill style={{opacity: big}}>
              <div style={{position: 'absolute', top: 680, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${0.85 + pop(f, 30, big7 - 4, 12) * 0.15})`}}>
                <FrameEscape at={big7 + 8} w={760} h={700} frameColor={C.orange}>
                  <Character size={560} poses={[{at: 0, pose: 'rest'}, {at: big7 + 8, pose: 'cheer'}]} mood="happy" />
                </FrameEscape>
              </div>
              <div style={{position: 'absolute', top: 170, left: 0, right: 0}}>
                <Txt size={40} weight={800} color={C.orange} style={{letterSpacing: 6}}>NUMBER 7</Txt>
                <Txt size={84} weight={900}>The biggest one.</Txt>
              </div>
            </AbsoluteFill>
          ) : null}
        </AbsoluteFill>
      </ZoomPortal>
    </AbsoluteFill>
  );
};