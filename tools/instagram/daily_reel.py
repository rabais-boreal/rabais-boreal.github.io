#!/usr/bin/env python3
"""Rabais Boréal : fabrique le Reel quotidien (MP4 1080x1920 + légende FR/EN) à partir de deals.json.
Usage : python3 daily_reel.py deals.json DOSSIER_SORTIE
Sortie : reel-AAAA-MM-JJ.mp4, legende-AAAA-MM-JJ.txt, selection-AAAA-MM-JJ.json
Visuels typographiques originaux (aucune photo ni logo de marque), musique originale synthétisée."""
import sys, os, json, html, asyncio, subprocess, datetime
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

DEALS, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
data = json.load(open(DEALS))
DAY = data['updated']
d = datetime.date.fromisoformat(DAY)
JOURS = ['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche']
MOIS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre']
MONTHS = ['Jan.','Feb.','March','April','May','June','July','Aug.','Sept.','Oct.','Nov.','Dec.']
DATE_FR = f"{d.day}{'er' if d.day==1 else ''} {MOIS[d.month-1]} {d.year}"
JOUR_FR = f"{JOURS[d.weekday()]} {d.day}{'er' if d.day==1 else ''} {MOIS[d.month-1]}"
DATE_EN = f"{MONTHS[d.month-1]} {d.day}"
SITE = 'rabaisboreal.ca'
CAT = {'v':'Vêtements','c':'Chaussures','s':'Sacs et accessoires','p':'Sport et plein air','e':'Électronique','m':'Maison'}
GEN = {'Femme':'femme','Homme':'homme','Unisexe':'unisexe','Fille':'fille','Garçon':'garçon','Enfant':'enfant'}
SALE_MARKERS = ['/collection/','/collections/sale','/c/','/browse/category','/deals','view-all','top-sale','/sale','clearance','markdowns','category/']

def direct(u):
    return not any(m in u for m in SALE_MARKERS) or '/p/' in u or '/products/' in u or '/pd/' in u or '/pdp/' in u

def pct(x): return round((x['o']-x['p'])/x['o']*100)

# ---------- sélection ----------
cands = [x for x in data['deals'] if x.get('seen') == DAY and x['o'] > x['p'] and pct(x) >= 30 and x['o'] >= 20]
cands.sort(key=lambda x: (not direct(x['u']), -pct(x)))
sel, stores, cats = [], set(), {}
for x in cands:
    if x['s'] in stores: continue
    if cats.get(x['c'], 0) >= 2: continue
    sel.append(x); stores.add(x['s']); cats[x['c']] = cats.get(x['c'], 0) + 1
    if len(sel) == 5: break
if len(sel) < 3:
    sys.exit(f"Pas assez d'articles vus le {DAY} avec au moins 30 % de rabais ({len(sel)}).")
N = len(sel)
json.dump(sel, open(f'{OUT}/selection-{DAY}.json','w'), ensure_ascii=False, indent=1)

# ---------- visuels ----------
CSS = '''*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;font-family:"DejaVu Sans",Arial,sans-serif;color:#eef5f2;
background:radial-gradient(ellipse at 50% 15%,#1d4a45 0%,#0d2630 45%,#071520 100%);position:relative}
.snow{position:absolute;inset:0;background-image:radial-gradient(#ffffff55 2px,transparent 3px),radial-gradient(#ffffff33 3px,transparent 4px);background-size:140px 160px,230px 260px;background-position:20px 30px,90px 120px}
.top{position:absolute;top:150px;left:0;right:0;text-align:center;font-size:40px;letter-spacing:8px;color:#9fd8c8;font-weight:bold}
.foot{position:absolute;bottom:170px;left:0;right:0;text-align:center;font-size:40px;color:#9fd8c8;letter-spacing:2px}
.c{position:absolute;left:80px;right:80px;top:330px;bottom:330px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}
.num{font-size:44px;color:#ffd36b;font-weight:bold;margin-bottom:30px}
.store{font-size:64px;font-weight:bold;color:#fff;background:#ffffff14;border:3px solid #9fd8c855;border-radius:24px;padding:14px 40px;margin-bottom:46px}
.name{font-size:54px;line-height:1.2;font-weight:bold;margin-bottom:18px}
.fr{font-size:40px;color:#bcd6cf;margin-bottom:70px}
.old{font-size:72px;color:#ffffffaa;text-decoration:line-through;text-decoration-thickness:6px;text-decoration-color:#ff6b6b}
.new{font-size:150px;font-weight:bold;color:#ffd36b;line-height:1.1;margin-top:10px}
.pct{position:absolute;right:70px;top:250px;width:250px;height:250px;border-radius:50%;background:#e8473f;color:#fff;font-size:70px;font-weight:bold;display:flex;align-items:center;justify-content:center;transform:rotate(-12deg);box-shadow:0 10px 40px #0008}
.hide{visibility:hidden}.h1{font-size:96px;font-weight:bold;line-height:1.15;margin:30px 0}.h2{font-size:52px;color:#9fd8c8}.flake{font-size:180px}
.date{font-size:44px;color:#ffd36b;margin-top:40px}.url{font-size:70px;font-weight:bold;color:#ffd36b;margin:40px 0}.small{font-size:36px;color:#bcd6cf;margin-top:50px;line-height:1.4}'''
def money(v): return f"{v:.2f}".replace('.', ',') + ' $'
def page(b): return f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body><div class="snow"></div>{b}</body></html>'
scenes = [('intro', page(f'<div class="c"><div class="flake">❄</div><div class="h1">{N} rabais à ne pas manquer aujourd\'hui</div><div class="h2">Top {N} deals today</div><div class="date">{DATE_FR}</div></div><div class="foot">{SITE}</div>'), 2.6)]
for i, x in enumerate(sel, 1):
    nm = x['n'] if len(x['n']) <= 80 else x['n'][:77] + '…'
    sub = f"{CAT[x['c']]} · {GEN.get(x['g'], '')}"
    for st in (0, 1):
        h = '' if st else ' hide'
        b = (f'<div class="top">RABAIS BORÉAL</div><div class="pct{h}">-{pct(x)}%</div><div class="c"><div class="num">{i} / {N}</div>'
             f'<div class="store">{html.escape(x["s"])}</div><div class="name">{html.escape(nm)}</div><div class="fr">{html.escape(sub)}</div>'
             f'<div class="old">{money(x["o"])}</div><div class="new{h}">{money(x["p"])}</div></div><div class="foot">{SITE}</div>')
        scenes.append((f'i{i}s{st}', page(b), 1.0 if st == 0 else 2.6))
