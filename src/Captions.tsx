import React, {useContext, useMemo} from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {C, H} from './theme';
import {FONT, TimelineCtx, CL} from './fx';

type Chunk = {start: number; end: number; words: {t: string; s: number; e: number}[]};

const clean = (s: string) => s.replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();

/** SRT cues -> chunks of up to 4 words, with word times estimated by word length. */
const makeChunks = (captions: {text: string; startMs: number; endMs: number}[]): Chunk[] => {
  const chunks: Chunk[] = [];
  for (const cap of captions) {
    const words = clean(cap.text).split(' ').filter(Boolean);
    if (!words.length) continue;
    const weights = words.map((w) => w.length + 1.5);
    const total = weights.reduce((a, b) => a + b, 0);
    const dur = cap.endMs - cap.startMs;
    let acc = 0;
    const timed = words.map((w, i) => {
      const s = cap.startMs + (acc / total) * dur;
      acc += weights[i];
      const e = cap.startMs + (acc / total) * dur;
      return {t: w, s, e};
    });
    for (let i = 0; i < timed.length; i += 4) {
      const part = timed.slice(i, i + 4);
      chunks.push({start: part[0].s, end: part[part.length - 1].e, words: part});
    }
  }
  return chunks;
};

const strip = (w: string) => w.replace(/[.,!?;:]+$/g, '');
const KEY = /^(pixel|perfect|perfection|fresher|ux|ui|feedback|biggest|hire|think|thinking|codesign|forge|founder|users?|product|design|designer)$/i;

export const Captions: React.FC = () => {
  const {captions} = useContext(TimelineCtx);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const chunks = useMemo(() => makeChunks(captions), [captions]);
  const ms = (frame / fps) * 1000;

  const idx = chunks.findIndex((c, i) => ms >= c.start - 60 && ms < Math.max(c.end, (chunks[i + 1]?.start ?? c.end) - 40) + 120);
  if (idx < 0) return null;
  const chunk = chunks[idx];
  const age = (ms - chunk.start) / 1000;
  const enter = interpolate(age, [-0.05, 0.1], [0, 1], CL);

  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        right: 40,
        top: H - 400,
        height: 260,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: enter,
        transform: `translateY(${(1 - enter) * 24}px) scale(${0.96 + enter * 0.04})`,
      }}
    >
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 22px', maxWidth: 1000}}>
        {chunk.words.map((w, i) => {
          const active = ms >= w.s && ms < w.e + 30;
          const spoken = ms >= w.s;
          const key = KEY.test(strip(w.t));
          const color = active ? (key ? C.orange : '#ffe14d') : spoken ? C.white : 'rgba(255,255,255,0.45)';
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 84,
                lineHeight: 1.12,
                color,
                textTransform: 'uppercase',
                letterSpacing: -1,
                transform: `scale(${active ? 1.08 : 1})`,
                textShadow: '0 4px 0 rgba(0,0,0,0.9), 0 0 30px rgba(0,0,0,0.9)',
                WebkitTextStroke: '2px rgba(0,0,0,0.55)',
                paintOrder: 'stroke fill',
              }}
            >
              {w.t}
            </span>
          );
        })}
      </div>
    </div>
  );
};
