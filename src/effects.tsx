import React from 'react';
import {AbsoluteFill, interpolate, random, spring} from 'remotion';
import {C} from './theme';
import {CL, EASE, FONT, Txt, pop, prog, useFrame} from './fx';

const FPS = 30; // design units
type K = {children?: React.ReactNode};

/* 1. ORBIT EFFECT: items circle a centre with depth (scale + opacity + z-order). */
export const Orbit: React.FC<{items: React.ReactNode[]; rx: number; ry: number; speed?: number; center: React.ReactNode; visible?: number[]}> = ({items, rx, ry, speed = 0.012, center, visible}) => {
  const f = useFrame();
  const placed = items.map((node, i) => {
    const a = f * speed + (i / items.length) * Math.PI * 2;
    const z = Math.sin(a);
    return {node, i, x: Math.cos(a) * rx, y: z * ry, z};
  });
  const back = placed.filter((p) => p.z < 0);
  const front = placed.filter((p) => p.z >= 0);
  const draw = (p: (typeof placed)[0]) => {
    const v = visible ? visible[p.i] : 1;
    return (
      <div key={p.i} style={{position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%,-50%) translate(${p.x}px, ${p.y}px) scale(${(0.72 + (p.z + 1) * 0.2) * (0.4 + v * 0.6)})`, opacity: (0.45 + (p.z + 1) * 0.275) * v, filter: `blur(${p.z < 0 ? (-p.z) * 3 : 0}px)`}}>
        {p.node}
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <svg width="100%" height="100%" style={{position: 'absolute'}} viewBox="-540 -960 1080 1920">
        <ellipse cx={0} cy={0} rx={rx} ry={ry} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={2} strokeDasharray="6 14" />
      </svg>
      {back.map(draw)}
      <div style={{position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)'}}>{center}</div>
      {front.map(draw)}
    </AbsoluteFill>
  );
};

/* 2. CHAT TAKEOVER: bubbles stack up and push older ones off screen. */
export const ChatTakeover: React.FC<{msgs: {t: string; at: number; me?: boolean}[]; bottom?: number}> = ({msgs, bottom = 560}) => {
  const f = useFrame();
  const shown = msgs.filter((m) => f >= m.at);
  const typing = msgs.find((m) => f >= m.at - 14 && f < m.at);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 60, right: 60, bottom, display: 'flex', flexDirection: 'column', gap: 26}}>
        {shown.map((m, i) => {
          const p = pop(f, FPS, m.at, 12);
          return (
            <div key={i} style={{alignSelf: m.me ? 'flex-end' : 'flex-start', maxWidth: 760, padding: '30px 40px', borderRadius: 40, borderBottomRightRadius: m.me ? 10 : 40, borderBottomLeftRadius: m.me ? 40 : 10, background: m.me ? C.orange : 'rgba(255,255,255,0.1)', border: m.me ? 'none' : `2px solid ${C.line}`, transform: `scale(${0.6 + p * 0.4}) translateY(${(1 - p) * 60}px)`, transformOrigin: m.me ? 'right bottom' : 'left bottom', opacity: p}}>
              <Txt size={58} weight={700} align="left">{m.t}</Txt>
            </div>
          );
        })}
        {typing ? (
          <div style={{alignSelf: typing.me ? 'flex-end' : 'flex-start', display: 'flex', gap: 12, padding: '28px 36px', borderRadius: 40, background: 'rgba(255,255,255,0.1)'}}>
            {[0, 1, 2].map((d) => (
              <div key={d} style={{width: 18, height: 18, borderRadius: 9, background: C.white, opacity: 0.4 + 0.6 * Math.abs(Math.sin(f / 4 + d))}} />
            ))}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/* 3. FRAME ESCAPE: content clipped in a card, then the top breaks out past the frame edge. */
export const FrameEscape: React.FC<{at: number; w: number; h: number; children: React.ReactNode; frameColor?: string}> = ({at, w, h, children, frameColor = C.white}) => {
  const f = useFrame();
  const p = spring({frame: f - at, fps: FPS, config: {damping: 10, stiffness: 120}});
  const lift = p * 260;
  const content = <div style={{position: 'absolute', left: 0, right: 0, bottom: -60, display: 'flex', justifyContent: 'center', transform: `translateY(${-lift}px)`}}>{children}</div>;
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 36, overflow: 'hidden', background: 'linear-gradient(160deg,#1f2633,#121722)'}}>{content}</div>
      <div style={{position: 'absolute', inset: 0, borderRadius: 36, border: `8px solid ${frameColor}`, pointerEvents: 'none'}} />
      {/* the part that escapes: same content, unclipped, only visible above the frame top */}
      <div style={{position: 'absolute', left: 0, right: 0, top: -700, height: 700 + 8, overflow: 'hidden', opacity: f >= at ? 1 : 0}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 700, height: h}}>{content}</div>
      </div>
    </div>
  );
};

/* 4. SNAP ZOOM: punchy spring zoom to a focal point. */
export const SnapZoom: React.FC<K & {at: number; to: number; ox?: string; oy?: string; out?: number}> = ({at, to, ox = '50%', oy = '50%', out, children}) => {
  const f = useFrame();
  const p = spring({frame: f - at, fps: FPS, config: {damping: 14, stiffness: 260, mass: 0.5}});
  const back = out !== undefined ? spring({frame: f - out, fps: FPS, config: {damping: 16, stiffness: 220}}) : 0;
  const s = 1 + (to - 1) * p * (1 - back);
  const blur = Math.abs(p - (f > at ? 1 : 0)) * 8;
  return <AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: `${ox} ${oy}`, filter: `blur(${f >= at ? blur : 0}px)`}}>{children}</AbsoluteFill>;
};

/* 5. CHECKLIST POP */
export const CheckItem: React.FC<{at: number; i: number; label: string; active: boolean}> = ({at, i, label, active}) => {
  const f = useFrame();
  const s = pop(f, FPS, at, 11);
  const tick = prog(f, at + 6, 10);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 26, padding: '22px 28px', borderRadius: 24, background: active ? 'rgba(220,83,44,0.16)' : 'rgba(255,255,255,0.05)', border: `2px solid ${active ? C.orange : C.line}`, opacity: Math.min(1, s * 1.5), transform: `translateX(${(1 - s) * -120}px) scale(${0.85 + s * 0.15})`}}>
      <div style={{width: 64, height: 64, borderRadius: 18, background: tick > 0.01 ? C.green : 'transparent', border: `3px solid ${tick > 0.01 ? C.green : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + Math.sin(tick * Math.PI) * 0.3})`}}>
        <svg width={38} height={38} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="#0b0f17" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={24} strokeDashoffset={24 * (1 - tick)} /></svg>
      </div>
      <Txt size={30} weight={800} color={C.dim} style={{width: 60}}>{String(i + 1).padStart(2, '0')}</Txt>
      <Txt size={44} weight={700} align="left">{label}</Txt>
    </div>
  );
};

/* 6. HEADLINE STACK: lines slam in one by one, alternating direction. */
export const HeadlineStack: React.FC<{lines: {t: string; at: number; color?: string}[]; size: number; align?: 'left' | 'center'}> = ({lines, size, align = 'center'}) => {
  const f = useFrame();
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: align === 'left' ? 'flex-start' : 'center', gap: 4}}>
      {lines.map((l, i) => {
        const p = spring({frame: f - l.at, fps: FPS, config: {damping: 13, stiffness: 210, mass: 0.6}});
        const dir = i % 2 ? 1 : -1;
        return (
          <div key={i} style={{overflow: 'hidden', padding: '0 10px'}}>
            <div style={{transform: `translate(${(1 - p) * 160 * dir}px, ${(1 - p) * 90}px) skewX(${(1 - p) * -12 * dir}deg)`, opacity: Math.min(1, p * 2)}}>
              <Txt size={size} weight={900} color={l.color ?? C.white} align={align}>{l.t}</Txt>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* 7. ZOOM PORTAL: circular window opens from a point and swallows the screen. */
export const ZoomPortal: React.FC<K & {at: number; x?: number; y?: number; dur?: number}> = ({at, x = 540, y = 960, dur = 22, children}) => {
  const f = useFrame();
  const p = interpolate(f, [at, at + dur], [0, 1], {...CL, easing: EASE});
  if (f < at) return null;
  const r = p * 2300;
  return (
    <AbsoluteFill style={{clipPath: `circle(${r}px at ${x}px ${y}px)`}}>
      <AbsoluteFill style={{transform: `scale(${1.5 - p * 0.5})`, transformOrigin: `${x}px ${y}px`}}>{children}</AbsoluteFill>
      <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', boxShadow: `inset 0 0 0 ${10 * (1 - p)}px ${C.orange}`}} />
    </AbsoluteFill>
  );
};

/* 8. GROWTH CURVE: line draws, dot rides it, counter climbs. */
export const GrowthCurve: React.FC<{p: number; labels: {t: string; at: number}[]; w?: number; h?: number}> = ({p, labels, w = 900, h = 560}) => {
  const f = useFrame();
  const pts = [[0, 0.92], [0.2, 0.8], [0.4, 0.66], [0.6, 0.44], [0.8, 0.26], [1, 0.06]];
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x * w} ${y * h}`).join(' ');
  const L = 1600;
  const seg = Math.min(pts.length - 2, Math.floor(p * (pts.length - 1)));
  const lt = p * (pts.length - 1) - seg;
  const dx = (pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * lt) * w;
  const dy = (pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * lt) * h;
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <svg width={w} height={h} style={{overflow: 'visible', position: 'absolute'}}>
        <defs>
          <linearGradient id="gc" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={C.orange} stopOpacity={0.45} /><stop offset="1" stopColor={C.orange} stopOpacity={0} /></linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((g) => <line key={g} x1={0} x2={w} y1={g * h} y2={g * h} stroke="rgba(255,255,255,0.08)" strokeWidth={2} />)}
        <path d={`${d} L${w} ${h} L0 ${h}Z`} fill="url(#gc)" opacity={p} />
        <path d={d} fill="none" stroke={C.orange} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
        <circle cx={dx} cy={dy} r={18 + Math.sin(f / 4) * 3} fill={C.white} stroke={C.orange} strokeWidth={8} />
      </svg>
      {labels.map((l, i) => {
        const s = pop(f, FPS, l.at, 12);
        const [x, y] = pts[i + 1];
        return (
          <div key={i} style={{position: 'absolute', left: x * w - 120, top: y * h - 92, width: 240, opacity: Math.min(1, s * 1.4), transform: `scale(${s})`}}>
            <div style={{background: C.white, borderRadius: 16, padding: '10px 0'}}><Txt size={30} weight={900} color="#0b0f17">{l.t}</Txt></div>
          </div>
        );
      })}
    </div>
  );
};

