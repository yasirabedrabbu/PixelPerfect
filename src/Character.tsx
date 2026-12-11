import React from 'react';
import {interpolate, random} from 'remotion';
import {CL, EASE, useFrame} from './fx';

/**
 * Flat 2D designer character (waist up), built in SVG so every limb animates.
 * Style follows the reference: dark hair, white-rim glasses, blue tee, warm skin.
 * Arms: [shoulder, elbow] degrees, 0 = hanging down, + = outward, - = across body.
 */
export type Pose = 'rest' | 'type' | 'wave' | 'think' | 'point' | 'cheer' | 'shrug' | 'present';
export type Mood = 'happy' | 'sad' | 'neutral' | 'wow';

const POSES: Record<Pose, {l: [number, number]; r: [number, number]}> = {
  rest: {l: [8, -6], r: [8, -6]},
  type: {l: [-18, -78], r: [-18, -78]},
  wave: {l: [8, -6], r: [150, 35]},
  think: {l: [-15, -70], r: [-28, -138]},
  point: {l: [8, -6], r: [96, 4]},
  cheer: {l: [158, -15], r: [158, -15]},
  shrug: {l: [48, -118], r: [48, -118]},
  present: {l: [8, -6], r: [62, -48]},
};

const SKIN = '#F2B79A';
const SKIN_SH = '#D9967A';
const HAIR_DEF = '#141821';
const SHIRT_DEF = '#3F7CC4';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Arm: React.FC<{sx: number; sy: number; s: number; e: number; mirror?: boolean; SHIRT: string}> = ({sx, sy, s, e, mirror, SHIRT}) => {
  const k = mirror ? -1 : 1;
  return (
    <g transform={`rotate(${k * s} ${sx} ${sy})`}>
      <rect x={sx - 19} y={sy - 6} width={38} height={104} rx={19} fill={SKIN} />
      <rect x={sx - 24} y={sy - 18} width={48} height={62} rx={22} fill={SHIRT} />
      <g transform={`rotate(${k * e} ${sx} ${sy + 92})`}>
        <rect x={sx - 17} y={sy + 80} width={34} height={92} rx={17} fill={SKIN} />
        <ellipse cx={sx} cy={sy + 176} rx={22} ry={20} fill={SKIN} />
        <rect x={sx - 17} y={sy + 80} width={10} height={80} rx={5} fill={SKIN_SH} opacity={0.35} />
      </g>
    </g>
  );
};

