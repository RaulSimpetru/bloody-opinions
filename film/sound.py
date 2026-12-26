"""The sound of the film, all of it made here except the voice (voice.py): ~/.local/share/uv/tools/mlx-audio/bin/python sound.py. Writes sound.wav."""
import re, subprocess, wave
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
R = 48000
film = open("film.js").read()
LENGTH = int(re.search(r"LENGTH = (\d+)", film)[1])
SAID = {k: float(v) for k, v in re.findall(r"(\w+): ([\d.]+)", re.search(r"SAID = \{(.*?)\}", film)[1])}
RACE = float(re.search(r"RACE = ([\d.]+)", film)[1])
FORKS = [(float(a), [float(x) for x in re.findall(r"\[([\d.]+), \d\]", p)]) for a, p in re.findall(r"ask: ([\d.]+).*?picks: \[(.*)\] \}", film)]
rng = np.random.default_rng(3)
music, voice = np.zeros((LENGTH * R, 2)), np.zeros(LENGTH * R)
GAP = int(re.search(r"GAP = (\d+)", film)[1])
def put(at, x, gain=1.0, pan=0.0, real=False):
    if at >= 5.7 and not real: at += GAP
    i = int(at * R); n = min(len(x), len(music) - i)
    if n > 0: music[i:i + n] += gain * x[:n, None] * np.array([np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)]) * 1.414
def band(x, lo, hi): return sosfilt(butter(2, [lo, hi], "band", fs=R, output="sos"), x)
def time(s): return np.arange(int(s * R)) / R
def pluck(f, long=2.2): t = time(long); return sum(a * np.sin(2 * np.pi * f * n * t) * np.exp(-t * (2.2 + 2.4 * n)) for n, a in ((1, 1), (2, .4), (3, .14))) * np.minimum(t * 250, 1)
def low(f=55, long=1.6): t = time(long); return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.2 * np.exp(-t * 30))) / R) * np.exp(-t * 3.4) * np.minimum(t * 300, 1)
def air(long=.9): t = time(long); return band(rng.standard_normal(len(t)), 250, 2200) * np.sin(np.pi * t / long) ** 3
def key(): t = time(.04); return band(rng.standard_normal(len(t)), 900, 5000) * np.exp(-t * 150)
D, F, G, A, C, E = 146.83, 174.61, 196.0, 220.0, 261.63, 329.63
# Soft chords that change with the scenes. The first one is restless, the last one is at home.
CHORDS = [(0, (D, F, A, E)), (6.9, (F, A, C, E)), (12, (D, A, F * 2, C)), (20.3, (F / 1, C, A, G * 2)), (24, (G, D * 2, F, A)), (32, (D, F, C, A)), (35, (F, A, C, G * 2)), (39, (C / 2, G, E, D * 2)), (49.6, (F / 2, C, A, E)), (LENGTH, ())]
t = time(LENGTH)
for (a, notes), (b, _) in zip(CHORDS, CHORDS[1:]):
    hold = np.interp(t, [a + GAP * (a > 5.7) - .5, a + GAP * (a > 5.7) + .7, b + GAP * (b > 5.7) - .3, b + GAP * (b > 5.7) + .9], [0, 1, 1, 0])
    for n, f in enumerate(notes):
        x = (np.sin(2 * np.pi * f * t + n) + .5 * np.sin(2 * np.pi * f * 1.004 * t) + .2 * np.sin(4 * np.pi * f * t)) * (.8 + .2 * np.sin(2 * np.pi * (.09 + .03 * n) * t + n)); put(0, x * hold, .045, (n - 1.5) * .4)
# Twelve windows, all at once: small busy sounds, then a question from each.
for at in np.sort(rng.uniform(.3, 5.9, 150)): put(at, key(), .10, rng.uniform(-.8, .8))
for i in range(12): put(3.5 + i * .13, pluck([A * 2, C * 2, E * 2, D * 4][i % 4], .8), .07, rng.uniform(-.8, .8))
for i in range(12):
    put(5.8 + i * .12, pluck([F * 2, A * 2, C * 2][i % 3], .7), .07, rng.uniform(-.8, .8), real=True)
    put(8.3 + i * .13, pluck([D, F, A][i % 3], 1.2), .05, rng.uniform(-.8, .8), real=True)