scenes.append(('outro', page(f'<div class="c"><div class="flake">❄</div><div class="h1">Tous les soldes, chaque jour</div><div class="url">{SITE}</div><div class="h2">Lien dans la bio · Link in bio</div><div class="small">Prix vérifiés le {DATE_FR},<br>sujets à changement.<br>Prices subject to change.</div></div>'), 3.2))

async def render():
    from playwright.async_api import async_playwright
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        pg = await b.new_page(viewport={'width': 1080, 'height': 1920}, device_scale_factor=1)
        for n, h, _ in scenes:
            await pg.set_content(h); await pg.wait_for_timeout(50)
            await pg.screenshot(path=f'{OUT}/{n}.png')
        await b.close()
asyncio.run(render())

# ---------- musique originale ----------
def music(path, DUR):
    SR = 44100; beat = 60/104; N_ = int(SR*DUR); L = np.zeros(N_); R = np.zeros(N_)
    rng = np.random.default_rng(7)
    f = lambda m: 440*2**((m-69)/12)
    def env(n, a, r): t = np.arange(n)/SR; return np.minimum(1, t/a)*np.exp(-t/r)
    def add(buf, s, sig, g):
        i = int(s*SR); j = min(N_, i+len(sig))
        if i < N_: buf[i:j] += sig[:j-i]*g
    chords = [[57,60,64],[53,57,60],[48,52,55],[55,59,62]]; bar = 4*beat; t = 0; k = 0
    bb, aa = butter(2, 7000/(SR/2), 'high')
    while t < DUR:
        ch = chords[k % 4]; n = int(bar*SR); tt = np.arange(n)/SR
        pad = sum(np.sin(2*np.pi*f(m)*tt) + 0.3*np.sin(2*np.pi*f(m)*2.003*tt) for m in ch)
        pe = np.minimum(1, tt/0.4)*np.minimum(1, (bar-tt)/0.3)
        add(L, t, pad*pe, 0.05); add(R, t, pad*pe, 0.05)
        nb = int(beat*SR*0.9); tb = np.arange(nb)/SR
        for b in range(4):
            s = np.sin(2*np.pi*f(ch[0]-12)*tb)*env(nb, 0.01, 0.25); add(L, t+b*beat, s, 0.25); add(R, t+b*beat, s, 0.25)
        arp = [ch[0]+12, ch[1]+12, ch[2]+12, ch[1]+12, ch[0]+24, ch[2]+12, ch[1]+12, ch[2]+12]
        for i, m in enumerate(arp):
            npl = int(0.4*SR); tp = np.arange(npl)/SR
            s = (np.sin(2*np.pi*f(m)*tp) + 0.4*np.sin(2*np.pi*f(m)*3*tp))*env(npl, 0.003, 0.12)
            pan = 0.3 if i % 2 else 0.7; add(L, t+i*beat/2, s, 0.18*(1-pan)); add(R, t+i*beat/2, s, 0.18*pan)
        if k >= 1:
            for b in range(4):
                if b in (0, 2):
                    nk = int(0.25*SR); tk = np.arange(nk)/SR
                    kick = np.sin(2*np.pi*(50+90*np.exp(-tk*30))*tk)*np.exp(-tk*12); add(L, t+b*beat, kick, 0.45); add(R, t+b*beat, kick, 0.45)
                if b in (1, 3):
                    ns = int(0.2*SR); sn = rng.standard_normal(ns)*np.exp(-np.arange(ns)/SR*18); add(L, t+b*beat, sn, 0.06); add(R, t+b*beat, sn, 0.06)
                for hh_ in (0, 0.5):
                    nh = int(0.05*SR); hh = lfilter(bb, aa, rng.standard_normal(nh)*np.exp(-np.arange(nh)/SR*80))
                    add(L, t+(b+hh_)*beat, hh, 0.05); add(R, t+(b+hh_)*beat, hh, 0.05)
        t += bar; k += 1
    st = np.stack([L, R], 1); st /= np.max(np.abs(st))*1.12
    fi = int(0.5*SR); st[:fi] *= np.linspace(0, 1, fi)[:, None]
    fo = int(1.5*SR); st[-fo:] *= np.linspace(1, 0, fo)[:, None]
    wavfile.write(path, SR, (st*32767).astype(np.int16))

