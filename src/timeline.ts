import type {Caption} from '@remotion/captions';

/**
 * Every moment in the video is a "cue": a phrase of the voiceover.
 * When voiceover.srt exists, each cue is found in the SRT (in order) and the
 * video syncs to the real voice. If a phrase is not found, `def` (seconds) is used.
 * s1..s8 are the scene starts.
 */
export type CueDef = {key: string; match: string; def: number};

export const CUES: CueDef[] = [
  // Part 1: intro
  {key: 's1', match: 'your fresher designer just got rejected', def: 0},
  {key: 'reason', match: 'reason', def: 5},
  {key: 'misaligned', match: 'one misaligned button', def: 8},
  {key: 'brand', match: 'i m from', def: 11},
  // Part 2: thesis
  {key: 's2', match: 'a hundred percent pixel perfect', def: 16},
  {key: 'really', match: 'really', def: 20},
  {key: 'thesis', match: 'pixel perfection isn t the best way', def: 22},
  {key: 'think', match: 'think back', def: 28},
  {key: 'honest', match: 'be honest', def: 33},
  // Part 3: empathy
  {key: 's3', match: 'everyone starts messy', def: 36},
  {key: 'admire', match: 'even the designers', def: 40},
  // Part 4: seven points
  {key: 's4', match: 'so what should we actually look for', def: 45},
  {key: 'seven', match: 'seven things', def: 50},
  {key: 'p1', match: 'understand the problem', def: 55},
  {key: 'p2', match: 'think like the user', def: 59},
  {key: 'p3', match: 'logical', def: 63},
  {key: 'p4', match: 'visual hierarchy', def: 67},
  {key: 'p5', match: 'consistent', def: 71},
  {key: 'p6', match: 'explain their design decisions', def: 75},
  {key: 'p7', match: 'accept feedback', def: 79},
  {key: 'big7', match: 'that s the biggest one', def: 87},
  // Part 5: designer A vs B
  {key: 's5', match: 'detail matters', def: 91},
  {key: 'unreal', match: 'not realistic', def: 97},
  {key: 'designerA', match: 'designer a', def: 100},
  {key: 'designerB', match: 'designer b', def: 106},
  {key: 'hire', match: 'who would you hire', def: 115},
  // Part 6: founders bridge
  {key: 's6', match: 'here s the thing', def: 120},
  {key: 'founder', match: 'founder or business owner', def: 124},
  {key: 'users', match: 'users first', def: 130},
  {key: 'problem', match: 'problem first', def: 132},
  {key: 'pixels', match: 'then pixels', def: 134},
  {key: 'code', match: 'then code', def: 136},
  // Part 7: services
  {key: 's7', match: 'under one roof', def: 139},
  {key: 'ui', match: 'ui ux and product design', def: 143},
  {key: 'saas', match: 'saas platforms', def: 146},
  {key: 'apps', match: 'web and mobile apps', def: 148},
  {key: 'fullstack', match: 'full stack', def: 150},
  {key: 'brandid', match: 'brand identity', def: 153},
  {key: 'webflow', match: 'webflow', def: 155},
  {key: 'api', match: 'api integrations', def: 158},
  {key: 'launch', match: 'from the first idea', def: 160},
  // Part 8: outro
  {key: 's8', match: 'got an idea', def: 166},
  {key: 'book', match: 'strategy call', def: 170},
  {key: 'tell', match: 'tell us', def: 175},
  {key: 'tagline', match: 'design engineer innovate', def: 180},
];

export const SCENE_KEYS = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'] as const;

export const DEFAULT_TOTAL_SEC = 188;

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** One long normalised string + the estimated time (ms) of every character. */
const buildIndex = (captions: Caption[]) => {
  let text = '';
  const times: number[] = [];
  for (const c of captions) {
    const t = norm(c.text);
    if (!t) continue;
    const dur = Math.max(1, c.endMs - c.startMs);
    for (let i = 0; i < t.length; i++) {
      times.push(c.startMs + (i / t.length) * dur);
    }
    text += t;
    times.push(c.endMs);
    text += ' ';
  }
  return {text, times};
};

export const buildCues = (captions: Caption[], fps: number): Record<string, number> => {
  const out: Record<string, number> = {};
  if (captions.length === 0) {
    for (const c of CUES) out[c.key] = Math.round(c.def * fps);
    return out;
  }
  const {text, times} = buildIndex(captions);
  let fromMs = 0;
  for (const c of CUES) {
    const needle = norm(c.match);
    let startIdx = times.findIndex((t) => t >= fromMs);
    if (startIdx < 0) startIdx = text.length;
    const idx = text.indexOf(needle, startIdx);
    if (idx >= 0) {
      const ms = times[idx];
      out[c.key] = Math.round((ms / 1000) * fps);
      fromMs = ms + 50;
    } else {
      // not found: keep the default but never go backwards
      const prev = Math.round((fromMs / 1000) * fps);
      out[c.key] = Math.max(Math.round(c.def * fps), prev + 1);
    }
  }
  return out;
};

export const sceneRange = (cues: Record<string, number>, total: number, i: number) => {
  const start = cues[SCENE_KEYS[i]] ?? 0;
  const next = i + 1 < SCENE_KEYS.length ? cues[SCENE_KEYS[i + 1]] : total;
  return {start, dur: Math.max(30, next - start)};
};