/* 9. STUDIO REVEAL: lights snap on, spotlight cone opens over the subject. */
export const StudioReveal: React.FC<{at: number; x?: number; y?: number}> = ({at, x = 540, y = 900}) => {
  const f = useFrame();
  const p = interpolate(f, [at, at + 26], [0, 1], {...CL, easing: EASE});
  const flick = f < at + 8 && random(`st${Math.floor(f)}`) > 0.5 ? 0.6 : 1;
  const r = 120 + p * 1500;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at ${x}px ${y}px, transparent ${r * 0.55}px, rgba(4,6,10,${0.96 * flick}) ${r}px)`}} />
      <AbsoluteFill style={{opacity: (1 - p) * 0.8, background: `conic-gradient(from 160deg at ${x}px -100px, transparent 0deg, rgba(255,230,200,0.22) 12deg, transparent 26deg)`}} />
    </AbsoluteFill>
  );
};

/* 10. B-ROLL OVERLAY: picture-in-picture clip card with REC + timecode. */
export const BrollOverlay: React.FC<K & {at: number; w: number; h: number; label?: string}> = ({at, w, h, label = 'B-ROLL', children}) => {
  const f = useFrame();
  const s = pop(f, FPS, at, 13);
  const sec = Math.max(0, f - at) / FPS;
  return (
    <div style={{width: w, height: h, borderRadius: 26, overflow: 'hidden', position: 'relative', border: `4px solid rgba(255,255,255,0.9)`, boxShadow: '0 30px 80px rgba(0,0,0,0.6)', opacity: Math.min(1, s * 1.5), transform: `scale(${0.5 + s * 0.5}) rotate(${(1 - s) * 8 - 3}deg)`}}>
      {children}
      <div style={{position: 'absolute', top: 14, left: 16, display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(0,0,0,0.55)', borderRadius: 10, padding: '6px 12px'}}>
        <div style={{width: 14, height: 14, borderRadius: 7, background: '#ff3b30', opacity: Math.floor(f / 10) % 2 ? 1 : 0.3}} />
        <span style={{fontFamily: FONT, fontSize: 20, fontWeight: 700, color: C.white}}>{label} 00:0{Math.floor(sec)}:{String(Math.floor((sec % 1) * 30)).padStart(2, '0')}</span>
      </div>
    </div>
  );
};

/* 11. PAPER CUTOUT: torn-paper card, stop-motion jitter at 10fps. */
export const PaperCutout: React.FC<K & {at: number; rot?: number; w: number; h: number; color?: string; seed?: string}> = ({at, rot = 0, w, h, color = '#F5F0E6', seed = 'p', children}) => {
  const f = useFrame();
  const step = Math.floor(f / 3);
  const jx = (random(`${seed}x${step}`) - 0.5) * 4;
  const jr = (random(`${seed}r${step}`) - 0.5) * 1.6;
  const s = pop(Math.floor(f / 3) * 3, FPS, at, 10);
  const edge = new Array(14).fill(0).map((_, i) => `${(i / 13) * 100}% ${random(`${seed}e${i}`) * 3}%`).join(',');
  const edgeB = new Array(14).fill(0).map((_, i) => `${100 - (i / 13) * 100}% ${97 + random(`${seed}b${i}`) * 3}%`).join(',');
  return (
    <div style={{width: w, height: h, transform: `translate(${jx}px, ${(1 - s) * 600}px) rotate(${rot + jr + (1 - s) * 25}deg)`, filter: 'drop-shadow(0 18px 18px rgba(0,0,0,0.5))', opacity: f >= at ? 1 : 0}}>
      <div style={{width: '100%', height: '100%', background: color, clipPath: `polygon(${edge},${edgeB})`, position: 'relative', overflow: 'hidden', backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.03) 0 2px, transparent 2px 5px)'}}>{children}</div>
    </div>
  );
};

/* 12. DOLLY ZOOM: subject stays the same size while the world behind stretches. */
export const DollyZoom: React.FC<{p: number; subject: React.ReactNode}> = ({p, subject}) => {
  const bg = 1 + p * 1.4;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${bg})`, transformOrigin: '50% 45%'}}>
        <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
          {new Array(18).fill(0).map((_, i) => {
            const a = (i / 18) * Math.PI * 2;
            return <line key={i} x1={540} y1={860} x2={540 + Math.cos(a) * 1600} y2={860 + Math.sin(a) * 1600} stroke="rgba(255,255,255,0.09)" strokeWidth={3} />;
          })}
          {[1, 2, 3, 4, 5].map((k) => <rect key={k} x={540 - k * 110} y={860 - k * 170} width={k * 220} height={k * 340} fill="none" stroke="rgba(220,83,44,0.22)" strokeWidth={3} />)}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${1 / (1 + p * 0.08)})`}}>{subject}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/* 13. MAGAZINE COVER */
export const MagazineCover: React.FC<K & {at: number; title: string; lines: string[]}> = ({at, title, lines, children}) => {
  const f = useFrame();
  const s = spring({frame: f - at, fps: FPS, config: {damping: 14, stiffness: 120}});
  return (
    <div style={{width: 820, height: 1100, background: 'linear-gradient(170deg,#F7EDE2,#EFD9C6)', borderRadius: 10, position: 'relative', overflow: 'hidden', boxShadow: '0 40px 100px rgba(0,0,0,0.7)', transform: `perspective(1800px) rotateY(${(1 - s) * -70}deg) rotateZ(${(1 - s) * 6 - 2}deg) scale(${0.7 + s * 0.3})`, opacity: Math.min(1, s * 2)}}>
      <div style={{position: 'absolute', top: 24, left: 0, right: 0, fontFamily: FONT, fontWeight: 900, fontSize: 170, letterSpacing: -8, color: C.red, textAlign: 'center', lineHeight: 1}}>{title}</div>
      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>{children}</div>
      <div style={{position: 'absolute', left: 36, top: 240, width: 300, display: 'flex', flexDirection: 'column', gap: 22}}>
        {lines.map((l, i) => (
          <div key={i} style={{opacity: prog(f, at + 12 + i * 5, 8), transform: `translateX(${(1 - prog(f, at + 12 + i * 5, 8)) * -40}px)`}}>
            <Txt size={36} weight={900} color="#14171f" align="left">{l}</Txt>
            <div style={{width: 60, height: 6, background: C.red, marginTop: 8}} />
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', right: 30, bottom: 30, width: 120, height: 70, background: '#fff', display: 'flex', gap: 3, padding: 8}}>
        {new Array(16).fill(0).map((_, i) => <div key={i} style={{flex: random(`bc${i}`) > 0.5 ? 2 : 1, background: '#000'}} />)}
      </div>
    </div>
  );
};

/* 14. LIQUID GLASS: frosted, refractive card with a moving specular highlight. */
export const LiquidGlass: React.FC<K & {w?: number | string; h?: number | string; r?: number; style?: React.CSSProperties}> = ({w, h, r = 36, style, children}) => {
  const f = useFrame();
  const sx = 50 + Math.sin(f / 30) * 40;
  return (
    <div style={{width: w, height: h, borderRadius: r, position: 'relative', overflow: 'hidden', backdropFilter: 'blur(28px) saturate(170%)', WebkitBackdropFilter: 'blur(28px) saturate(170%)', background: 'linear-gradient(135deg, rgba(255,255,255,0.22), rgba(255,255,255,0.06))', border: '2px solid rgba(255,255,255,0.35)', boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.5), inset 0 -10px 30px rgba(255,255,255,0.06), 0 24px 60px rgba(0,0,0,0.45)', ...style}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(400px 160px at ${sx}% -10%, rgba(255,255,255,0.45), transparent 60%)`, pointerEvents: 'none'}} />
      <div style={{position: 'relative'}}>{children}</div>
    </div>
  );
};

