"""Prepara assets/orquesta.bin + orquesta.json a partir de los WAV de VSCO 2 CE (CC0).
Uso: python -I scripts/samples.py <carpeta con wav> <samples.txt> <carpeta assets>
Los WAV se llaman <instrumento>__<nota>.wav. Mide la afinación real de cada uno."""
import sys, json, subprocess, re, wave, struct
from concurrent.futures import ThreadPoolExecutor
import numpy as np
SR = 44100
src, lst, out = sys.argv[1:4]
SEMI = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
OCT = dict(sol=0, hrp=0, pno=0, org=0)  # el resto de la librería nombra una octava más abajo
def f0(x, exp, oct):
    """Afinación real (midi) a ±70 centésimos de la nota nominal, sumando armónicos."""
    a = int(.12 * SR); y = x[a:a + int(.7 * SR)]
    if len(y) < 4000: y = x[:int(.5*SR)]
    y = y - y.mean(); n = 1 << 17
    Y = np.fft.rfft(y * np.hanning(len(y)), n); mag = np.abs(Y); best = None
    for o in (oct,):
        for c in np.arange(-70, 71, 5):
            m = exp + o + c / 100; f = 440 * 2 ** ((m - 69) / 12); s = 0; odd = 0
            for h in range(1, 9):
                k = f * h * n / SR
                if k > len(mag) - 3: break
                v = mag[int(k) - 1:int(k) + 3].max() / h ** .25; s += v
                if h % 2: odd += v
            # penaliza sub-octavas: los armónicos impares tienen que existir
            sc = s * (0.3 + min(1, odd / (s + 1e-9) * 2)) * (.7+.3*(mag[int(f*n/SR)-3:int(f*n/SR)+4].max()/mag.max()))
            if best is None or sc > best[0]: best = (sc, m, o)
    return best[1], best[2]
jobs = []
for l in open(lst, encoding='utf8'):
    if l.startswith('#'): continue
    i, d, p, n, s, k = l.strip().split('|')
    for x in n.split(): jobs.append((i, x, float(s), k))
def run(j):
    i, x, secs, k = j
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{src}/{i}__{x.replace("#","s")}.wav', '-ac', '1', '-ar', str(SR), '-af', 'highpass=f=28', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, 'f4').copy(); pk = np.abs(a).max()
    th = .02 if k == 's' else .04
    on = max(0, int(np.argmax(np.abs(a) > pk * th)) - 60)
    if k == 's':  # los sostenidos arrancan cuando ya suenan: así entran a tiempo
        e = np.sqrt(np.convolve(a[on:on + 3 * SR] ** 2, np.ones(1764) / 1764, 'same')); on += max(0, int(np.argmax(e > .4 * np.median(e[SR // 2:]))) - 900)
    a = a[on:on + int(secs * SR)]
    env = np.sqrt(np.convolve(a ** 2, np.ones(2205) / 2205, 'same')); peak_t = float(np.argmax(env) / SR)
    # corta la cola cuando ya no se oye
    aud = np.nonzero(env > env.max() * .004)[0]; a = a[:aud[-1] + 1].copy()
    fo = min(len(a), int((.05 if k == 's' else .15) * SR)); a[-fo:] *= np.linspace(1, 0, fo) ** 1.5; fi = 1300 if k == 's' else 30; a[:fi] *= np.linspace(0, 1, fi)
    rms = float(np.sqrt((a[int(.4*SR):int(2.5*SR)] ** 2).mean())) if k == 's' else float(env.max())
    g = min(.95 / np.abs(a).max(), (.12 if k == 's' else .28) / rms); a *= g
    m = None; o = None
    if k != 'p':
        t = re.match(r'([A-G])(#?)(\d)$', x)
        if t: m, o = f0(a, 12 * (int(t[3]) + 1) + SEMI[t[1]] + (1 if t[2] else 0), OCT.get(i, 12))
        elif i == 'org': m, o = f0(a, 35 + int(x), 0)
        elif i == 'tim': m = [41.45, 46.81, 49.47, 52.42, 54.57][int(x) - 1]  # modo principal de cada parche, medido por espectro
    mp3 = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k' if k!='s' else '56k', '-f', 'mp3', '-'], input=a.astype('f4').tobytes(), capture_output=True, check=True).stdout
    return dict(i=i, n=x, m=None if m is None else round(float(m), 2), k=k, pk=round(peak_t, 3), o=o, len=round(len(a) / SR, 2)), mp3
with ThreadPoolExecutor(8) as ex: res = list(ex.map(run, jobs))
blob = b''; man = []
last = None
for r, b in res:
    if r['i'] != last: print(f"\n{r['i']}", end=': '); last = r['i']
    print(f"{r['n']}={r['m']}({r['o']},{r['len']}s,pk{r['pk']})", end=' ')
    man.append([r['i'] if r['k'] != 'p' else r['n'], r['m'], r['k'], len(blob), len(b), r['pk']]); blob += b
open(out + '/orquesta.bin', 'wb').write(blob); json.dump(man, open(out + '/orquesta.json', 'w'), separators=(',', ':'))
print('\n', len(blob) / 1e6, 'MB')