# ---------- encodage ----------
parts = []
for idx, (n, _, dur) in enumerate(scenes):
    fades = []
    if not n.endswith('s1'): fades.append('fade=t=in:st=0:d=0.3')
    if not n.endswith('s0'): fades.append(f'fade=t=out:st={dur-0.3:.2f}:d=0.3')
    vf = f'format=yuv420p,loop=-1:1,trim=duration={dur}' + (',' + ','.join(fades) if fades else '')
    out = f'{OUT}/part{idx:02d}.mp4'; tmp = out + '.part.mp4'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'{OUT}/{n}.png','-vf',vf,'-r','30',
                    '-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p',tmp], check=True)
    os.rename(tmp, out); parts.append(os.path.abspath(out))
open(f'{OUT}/list.txt','w').write(''.join(f"file '{p}'\n" for p in parts))
total = sum(s[2] for s in scenes)
music(f'{OUT}/musique.wav', total)
silent = f'{OUT}/silent.mp4'
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',f'{OUT}/list.txt','-c','copy',silent], check=True)
final = f'{OUT}/reel-{DAY}.mp4'
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',silent,'-i',f'{OUT}/musique.wav','-map','0:v','-map','1:a','-c:v','copy',
                '-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',final+'.tmp.mp4'], check=True)
os.rename(final+'.tmp.mp4', final)

# ---------- légende ----------
EMO = ['1️⃣','2️⃣','3️⃣','4️⃣','5️⃣']
def m_fr(v): return (f"{v:.2f}".replace('.', ',') if v != int(v) else str(int(v))) + ' $'
def m_en(v): return '$' + (f"{v:.2f}" if v != int(v) else str(int(v)))
fr = '\n'.join(f"{EMO[i]} {x['n']}, {x['s']} : {m_fr(x['p'])} (au lieu de {m_fr(x['o'])}, -{pct(x)} %)" for i, x in enumerate(sel))
en = '\n'.join(f"{EMO[i]} {x.get('en', x['n'])}, {x['s']}: {m_en(x['p'])} (was {m_en(x['o'])}, -{pct(x)}%)" for i, x in enumerate(sel))
tags = ['#rabais','#soldes','#magasinage','#Canada','#deals','#CanadaDeals','#aubaines','#ottawa','#montreal','#toronto']
if any(x['g'] in ('Fille','Garçon','Enfant') for x in sel): tags.insert(4, '#enfants')
if any(x['c'] == 'c' for x in sel): tags.insert(4, '#chaussures')
affil = any('sovrn.co' in x['u'] or 'amzn' in x['u'] or 'amazon.' in x['u'] for x in sel)
cap = (f"❄️ Les {N} meilleurs rabais du {JOUR_FR}\n\n{fr}\n\n👉 Tous les soldes, mis à jour chaque jour : lien dans la bio\n\n—\n\n"
       f"❄️ Today's top {N} deals ({DATE_EN})\n{en}\n👉 All deals, updated daily: link in bio\n\n"
       f"Prix vérifiés le {DATE_FR}, sujets à changement. / Prices checked {DATE_EN}, {d.year}, subject to change.\n"
       + ("Contient des liens affiliés / Contains affiliate links\n" if affil else '')
       + "\n" + ' '.join(tags[:13]))
open(f'{OUT}/legende-{DAY}.txt', 'w').write(cap)
print(json.dumps({'video': os.path.abspath(final), 'caption': os.path.abspath(f'{OUT}/legende-{DAY}.txt'),
                  'size': os.path.getsize(final), 'items': [(x['s'], x['n'], x['p'], x['o'], pct(x)) for x in sel]}, ensure_ascii=False, indent=1))
