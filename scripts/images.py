"""Ajoute la photo officielle de chaque article (Sovrn Price Comparisons API) dans images.json.
Lancé par .github/workflows/images.yml. La clé secrète vient du secret GitHub SOVRN_SECRET."""
import json, os, re, sys, time, urllib.parse, urllib.request
from datetime import datetime, timezone

SITE_KEY = re.search(r'SOVRN_KEY="([0-9a-f]+)"', open("app.js").read()).group(1)  # clé publique du site, lue dans app.js
SECRET = re.sub(r"(?i)^secret\s+", "", os.environ.get("SOVRN_SECRET", "").strip().strip('"'))
API = f"https://comparisons.sovrn.com/api/affiliate/v3.5/sites/{SITE_KEY}/compare/prices/cad_en/by/accuracy"
if not SECRET:
    sys.exit("SOVRN_SECRET manquant")

deals = json.load(open("deals.json"))["deals"]
try:
    old = json.load(open("images.json"))
except Exception:
    old = {}
img = old.get("img", {})
miss = old.get("miss", {})
now = datetime.now(timezone.utc)
today = now.strftime("%Y-%m-%d")

def words(s):
    return set(w for w in re.findall(r"[a-z0-9]+", s.lower()) if len(w) > 2)

def call(params):
    q = urllib.parse.urlencode(params)
    last = (0, "")
    for method in ("GET", "POST"):
        req = urllib.request.Request(API + "?" + q, method=method, headers={
            "authorization": "secret " + SECRET, "accept": "application/json",
            "user-agent": "rabaisboreal-images/1.0"})
        try:
            with urllib.request.urlopen(req, timeout=25) as r:
                return r.status, json.loads(r.read() or b"[]")
        except urllib.error.HTTPError as e:
            last = (e.code, e.read()[:300].decode("utf-8", "replace"))
            if e.code not in (404, 405):
                break
        except Exception as e:
            last = (0, str(e)[:300])
    return last

def pick(x, res):
    if not isinstance(res, list):
        return None, "bad"
    host = urllib.parse.urlparse(x["u"]).netloc.replace("www.", "").split(".")
    brand = {h for h in host if len(h) > 2 and h not in ("com", "shop", "ca")}
    nw = words(x.get("en") or x["n"])
    best = None
    for p in res:
        im = p.get("image") or p.get("thumbnail")
        if not im:
            continue
        mname = (p.get("merchant") or {}).get("name", "").lower().replace(" ", "")
        same = any(b in mname for b in brand) or x["s"].lower().replace(" ", "") in mname
        ov = len(nw & words(p.get("name", ""))) / max(1, len(nw))
        score = (2 if same else 0) + ov
        if (same or ov >= 0.5) and (best is None or score > best[0]):
            best = (score, p, "merchant" if same else "name")
    if not best:
        return None, "nomatch" if res else "empty"
    p = best[1]
    return {"i": p.get("image") or p.get("thumbnail"), "t": p.get("thumbnail") or p.get("image"),
            "m": best[2], "d": today}, best[2]

stats = {"asked": 0, "found": 0, "errors": {}, "reasons": {}}
samples = []
urls = {}
for x in deals:
    urls.setdefault(x["u"], x)
fails = 0
for u, x in urls.items():
    if "sovrn.co/" in u or "amazon." in u:
        continue
    have = img.get(u)
    if have and (now - datetime.fromisoformat(have["d"]).replace(tzinfo=timezone.utc)).days < 14:
        continue
    plain = u.split("#")[0]
    if "simons.ca" not in plain:
        plain = plain.split("?")[0]
    stats["asked"] += 1
    code, res = call({"plainlink": plain, "limit": 10})
    got, why = (None, f"http{code}") if code != 200 else pick(x, res)
    if not got and code == 200:
        code2, res2 = call({"search-keywords": f'{x["s"]} {x.get("en") or x["n"]}'[:120], "limit": 10,
                            "price-range": f'{max(0, x["p"]*0.7):.0f}-{x["o"]*1.3:.0f}'})
        if code2 == 200:
            got, why2 = pick(x, res2)
            why = why if not got else "kw-" + why2
    stats["reasons"][why] = stats["reasons"].get(why, 0) + 1
    if got:
        img[u] = got; miss.pop(u, None); stats["found"] += 1
    else:
        miss[u] = today
        if code != 200:
            stats["errors"][str(code)] = str(res)[:200]
    if len(samples) < 12:
        samples.append({"store": x["s"], "name": x["n"], "why": why, "img": (got or {}).get("i")})
    fails = fails + 1 if code in (401, 403) or "authorization" in str(res).lower() else 0
    if fails >= 5:
        stats["aborted"] = "acces refuse par Sovrn (authorization error) : verifier que la cle secrete est celle du site " + SITE_KEY[:6] + "..."
        break
    time.sleep(0.05)

live = set(urls)
img = {k: v for k, v in img.items() if k in live}
miss = {k: v for k, v in miss.items() if k in live}
out = {"updated": now.strftime("%Y-%m-%dT%H:%MZ"), "count": len(img), "img": img, "miss": miss,
       "stats": stats, "samples": samples}
json.dump(out, open("images.json", "w"), ensure_ascii=False, indent=0)
print(json.dumps({k: out[k] for k in ("updated", "count", "stats")}, ensure_ascii=False))