export const Character: React.FC<{
  size?: number;
  /** pose timeline in scene frames: [{at, pose}] (first entry is the start pose) */
  poses?: {at: number; pose: Pose}[];
  mood?: Mood;
  look?: number; // -1 left .. 1 right
  glow?: string; // screen light on the face
  seed?: string;
  shirt?: string;
  hair?: string;
}> = ({shirt = SHIRT_DEF, hair = HAIR_DEF, size = 600, poses = [{at: 0, pose: 'rest'}], mood = 'happy', look = 0, glow, seed = 'c'}) => {
  const f = useFrame();
  const SHIRT = shirt;
  const SHIRT_SH = 'rgba(0,0,0,0.22)';
  const HAIR = hair;

  // pose blend
  let cur = poses[0];
  let prev = poses[0];
  for (const p of poses) {
    if (f >= p.at) {
      prev = cur;
      cur = p;
    }
  }
  const t = interpolate(f, [cur.at, cur.at + 9], [0, 1], {...CL, easing: EASE});
  const A = POSES[prev.pose];
  const B = POSES[cur.pose];
  let l: [number, number] = [lerp(A.l[0], B.l[0], t), lerp(A.l[1], B.l[1], t)];
  let r: [number, number] = [lerp(A.r[0], B.r[0], t), lerp(A.r[1], B.r[1], t)];

  // idle life
  if (cur.pose === 'type' && t > 0.9) {
    l = [l[0], l[1] + Math.sin(f * 1.3) * 6];
    r = [r[0], r[1] + Math.sin(f * 1.3 + 2) * 6];
  }
  if (cur.pose === 'wave') r = [r[0], r[1] + Math.sin(f / 3) * 22 * t];
  if (cur.pose === 'cheer') {
    l = [l[0] + Math.sin(f / 4) * 6, l[1]];
    r = [r[0] + Math.sin(f / 4 + 1) * 6, r[1]];
  }
  const breathe = Math.sin(f / 18) * 3;
  const bob = cur.pose === 'cheer' ? Math.abs(Math.sin(f / 5)) * -12 : 0;
  const tilt = Math.sin(f / 40) * 2.5 + look * 6 + (cur.pose === 'think' ? 7 : 0) + (cur.pose === 'shrug' ? -6 : 0);
  const blinkPhase = (f + random(seed) * 90) % 110;
  const blink = blinkPhase < 4 ? 0.12 : 1;
  const eyeX = look * 6;

  const mouth =
    mood === 'sad' ? (
      <path d="M186 238 Q200 228 214 238" stroke="#7a3b2e" strokeWidth={5} fill="none" strokeLinecap="round" />
    ) : mood === 'wow' ? (
      <ellipse cx={200} cy={236} rx={9} ry={12} fill="#7a3b2e" />
    ) : mood === 'neutral' ? (
      <path d="M188 234 L212 234" stroke="#7a3b2e" strokeWidth={5} strokeLinecap="round" />
    ) : (
      <path d="M182 228 Q200 248 218 228" stroke="#7a3b2e" strokeWidth={5} fill="none" strokeLinecap="round" />
    );
  const brow = mood === 'sad' ? 6 : mood === 'wow' ? -8 : 0;

  return (
    <svg width={size} height={size * 1.3} viewBox="0 0 400 520" style={{overflow: 'visible'}}>
      <g transform={`translate(0 ${bob})`}>
        {/* torso */}
        <path
          d={`M110 ${352 + breathe} Q112 ${300 + breathe} 160 ${296 + breathe} L240 ${296 + breathe} Q288 ${300 + breathe} 290 ${352 + breathe} L298 540 L102 540 Z`}
          fill={SHIRT}
        />
        <path d={`M200 ${296 + breathe} L240 ${296 + breathe} Q288 ${300 + breathe} 290 ${352 + breathe} L298 540 L200 540 Z`} fill={SHIRT_SH} />
        <rect x={180} y={262} width={40} height={44} rx={12} fill={SKIN_SH} />
        <path d={`M172 ${298 + breathe} Q200 ${322 + breathe} 228 ${298 + breathe}`} stroke={SHIRT_SH} strokeWidth={7} fill="none" />

        {/* arms (in front of torso) */}
        <Arm sx={132} sy={322 + breathe} s={l[0]} e={l[1]} SHIRT={SHIRT} />
        <g transform="translate(400 0) scale(-1 1)">
          <Arm sx={132} sy={322 + breathe} s={r[0]} e={r[1]} SHIRT={SHIRT} />
        </g>
        {/* head */}
        <g transform={`rotate(${tilt} 200 260)`}>
          <ellipse cx={122} cy={196} rx={14} ry={20} fill={SKIN} />
          <ellipse cx={278} cy={196} rx={14} ry={20} fill={SKIN} />
          <rect x={124} y={110} width={152} height={168} rx={70} fill={SKIN} />
          <path d="M276 150 Q282 240 230 276 L270 276 Q286 230 276 150Z" fill={SKIN_SH} opacity={0.35} />
          {/* hair */}
          <path
            d="M118 182 Q104 96 170 78 Q190 56 232 70 Q262 62 270 88 Q300 104 284 184 Q276 140 250 128 Q214 140 168 124 Q138 136 132 186 Z"
            fill={HAIR}
          />
          <path d="M232 70 Q248 52 262 66" stroke={HAIR} strokeWidth={8} fill="none" strokeLinecap="round" />
          {/* brows */}
          <rect x={150} y={158 + brow} width={36} height={7} rx={3.5} fill={HAIR} transform={`rotate(${mood === 'sad' ? -8 : 0} 168 160)`} />
          <rect x={214} y={158 + brow} width={36} height={7} rx={3.5} fill={HAIR} transform={`rotate(${mood === 'sad' ? 8 : 0} 232 160)`} />
          {/* eyes */}
          <g transform={`translate(${eyeX} 0)`}>
            <ellipse cx={168} cy={190} rx={7} ry={8 * blink} fill={HAIR} />
            <ellipse cx={232} cy={190} rx={7} ry={8 * blink} fill={HAIR} />
          </g>
          {/* glasses */}
          <rect x={140} y={170} width={54} height={42} rx={12} fill="rgba(255,255,255,0.08)" stroke="#F4F6FA" strokeWidth={5} />
          <rect x={206} y={170} width={54} height={42} rx={12} fill="rgba(255,255,255,0.08)" stroke="#F4F6FA" strokeWidth={5} />
          <path d="M194 186 L206 186 M140 184 L124 180 M260 184 L276 180" stroke="#F4F6FA" strokeWidth={5} strokeLinecap="round" />
          <path d="M200 196 Q196 212 204 214" stroke={SKIN_SH} strokeWidth={4} fill="none" strokeLinecap="round" />
          {mouth}
        </g>
        {glow ? <ellipse cx={200} cy={300} rx={190} ry={260} fill={glow} opacity={0.18} style={{mixBlendMode: 'screen'}} /> : null}
      </g>
    </svg>
  );
};

/** Desk + laptop in front of the character (front view), screen lights the face. */
export const Desk: React.FC<{w?: number; screen?: React.ReactNode; logo?: boolean}> = ({w = 900, screen, logo = true}) => {
  const f = useFrame();
  return (
    <div style={{position: 'relative', width: w, height: 300}}>
      <div style={{position: 'absolute', left: (w - 520) / 2, top: 0, width: 520, height: 230, borderRadius: '22px 22px 6px 6px', background: 'linear-gradient(180deg,#2a3140,#1b212c)', boxShadow: '0 -10px 60px rgba(220,83,44,0.25)', overflow: 'hidden'}}>
        {screen}
        {logo ? <div style={{position: 'absolute', left: '50%', top: '50%', width: 34, height: 34, marginLeft: -17, marginTop: -17, borderRadius: 10, background: 'rgba(255,255,255,0.18)', opacity: 0.6 + Math.sin(f / 20) * 0.2}} /> : null}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 230, height: 70, borderRadius: 14, background: 'linear-gradient(180deg,#3a4252,#232935)'}} />
    </div>
  );
};