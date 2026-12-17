"""Insère les soldes de deals.json directement dans index.html (entre les balises
PRERENDER-START et PRERENDER-END) pour que Google et les aperçus de partage les voient
sans exécuter de JavaScript. Le script de la page remplace ce contenu au chargement."""
import datetime, html, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
MAXJ = 4
CAT = {"v": "Vêtements", "c": "Chaussures", "s": "Sacs et accessoires", "p": "Sport et hiver", "e": "Électronique", "m": "Maison"}

def money(n):
    return f"{n:,.2f}".replace(",", " ").replace(".", ",") + " $"

data = json.loads((ROOT / "deals.json").read_text(encoding="utf-8"))
today = datetime.date.today()
deals = []
for x in data.get("deals", []):
    seen = x.get("seen")
    if not seen or not (x.get("o", 0) > x.get("p", 0) > 0) or (today - datetime.date.fromisoformat(seen)).days > MAXJ:
        continue
    deals.append({**x, "d": round((1 - x["p"] / x["o"]) * 100)})
deals.sort(key=lambda x: -x["d"])

e = html.escape
cards = "".join(
    f'<article class="card"><div class="body"><span class="store">{e(x["s"])}</span><h3>{e(x["n"])}</h3>'
    f'<span class="meta">{e(CAT.get(x["c"], ""))} · {e(x["g"])} · -{x["d"]} %</span>'
    f'<div class="pr"><b>{money(x["p"])}</b><s>{money(x["o"])}</s></div>'
    f'<a class="go" href="{e(x["u"])}" target="_blank" rel="sponsored noopener">Voir l\'offre</a></div></article>'
    for x in deals)

idx = ROOT / "index.html"
page = idx.read_text(encoding="utf-8")
new = re.sub(r"<!--PRERENDER-START-->.*?<!--PRERENDER-END-->",
             lambda m: "<!--PRERENDER-START-->" + cards + "<!--PRERENDER-END-->", page, count=1, flags=re.S)
if new != page:
    idx.write_text(new, encoding="utf-8")
print(f"{len(deals)} articles pré-affichés")
