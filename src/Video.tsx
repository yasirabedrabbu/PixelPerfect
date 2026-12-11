import React from 'react';
import {AbsoluteFill, Sequence, interpolate, random, useCurrentFrame, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {C} from './theme';
import {CL, Finish, SceneStartCtx, Stage, TimelineCtx, prog} from './fx';
import type {Timeline} from './fx';
import {Captions} from './Captions';
import {SCENE_KEYS, sceneRange} from './timeline';
import {S1} from './scenes/S1';
import {S2} from './scenes/S2';
import {S3} from './scenes/S3';
import {S4} from './scenes/S4';
import {S5} from './scenes/S5';
import {S6} from './scenes/S6';
import {S7} from './scenes/S7';
import {S8} from './scenes/S8';

const SCENES = [S1, S2, S3, S4, S5, S6, S7, S8];
const OVERLAP = 10;

/** Scene entrance: whip, zoom, glitch or fade, depending on the scene. */
const Entrance: React.FC<{i: number; children: React.ReactNode}> = ({i, children}) => {
  const frame = useCurrentFrame();
  if (i === 0) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = prog(frame, 0, OVERLAP + 4);
  const kind = ['', 'glitch', 'whip', 'zoom', 'whip', 'zoom', 'whip', 'fade'][i];
  let style: React.CSSProperties = {opacity: p};
  if (kind === 'whip') style = {opacity: p, transform: `translateX(${(1 - p) * 220}px)`, filter: `blur(${(1 - p) * 14}px)`};
  if (kind === 'zoom') style = {opacity: p, transform: `scale(${1.25 - p * 0.25})`, filter: `blur(${(1 - p) * 10}px)`};
  if (kind === 'glitch') {
    const g = frame < OVERLAP ? (random(`g${frame}`) - 0.5) * 60 * (1 - p) : 0;
    style = {opacity: Math.max(p, 0.4), transform: `translateX(${g}px)`};
  }
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

export const Video: React.FC<{timeline: Timeline}> = ({timeline}) => {
  const frame = useCurrentFrame();
  const {cues, total, hasAudio} = timeline;
  const progress = interpolate(frame, [0, Math.max(1, total)], [0, 100], CL);

  return (
    <TimelineCtx.Provider value={timeline}>
      <AbsoluteFill style={{background: C.bg}}>
        <Stage />

        {SCENES.map((Scene, i) => {
          const {start, dur} = sceneRange(cues, total, i);
          const extra = i < SCENES.length - 1 ? OVERLAP : 0;
          return (
            <Sequence key={SCENE_KEYS[i]} from={start} durationInFrames={dur + extra} name={SCENE_KEYS[i]}>
              <SceneStartCtx.Provider value={start}>
                <Entrance i={i}>
                  <Scene />
                </Entrance>
              </SceneStartCtx.Provider>
            </Sequence>
          );
        })}

        <Captions />

        {/* progress bar */}
        <div style={{position: 'absolute', top: 0, left: 0, height: 8, width: `${progress}%`, background: C.orange, boxShadow: '0 0 20px rgba(220,83,44,0.9)'}} />

        <Finish />
        {hasAudio ? <Audio src={staticFile('voice/voiceover.mp3')} volume={1} /> : null}
      </AbsoluteFill>
    </TimelineCtx.Provider>
  );
};