/* 15. ZOOM THROUGH CUT: camera flies through a point into the next shot. */
export const ZoomThrough: React.FC<{at: number; dur?: number; ox?: string; oy?: string; from: React.ReactNode; to: React.ReactNode}> = ({at, dur = 14, ox = '50%', oy = '50%', from, to}) => {
  const f = useFrame();
  const p = interpolate(f, [at, at + dur], [0, 1], {...CL, easing: (t) => t * t * t});
  const q = interpolate(f, [at + dur * 0.6, at + dur * 1.8], [0, 1], {...CL, easing: EASE});
  return (
    <AbsoluteFill>
      {q < 1 ? <AbsoluteFill style={{transform: `scale(${1 + p * 14})`, transformOrigin: `${ox} ${oy}`, filter: `blur(${p * 18}px)`, opacity: 1 - q}}>{from}</AbsoluteFill> : null}
      {q > 0 ? <AbsoluteFill style={{transform: `scale(${0.35 + q * 0.65})`, filter: `blur(${(1 - q) * 16}px)`, opacity: q}}>{to}</AbsoluteFill> : null}
    </AbsoluteFill>
  );
};

/* 16. GREEN SCREEN: subject on chroma green, a key-line wipe swaps in the new set. */
export const GreenScreen: React.FC<{at: number; subject: React.ReactNode; set: React.ReactNode}> = ({at, subject, set}) => {
  const f = useFrame();
  const p = interpolate(f, [at, at + 18], [0, 1], {...CL, easing: EASE});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: '#19C34B'}}>
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, rgba(255,255,255,0.2), transparent 60%)'}} />
        <div style={{position: 'absolute', top: 160, left: 60, fontFamily: FONT, fontWeight: 800, fontSize: 28, color: 'rgba(0,0,0,0.45)'}}>● CHROMA KEY</div>
      </AbsoluteFill>
      <AbsoluteFill style={{clipPath: `inset(0 ${100 - p * 100}% 0 0)`}}>{set}</AbsoluteFill>
      {p > 0 && p < 1 ? <div style={{position: 'absolute', top: 0, bottom: 0, left: `${p * 100}%`, width: 10, background: C.white, boxShadow: '0 0 40px #19C34B, 0 0 80px #fff'}} /> : null}
      <AbsoluteFill>{subject}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/* 17. FRAME BREAK: glass cracks, shards fall away. */
