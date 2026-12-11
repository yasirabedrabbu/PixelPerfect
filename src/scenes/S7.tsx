import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../theme';
import {Sfx, Txt, pop, prog, useCue} from '../fx';
import {Orbit, LiquidGlass, HeadlineStack} from '../effects';
import {Character} from '../Character';

const SERVICES = [
  {k: 'ui', t: 'UI/UX & Product', d: 'M4 20l4-1 11-11-3-3L5 16zM14 6l3 3'},
  {k: 'saas', t: 'SaaS & Dashboards', d: 'M4 5h16v14H4zM4 10h16M9 10v9'},
  {k: 'apps', t: 'Web & Mobile Apps', d: 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2'},
  {k: 'fullstack', t: 'Full-Stack Dev', d: 'M9 8l-5 4 5 4M15 8l5 4-5 4M13 5l-2 14'},
  {k: 'brandid', t: 'Brand Identity', d: 'M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.6l1.1-6L3.4 9.4l6-.8z'},
  {k: 'webflow', t: 'Webflow & Framer', d: 'M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'},
  {k: 'api', t: 'API Integrations', d: 'M8 8V4M16 8V4M6 8h12v4a6 6 0 0 1-12 0zM12 18v3'},
];

const Icon: React.FC<{d: string; on: boolean; size?: number}> = ({d, on, size = 64}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={on ? C.orange : C.white} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

// Part 7: services (Orbit + Liquid Glass)
export const S7: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cues = SERVICES.map((s) => useCue(s.k));
  const launch = useCue('launch');
  const toLaunch = prog(frame, launch - 8, 14);

  const visible = cues.map((c) => pop(frame, fps, c - 2, 12));

  return (
    <AbsoluteFill>
      <Sfx at={0} name="whoosh" volume={0.45} />
      {cues.map((c, i) => (
        <Sfx key={i} at={c} name="pop" volume={0.45} />
      ))}
      <Sfx at={launch - 4} name="whoosh" volume={0.4} />

      <div style={{position: 'absolute', top: 90, left: 0, right: 0, opacity: prog(frame, 0, 10)}}>
        <Txt size={34} weight={800} color={C.orange} style={{letterSpacing: 8}}>ONE TEAM. ONE ROOF.</Txt>
        <Txt size={74} weight={900}>DESIGN + CODE</Txt>
      </div>

      {/* ORBIT: service icons circle the character */}
      <AbsoluteFill style={{transform: 'translateY(-380px)', opacity: 1 - toLaunch}}>
        <Orbit
          rx={400}
          ry={110}
          speed={0.02}
          visible={visible}
          items={SERVICES.map((s, i) => (
            <LiquidGlass w={130} h={130} r={34} style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{width: 130, height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Icon d={s.d} on={frame >= cues[i] - 2} />
              </div>
            </LiquidGlass>
          ))}
          center={
            <Character
              size={420}
              poses={[
                {at: 0, pose: 'present'},
                {at: cues[2], pose: 'point'},
                {at: cues[5], pose: 'think'},
              ]}
              mood="happy"
            />
          }
        />
      </AbsoluteFill>

      {/* launch moment */}
      <div style={{position: 'absolute', top: 300, left: 0, right: 0, opacity: toLaunch}}>
        <HeadlineStack
          size={110}
          lines={[
            {t: 'IDEA', at: launch},
            {t: 'LAUNCH', at: launch + 10, color: C.orange},
            {t: 'SCALE', at: launch + 20},
          ]}
        />
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 20}}>
          <Character size={380} poses={[{at: 0, pose: 'cheer'}]} mood="wow" />
        </div>
      </div>

      {/* LIQUID GLASS service cards */}
      <div style={{position: 'absolute', top: 960, left: 50, right: 50, display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center', opacity: 1 - toLaunch}}>
        {SERVICES.map((s, i) => {
          const p = visible[i];
          const on = frame >= cues[i] - 2;
          return (
            <div key={s.k} style={{opacity: 0.2 + p * 0.8, transform: `scale(${0.85 + p * 0.15})`}}>
              <LiquidGlass
                w={475}
                h={104}
                r={28}
                style={{border: `2px solid ${on ? C.orange : 'rgba(255,255,255,0.3)'}`, boxShadow: on && frame < cues[i] + 20 ? '0 0 50px rgba(220,83,44,0.6)' : undefined}}
              >
                <div style={{height: 104, display: 'flex', alignItems: 'center', gap: 18, padding: '0 24px'}}>
                  <Icon d={s.d} on={on} size={48} />
                  <Txt size={34} weight={800} align="left">{s.t}</Txt>
                </div>
              </LiquidGlass>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};