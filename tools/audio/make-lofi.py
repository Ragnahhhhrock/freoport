#!/usr/bin/env python3
"""Synthesises the Freoport lo-fi loop (original composition, no samples).
Usage: python3 tools/audio/make-lofi.py out.mp3
Needs numpy and ffmpeg. 78 BPM, swung, 8 bars x 6 = ~1m 32s, loops seamlessly."""
import subprocess, sys
import numpy as np

SR = 44100
BPM = 78
BEAT = 60 / BPM
BAR = BEAT * 4
BARS = 48
rng = np.random.default_rng(1998)
N = int(SR * BAR * BARS)
t_all = np.arange(N) / SR

def midi(n): return 440 * 2 ** ((n - 69) / 12)

def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):  # one-pole
        s = (1 - a) * x[i] + a * s
        y[i] = s
    return y

def lp_fast(x, cutoff):
    # FFT brickwall-ish with smooth roll-off, fast for long arrays
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))

def add(buf, start, sig, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= len(buf): return
    sig = sig[: len(buf) - i]
    l = gain * (1 - max(pan, 0)); r = gain * (1 + min(pan, 0))
    buf[i:i + len(sig), 0] += sig * l
    buf[i:i + len(sig), 1] += sig * r

def epiano(freq, dur):
    n = int(SR * (dur + 0.6)); t = np.arange(n) / SR
    env = np.exp(-t * 2.2) * (1 - np.exp(-t * 90))
    mod = np.sin(2 * np.pi * freq * 14 * t) * np.exp(-t * 14) * 0.6  # tine
    s = np.sin(2 * np.pi * freq * t + mod) + 0.25 * np.sin(2 * np.pi * freq * 2 * t)
    rel = np.clip(1 - np.maximum(t - dur, 0) / 0.5, 0, 1)
    return s * env * rel * 0.5

def bass(freq, dur):
    n = int(SR * (dur + 0.1)); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * freq * 2 * t)
    env = np.minimum(t * 60, 1) * np.exp(-t * 1.6) * np.clip(1 - np.maximum(t - dur, 0) / 0.1, 0, 1)
    return s * env * 0.9

def kick():
    t = np.arange(int(SR * 0.45)) / SR
    f = 52 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * 1.1

def snare():
    t = np.arange(int(SR * 0.3)) / SR
    noise = rng.standard_normal(len(t))
    noise = noise - lowpass(noise, 1200)
    return (noise * np.exp(-t * 22) * 0.55 + np.sin(2 * np.pi * 185 * t) * np.exp(-t * 25) * 0.4)

def hat(open_=False):
    t = np.arange(int(SR * (0.25 if open_ else 0.06))) / SR
    n = rng.standard_normal(len(t)); n = n - lowpass(n, 6500)
    return n * np.exp(-t * (14 if open_ else 70)) * 0.22

# Fmaj9 - Em7 - Dm9 - Cmaj7 (A minor-ish nostalgia), 2 bars each, repeated
chords = [
    ([53, 57, 60, 64, 67], 41),  # Fmaj9 / F
    ([52, 55, 59, 62, 66], 40),  # Em7(9) / E
    ([50, 53, 57, 60, 64], 38),  # Dm9 / D
    ([48, 52, 55, 59, 62], 43),  # Cmaj9 / G  (turnaround)
]
mix = np.zeros((N, 2))

for bar in range(BARS):
    cb = bar // 2 % 4
    notes, root = chords[cb]
    t0 = bar * BAR
    sw = BEAT * 0.17  # swing on offbeats
    # chords: gentle rolled stabs on 1 and the "and" of 2
    for hit, dur in ((0.0, BEAT * 1.6), (BEAT * 1.5 + sw, BEAT * 2.0)):
        for k, n in enumerate(notes):
            roll = k * 0.018 + rng.uniform(0, 0.008)
            s = epiano(midi(n) * (1 + rng.uniform(-0.0012, 0.0012)), dur)
            add(mix, t0 + hit + roll, s, 0.30, pan=(k - 2) * 0.08)
    # bass
    for hit, dur, n in ((0.0, BEAT * 1.4, root), (BEAT * 2.5 + sw, BEAT * 0.8, root + 7 if bar % 2 else root), (BEAT * 3.25, BEAT * 0.6, root + 12)):
        add(mix, t0 + hit, bass(midi(n), dur), 0.55)
    # drums: kick 1, ghost on 'a of 2', snare 2 & 4
    add(mix, t0, kick(), 0.8)
    add(mix, t0 + BEAT * 2.5 + sw, kick(), 0.55)
    add(mix, t0 + BEAT, snare(), 0.7)
    add(mix, t0 + BEAT * 3, snare(), 0.7)
    for e in range(8):
        off = e * BEAT / 2 + (sw if e % 2 else 0)
        vel = (0.7 if e % 2 == 0 else 0.45) * rng.uniform(0.8, 1.1)
        add(mix, t0 + off + rng.uniform(-0.004, 0.004), hat(open_=(e == 7 and bar % 2 == 1)), vel, pan=0.15)
    # sparse pentatonic melody every other bar
    if bar % 4 in (1, 3):
        scale = [69, 72, 74, 76, 79, 81]
        pos = 0.0
        for _ in range(rng.integers(3, 6)):
            n = int(rng.choice(scale))
            add(mix, t0 + pos, epiano(midi(n), BEAT * 0.6), 0.16, pan=0.25)
            pos += BEAT * float(rng.choice([0.5, 0.75, 1.0]))
            if pos > BAR - BEAT * 0.5: break

# tape warmth: wobble-free soft low-pass + vinyl crackle + hiss
for ch in (0, 1):
    mix[:, ch] = lp_fast(mix[:, ch], 5200)
crackle = np.zeros(N)
idx = rng.integers(0, N, int(N / SR * 22))
crackle[idx] = rng.uniform(-1, 1, len(idx)) * rng.uniform(0.02, 0.1, len(idx))
crackle = lp_fast(crackle, 7000)
hiss = lp_fast(rng.standard_normal(N), 4000) * 0.004
mix[:, 0] += crackle + hiss
mix[:, 1] += np.roll(crackle, 37) + np.roll(hiss, 91)

# simple sidechain-ish glue: soft clip, normalise, tail crossfade for a seamless loop
mix = np.tanh(mix * 1.1)
mix /= np.max(np.abs(mix)) / 0.89
xf = int(SR * 1.5)
tail = mix[-xf:] * np.linspace(1, 0, xf)[:, None]
head = mix[:xf] * np.linspace(0, 1, xf)[:, None]
mix = mix[:-xf]
mix[:xf] = mix[:xf] * np.linspace(0, 1, xf)[:, None] * 0 + (head + tail)

pcm = (mix * 32767).astype("<i2").tobytes()
out = sys.argv[1] if len(sys.argv) > 1 else "lofi-harbour.mp3"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-",
                "-c:a", "libmp3lame", "-b:a", "96k", "-metadata", "title=Harbour Lights (lo-fi)",
                "-metadata", "artist=Freoport", out], input=pcm, check=True)
print("wrote", out, f"{(N - xf) / SR:.1f}s")