export const FrameBreak: React.FC<K & {at: number; w: number; h: number}> = ({at, w, h, children}) => {
  const f = useFrame();
  const t = Math.max(0, f - at);
  const crack = prog(f, at, 4);
  const fall = Math.max(0, t - 10);
  const shards = 9;
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      {fall <= 0 ? children : null}
      {fall > 0
        ? new Array(shards).fill(0).map((_, i) => {
            const cx = (i % 3) / 3;
            const cy = Math.floor(i / 3) / 3;
            const vx = (random(`sh${i}`) - 0.5) * 18;
            const rot = (random(`sr${i}`) - 0.5) * 3 * fall;
            return (
              <div key={i} style={{position: 'absolute', inset: 0, clipPath: `polygon(${cx * 100}% ${cy * 100}%, ${(cx + 0.34) * 100}% ${cy * 100 + random(`a${i}`) * 8}%, ${(cx + 0.34) * 100}% ${(cy + 0.34) * 100}%, ${cx * 100 + random(`b${i}`) * 8}% ${(cy + 0.34) * 100}%)`, transform: `translate(${vx * fall}px, ${fall * fall * 1.6}px) rotate(${rot}deg)`, opacity: Math.max(0, 1 - fall / 28)}}>
                {children}
              </div>
            );
          })
        : null}
      {f >= at ? (
        <svg width={w} height={h} style={{position: 'absolute', inset: 0, opacity: fall > 0 ? 0 : 1}}>
          {new Array(10).fill(0).map((_, i) => {
            const a = (i / 10) * Math.PI * 2 + random(`ca${i}`);
            const L = (160 + random(`cl${i}`) * 260) * crack;
            const mx = w * 0.5 + Math.cos(a + 0.3) * L * 0.5;
            const my = h * 0.42 + Math.sin(a + 0.3) * L * 0.5;
            return <path key={i} d={`M${w * 0.5} ${h * 0.42} L${mx} ${my} L${w * 0.5 + Math.cos(a) * L} ${h * 0.42 + Math.sin(a) * L}`} stroke="#fff" strokeWidth={4} fill="none" />;
          })}
        </svg>
      ) : null}
    </div>
  );
};

