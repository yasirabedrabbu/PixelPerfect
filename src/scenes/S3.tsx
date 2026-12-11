import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {C} from '../theme';
import {CL, EASE, Sfx, Txt, prog, useCue, useFrame} from '../fx';
import {Character} from '../Character';
import {DollyZoom, PaperCutout} from '../effects';

/** Scribbled first-design sketch for the paper cutouts. */
const Sketch: React.FC<{seed: number}> = ({seed}) => (
  <svg width="100%" height="100%" viewBox="0 0 300 380">
    <rect x={30} y={30} width={240} height={50} rx={6} fill="none" stroke="#2b2f3a" strokeWidth={4} transform={`rotate(${seed % 2 ? 3 : -4} 150 55)`} />
    <path d={`M40 120 Q${120 + seed * 10} 100 260 ${130 + seed * 4} M40 160 Q150 ${190 - seed * 6} 230 150`} stroke="#2b2f3a" strokeWidth={4} fill="none" />
    <rect x={50} y={220} width={190} height={60} rx={14} fill="none" stroke={C.red} strokeWidth={5} transform={`rotate(${seed * 3 - 4} 140 250)`} />
    <path d="M60 320 L250 300 M80 345 L200 340" stroke="#2b2f3a" strokeWidth={4} />
    <text x={200} y={200} fontFamily="Poppins" fontWeight={800} fontSize={44} fill={C.red}>?</text>
  </svg>
);

export const S3: React.FC = () => {
  const f = useFrame();
  const admire = useCue('admire');
  const dolly = interpolate(f, [0, admire + 40], [0, 1], {...CL, easing: EASE});

  const cut = [
    {x: 40, y: 260, r: -9, at: 2},
    {x: 720, y: 220, r: 8, at: 6},
    {x: 30, y: 900, r: 6, at: 10},
    {x: 740, y: 880, r: -7, at: 14},
  ];

  return (
    <AbsoluteFill>
      <Sfx at={2} name="pop" volume={0.4} />
      <Sfx at={admire} name="whoosh" volume={0.4} />
      <DollyZoom
        p={dolly}
        subject={
          <AbsoluteFill>
            <div style={{position: 'absolute', top: 560, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
              <Character size={480} poses={[{at: 0, pose: 'think'}, {at: admire + 6, pose: 'cheer'}]} mood={f < admire ? 'neutral' : 'happy'} look={Math.sin(f / 14) * 0.5} />
            </div>
          </AbsoluteFill>
        }
      />
      {cut.map((c, i) => (
        <div key={i} style={{position: 'absolute', left: c.x, top: c.y, opacity: 1 - prog(f, admire + 6, 10) * 0.6}}>
          <PaperCutout at={c.at} rot={c.r} w={310} h={390} seed={`pc${i}`}>
            <Sketch seed={i} />
          </PaperCutout>
        </div>
      ))}
      {/* paper-cut title */}
      <div style={{position: 'absolute', top: 120, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 18}}>
        {['EVERYONE', 'STARTS'].map((w, i) => (
          <PaperCutout key={w} at={4 + i * 5} rot={i ? 3 : -3} w={i ? 330 : 420} h={120} color={C.white} seed={`t${i}`}>
            <Txt size={74} weight={900} color="#121722" style={{lineHeight: '120px'}}>{w}</Txt>
          </PaperCutout>
        ))}
      </div>
      <div style={{position: 'absolute', top: 250, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <PaperCutout at={14} rot={-2} w={480} h={150} color={C.orange} seed="messy">
          <Txt size={110} weight={900} style={{lineHeight: '150px'}}>MESSY.</Txt>
        </PaperCutout>
      </div>
      <div style={{position: 'absolute', top: 1260, left: 0, right: 0, opacity: prog(f, admire, 10), transform: `translateY(${(1 - prog(f, admire, 10)) * 30}px)`}}>
        <Txt size={52} weight={700} color={C.dim}>Even the designers you admire.</Txt>
      </div>
    </AbsoluteFill>
  );
};