import React from 'react';
import {Composition, staticFile} from 'remotion';
import type {CalculateMetadataFunction} from 'remotion';
import {parseSrt} from '@remotion/captions';
import type {Caption} from '@remotion/captions';
import {getAudioDurationInSeconds} from '@remotion/media-utils';
import {FPS, H, W} from './theme';
import {Video} from './Video';
import type {Timeline} from './fx';
import {DEFAULT_TOTAL_SEC, buildCues} from './timeline';

type Props = {timeline: Timeline};

const defaultTimeline: Timeline = {
  cues: buildCues([], FPS),
  captions: [],
  total: DEFAULT_TOTAL_SEC * FPS,
  hasAudio: false,
};

const exists = async (path: string) => {
  try {
    const r = await fetch(staticFile(path), {method: 'HEAD'});
    return r.ok;
  } catch {
    return false;
  }
};

const calculateMetadata: CalculateMetadataFunction<Props> = async () => {
  let captions: Caption[] = [];
  if (await exists('voice/voiceover.srt')) {
    try {
      const text = await (await fetch(staticFile('voice/voiceover.srt'))).text();
      captions = parseSrt({input: text}).captions;
    } catch {
      captions = [];
    }
  }

  const hasAudio = await exists('voice/voiceover.mp3');
  let audioSec = 0;
  if (hasAudio) {
    try {
      audioSec = await getAudioDurationInSeconds(staticFile('voice/voiceover.mp3'));
    } catch {
      audioSec = 0;
    }
  }

  const lastCap = captions.length ? captions[captions.length - 1].endMs / 1000 : 0;
  const voiceSec = Math.max(audioSec, lastCap);
  const totalSec = voiceSec > 0 ? voiceSec + 3 : DEFAULT_TOTAL_SEC;
  const total = Math.ceil(totalSec * FPS);

  return {
    durationInFrames: total,
    props: {timeline: {cues: buildCues(captions, FPS), captions, total, hasAudio}},
  };
};

export const Root: React.FC = () => (
  <Composition
    id="PixelPerfect"
    component={Video}
    durationInFrames={defaultTimeline.total}
    fps={FPS}
    width={W}
    height={H}
    defaultProps={{timeline: defaultTimeline}}
    calculateMetadata={calculateMetadata}
  />
);