/* 18. DIGITAL ZOOM: stepped zoom with pixel grid, focus brackets and a zoom HUD. */
export const DigitalZoom: React.FC<K & {at: number; to: number; ox: string; oy: string}> = ({at, to, ox, oy, children}) => {
  const f = useFrame();
  const raw = interpolate(f, [at, at + 20], [0, 1], {...CL, easing: EASE});
  const stepped = Math.round(raw * 5) / 5;
  const s = 1 + (to - 1) * stepped;
  const on = f >= at;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: `${ox} ${oy}`}}>{children}</AbsoluteFill>
      {on ? (
        <AbsoluteFill style={{pointerEvents: 'none'}}>
          <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(0,0,0,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.25) 1px, transparent 1px)', backgroundSize: `${6 + stepped * 18}px ${6 + stepped * 18}px`, opacity: stepped * 0.7}} />
          {[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sy], i) => (
            <div key={i} style={{position: 'absolute', left: 540 + sx * 300 - 40, top: 900 + sy * 260 - 40, width: 80, height: 80, borderTop: sy < 0 ? 'none' : `6px solid ${C.orange}`, borderBottom: sy < 0 ? `6px solid ${C.orange}` : 'none', borderLeft: sx < 0 ? 'none' : `6px solid ${C.orange}`, borderRight: sx < 0 ? `6px solid ${C.orange}` : 'none', transform: `scale(${2 - raw})`, opacity: raw}} />
          ))}
          <div style={{position: 'absolute', top: 140, right: 60, fontFamily: 'monospace', fontSize: 34, color: C.orange, background: 'rgba(0,0,0,0.6)', padding: '8px 18px', borderRadius: 10}}>ZOOM {Math.round(s * 100)}%</div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* 19. PHONE MOCKUP */