put(6.0, air(1.1), .22); put(6.95, low(), .6); put(7.3, pluck(F * 2), .16, -.2); put(7.6, pluck(C * 2), .16, .2)
steps = [D * 2, F * 2, A * 2, C * 2, E * 2]
for n, (ask, picks) in enumerate(FORKS):
    put(ask - .1, air(.6), .10); put(ask + .3, pluck(steps[n % 5]), .13, -.3); put(ask + .4, pluck(steps[(n + 2) % 5]), .10, .3)
    for at in picks: put(at + .1, low(), .55); put(at + .15, pluck(steps[n % 5] * 2), .11); put(at + .23, pluck(steps[(n + 2) % 5] * 2), .09, .2)
for s, at in re.findall(r"typed\(t, '(.*?)', ([\d.]+),", film):
    for i, letter in enumerate(s):
        if letter != " ": put(float(at) + i / 26, key(), .2, rng.uniform(-.1, .1))
MARK = float(re.search(r'MARK = ([\d.]+)', film)[1]) - GAP
for i in range(24): put(MARK + .5 + i * .075, key(), .22, rng.uniform(-.1, .1))
put(MARK + 2.8, air(.6), .14); put(MARK + 3.4, low(), .55)
for i, f in enumerate((F * 2, A * 2, C * 4)): put(MARK + 3.4 + i * .2, pluck(f, 3), .13, (i - 1) * .2)
for i in range(24): put(24.3 + i * .03, pluck(A * 2 + 12 * i, .3), .025, (i - 12) / 14)
put(RACE - .95, air(1.0), .25); put(RACE, low(62), .8)
for i in range(23): put(RACE + .01 * i, pluck(rng.choice([D, F, A, C]) * 4, .5), .02, rng.uniform(-.9, .9))
for i in range(4):
    for n in range(3): put(38.9 + i * .12 + n * 1.08 + .5, pluck([C, E, G, D * 2][(i + n) % 4] * 2, 1.4), .06, (i - 1.5) * .5)
put(39, air(2.4), .16)
for i in range(5): put(44.1 + i * 1.0, low(50), .6); put(44.38 + i * 1.0, low(46), .35)  # a heart
for i, f in enumerate((D * 2, G * 2, D * 4)): put(45.75 + i * .35, pluck(f, 2.5), .14, (i - 1) * .4)
put(49.7, low(), .6); put(50.0, pluck(F * 2, 3), .15, -.2); put(50.2, pluck(A * 2, 3), .13); put(50.4, pluck(C * 4, 3), .11, .2)

room = np.exp(-time(2.2) * 3)[:, None] * rng.standard_normal((int(2.2 * R), 2)); room = np.stack([band(room[:, i], 200, 5000) for i in (0, 1)], 1); room /= np.sqrt((room ** 2).sum(0))
music += .22 * np.stack([fftconvolve(music[:, i], room[:, i])[: len(music)] for i in (0, 1)], 1)
end = {}
for name, at in SAID.items():
    with wave.open(f"voice/{name}.wav") as w: x = np.frombuffer(w.readframes(w.getnframes()), "<i2") / 32768
    x = resample_poly(x, 2, 1); x = x / np.sqrt((x[np.abs(x) > .02] ** 2).mean()) * .16; i = int(at * R); voice[i:i + len(x)] += x; end[name] = at + len(x) / R
names = list(SAID)
for a, b in zip(names, names[1:]): assert end[a] <= SAID[b], f"{a} runs into {b}: {end[a]:.2f} > {SAID[b]}"
loud = sosfilt(butter(1, 5, fs=R, output="sos"), np.abs(voice)); duck = 1 - .5 * np.clip(loud / .05, 0, 1)
mix = np.tanh((music * .7 * duck[:, None] + voice[:, None]) * 1.1) / 1.1; mix[-int(.8 * R):] *= np.linspace(1, 0, int(.8 * R))[:, None]
print("music against voice, dB:", round(20 * np.log10(np.sqrt(((music * .7) ** 2).mean()) / np.sqrt((voice[voice != 0] ** 2).mean())), 1), "forks", len(FORKS))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(R), "-ac", "2", "-i", "-", "-af", "loudnorm=I=-14:TP=-2:LRA=11", "-ar", str(R), "sound.wav"], input=(mix.clip(-1, 1) * 32767).astype("<i2").tobytes(), check=True)
