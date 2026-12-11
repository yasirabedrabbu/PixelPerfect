// Synthesises the sound effects (no music) into public/sfx/*.wav
import fs from 'node:fs';
import path from 'node:path';

const SR = 44100;
const outDir = path.join(process.cwd(), 'public', 'sfx');
fs.mkdirSync(outDir, {recursive: true});

let seed = 1337;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 0xffffffff - 0.5;
};

const buf = (sec) => new Float32Array(Math.floor(sec * SR));
const env = (t, d) => Math.exp(-t / d);

function writeWav(name, data, peak = 0.9) {
  let max = 0;
  for (const v of data) max = Math.max(max, Math.abs(v));
  const g = max > 0 ? peak / max : 1;
  const pcm = Buffer.alloc(44 + data.length * 2);
  pcm.write('RIFF', 0);
  pcm.writeUInt32LE(36 + data.length * 2, 4);
  pcm.write('WAVEfmt ', 8);
  pcm.writeUInt32LE(16, 16);
  pcm.writeUInt16LE(1, 20);
  pcm.writeUInt16LE(1, 22);
  pcm.writeUInt32LE(SR, 24);
  pcm.writeUInt32LE(SR * 2, 28);
  pcm.writeUInt16LE(2, 32);
  pcm.writeUInt16LE(16, 34);
  pcm.write('data', 36);
  pcm.writeUInt32LE(data.length * 2, 40);
  for (let i = 0; i < data.length; i++) {
    pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(data[i] * g * 32767))), 44 + i * 2);
  }
  fs.writeFileSync(path.join(outDir, name + '.wav'), pcm);
}

// low bass hit
{
  const b = buf(0.9);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 38 + 90 * env(t, 0.07);
    ph += (2 * Math.PI * f) / SR;
    b[i] = Math.sin(ph) * env(t, 0.28) + rnd() * 0.35 * env(t, 0.03);
  }
  writeWav('hit', b);
}
// heartbeat (two thumps)
{
  const b = buf(0.7);
  for (const off of [0, 0.2]) {
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR - off;
      if (t < 0) continue;
      ph += (2 * Math.PI * (55 + 40 * env(t, 0.05))) / SR;
      b[i] += Math.sin(ph) * env(t, 0.09) * (off ? 0.7 : 1);
    }
  }
  writeWav('heartbeat', b);
}
// soft pop
{
  const b = buf(0.18);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (420 + 700 * Math.min(1, t / 0.05))) / SR;
    b[i] = Math.sin(ph) * env(t, 0.04);
  }
  writeWav('pop', b, 0.6);
}
// tick
{
  const b = buf(0.08);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (Math.sin(2 * Math.PI * 1900 * t) * 0.7 + rnd() * 0.5) * env(t, 0.008);
  }
  writeWav('tick', b, 0.55);
}
// whoosh
{
  const b = buf(0.7);
  let y = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const k = t / 0.7;
    const a = 0.02 + 0.5 * Math.sin(Math.PI * k) ** 2;
    y += a * (rnd() * 2 - y);
    b[i] = y * Math.sin(Math.PI * k) ** 1.5;
  }
  writeWav('whoosh', b, 0.7);
}
// glitch
{
  const b = buf(0.35);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const gate = Math.floor(t * 38) % 2 === 0 ? 1 : 0.15;
    b[i] = rnd() * gate * env(t, 0.2) + Math.sin(2 * Math.PI * 140 * t) * 0.2 * gate;
  }
  writeWav('glitch', b, 0.6);
}
// strike (red line drawn)
{
  const b = buf(0.3);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (900 - 700 * (t / 0.3))) / SR;
    b[i] = Math.sin(ph) * 0.5 * env(t, 0.12) + rnd() * 0.4 * env(t, 0.05);
  }
  writeWav('strike', b, 0.65);
}
// logo sting
{
  const b = buf(1.8);
  const notes = [523.25, 659.25, 783.99, 1046.5];
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let v = 0;
    notes.forEach((f, n) => {
      const s = n * 0.06;
      if (t > s) v += Math.sin(2 * Math.PI * f * (t - s)) * env(t - s, 0.55) * 0.35;
    });
    v += rnd() * 0.15 * env(t, 0.1);
    b[i] = v;
  }
  writeWav('sting', b, 0.7);
}
console.log('SFX written to', outDir);