export const PhoneMockup: React.FC<K & {w: number; h: number; glow?: string; tilt?: number}> = ({w, h, glow, tilt = 0, children}) => (
  <div style={{width: w, height: h, borderRadius: 64, padding: 12, background: 'linear-gradient(145deg,#3a3f4b,#15181e)', boxShadow: `${glow ? `0 0 80px ${glow},` : ''} 0 40px 90px rgba(0,0,0,0.6)`, transform: `perspective(1600px) rotateY(${tilt}deg)`}}>
    <div style={{width: '100%', height: '100%', borderRadius: 54, overflow: 'hidden', position: 'relative', background: '#0d1018'}}>
      <div style={{position: 'absolute', top: 14, left: '50%', width: 110, height: 32, marginLeft: -55, borderRadius: 16, background: '#000', zIndex: 3}} />
      {children}
    </div>
  </div>
);

/* SaaS helpers */
export const Cursor: React.FC<{x: number; y: number; clickAt?: number}> = ({x, y, clickAt}) => {
  const f = useFrame();
  const c = clickAt !== undefined ? prog(f, clickAt, 10) : 0;
  const press = clickAt !== undefined && f >= clickAt && f < clickAt + 5 ? 0.85 : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y}}>
      {c > 0 && c < 1 ? <div style={{position: 'absolute', left: -40 * c, top: -40 * c, width: 80 * c, height: 80 * c, borderRadius: '50%', border: `4px solid ${C.white}`, opacity: 1 - c}} /> : null}
      <svg width={54} height={54} viewBox="0 0 24 24" style={{transform: `scale(${press})`, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.5))'}}>
        <path d="M4 2l15 9-6.5 1.5L16 20l-3 1.5-3.5-7.5L4 18z" fill="#fff" stroke="#000" strokeWidth={1.2} />
      </svg>
    </div>
  );
};

export const UiBar: React.FC<{w: number | string; c?: string; h?: number}> = ({w, c = 'rgba(255,255,255,0.14)', h = 18}) => <div style={{width: w, height: h, borderRadius: h / 2, background: c}} />;