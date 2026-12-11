import React, {useContext, useMemo} from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {C, H} from './theme';
import {FONT, TimelineCtx, CL} from './fx';

type Word = {t: string; s: number; e: number};
type Chunk = {start: number; end: number; words: Word[]};

const clean = (s: string) => s.replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();
const MAX = 3;

const makeChunks = (captions: {text: string; startMs: number; endMs: number}[]): Chunk[] => {
  const chunks: Chunk[] = [];
  for (const cap of captions) {
    const words = clean(cap.text).split(' ').filter(Boolean);
    if (!words.length) continue;
    const weights = words.map((w) => w.length + 2);
    const total = weights.reduce((a, b) => a + b, 0);
    const dur = cap.endMs - cap.startMs;
    let acc = 0;
    const timed: Word[] = words.map((w, i) => {
      const s = cap.startMs + (acc / total) * dur;
      acc += weights[i];
      return {t: w, s, e: cap.startMs + (acc / total) * dur};
    });
    let cur: Word[] = [];
    for (const w of timed) {
      cur.push(w);
      if (cur.length >= MAX || /[.,!?;:]$/.test(w.t)) {
        chunks.push({start: cur[0].s, end: cur[cur.length - 1].e, words: cur});
        cur = [];
      }
    }
    if (cur.length) chunks.push({start: cur[0].s, end: cur[cur.length - 1].e, words: cur});
  }
  return chunks;
};

const strip = (w: string) => w.replace(/[.,!?;:"]+$/g, '').replace(/^["]+/, '');
const KEY = /^(pixel|perfect|perfection|fresher|ux|ui|feedback|biggest|hire|think|thinking|codesign|forge|founder|users?|product|design|designer|saas)$/i;

export const Captions: React.FC = () => {
  const {captions} = useContext(TimelineCtx);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const chunks = useMemo(() => makeChunks(captions), [captions]);
  const ms = (frame / fps) * 1000;

  const idx = chunks.findIndex((c, i) => ms >= c.start - 40 && ms < Math.min(c.end + 250, chunks[i + 1]?.start ?? Infinity));
  if (idx < 0) return null;
  const chunk = chunks[idx];
  const age = (ms - chunk.start) / 1000;
  const enter = interpolate(age, [-0.04, 0.12], [0, 1], CL);

  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: H - 360, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: enter, transform: `translateY(${(1 - enter) * 18}px)`}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '8px 14px', maxWidth: 960}}>
        {chunk.words.map((w, i) => {
          const active = ms >= w.s && ms < w.e + 30;
          const spoken = ms >= w.s;
          const key = KEY.test(strip(w.t));
          const wp = interpolate((ms - w.s) / 1000, [0, 0.12], [0, 1], CL);
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 70,
                lineHeight: 1.1,
                padding: '4px 16px',
                borderRadius: 16,
                color: active ? '#0b0b0b' : spoken ? C.white : 'rgba(255,255,255,0.5)',
                background: active ? (key ? C.orange : '#ffe14d') : 'transparent',
                textTransform: 'uppercase',
                letterSpacing: -1,
                transform: `scale(${active ? 1 + 0.08 * wp : 1}) rotate(${active ? -1.5 : 0}deg)`,
                textShadow: active ? 'none' : '0 4px 0 rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.9)',
              }}
            >
              {strip(w.t)}
            </span>
          );
        })}
      </div>
    </div>
  );
};