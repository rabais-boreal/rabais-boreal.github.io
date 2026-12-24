{
let D=[],ALLD=[],P=[],UPD="",LOADED=false;
const PAGE=document.body.dataset.cat||""; // "" = accueil, sinon v/c/s/p/e/m
const SLUG={v:"vetements",c:"chaussures",s:"sacs-accessoires",p:"sport-hiver",e:"electronique",m:"maison"};
const HOME_N=8; // articles par catégorie sur l'accueil
// « Pour qui » : boutons Tous / Femme / Homme / Fille / Garçon
const WHO=["","Femme","Homme","Fille","Garçon"];
const WHO_L={fr:{"":"Tous",Femme:"Femme",Homme:"Homme",Fille:"Fille","Garçon":"Garçon",lbl:"Pour qui"},en:{"":"Everyone",Femme:"Women",Homme:"Men",Fille:"Girls","Garçon":"Boys",lbl:"Shop for"}};
const SLUG_G={femme:"Femme",homme:"Homme",fille:"Fille",garcon:"Garçon"};
const forWho=(x,ge)=>!ge||x.g===ge||((ge==="Femme"||ge==="Homme")&&x.g==="Unisexe")||((ge==="Fille"||ge==="Garçon")&&x.g==="Enfant")||(ge==="Enfant"&&["Enfant","Fille","Garçon"].includes(x.g));

const CAT={v:"Vêtements",c:"Chaussures",s:"Sacs et accessoires",p:"Sport et hiver",e:"Électronique",m:"Maison"};
const ICO={
v:'<svg viewBox="0 0 64 64" fill="currentColor"><path d="M22 6 8 14l5 13 6-3v34h26V24l6 3 5-13L42 6c-2 5-6 8-10 8s-8-3-10-8z"/></svg>',
c:'<svg viewBox="0 0 80 48" fill="currentColor"><path d="M6 10c4 0 8 6 16 8l14 2 4-8h6l10 12c8 2 18 4 20 12v6H4c-2 0-2-4-1-8z"/></svg>',
s:'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="5"><path d="M22 22v-6a10 10 0 0 1 20 0v6"/><path d="M10 22h44l-4 34H14z" fill="currentColor"/></svg>',
p:'<svg viewBox="0 0 64 64" fill="currentColor"><path d="M4 54 24 18l10 16 8-10 18 30z"/><path d="M24 18l5 9-5-3-5 3z" fill="#fff"/></svg>',
e:'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="6"><path d="M12 36v-6a20 20 0 0 1 40 0v6"/><rect x="8" y="34" width="12" height="20" rx="4" fill="currentColor"/><rect x="44" y="34" width="12" height="20" rx="4" fill="currentColor"/></svg>',
m:'<svg viewBox="0 0 64 64" fill="currentColor"><path d="M32 6 4 30h8v26h40V30h8z"/></svg>'};
const SOVRN_KEY="e7c22489b614338773d99ee582c2951d"; // clé API Sovrn Commerce
const L=u=>SOVRN_KEY&&!u.includes("sovrn.co/")&&!u.includes("amazon.ca/")?"https://redirect.viglink.com?key="+SOVRN_KEY+"&u="+encodeURIComponent(u):u;
// Infolettre : quand le compte Buttondown (ou autre) existe, mettre son adresse d'inscription ici,
// ex. "https://buttondown.com/api/emails/embed-subscribe/rabaisboreal". Vide = inscription par courriel.
const NEWS_ACTION="";
const ALERT_ACTION=""; // adresse du script Google (alertes par courriel) — vide = alertes sur le site seulement
const MAXJ=4; // jours : au-delà, un prix non revérifié est masqué
const $=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const T={
fr:{cat:CAT,g:{Homme:"Homme",Femme:"Femme",Unisexe:"Unisexe",Enfant:"Enfant",Fille:"Fille","Garçon":"Garçon"},all:"Tout",star:"Deal vedette",go:"Voir l'offre",goP:"Voir la promo",save:"Économie",chk:"Vérifié le",stale:"Aucun prix vérifié récemment. Revenez bientôt !",none:"Aucun article ne correspond. Essayez un autre filtre.",cnt:n=>n+" article"+(n>1?"s":"")+" en solde",pgOf:(a,b)=>"page "+a+" sur "+b,prev:"‹ Précédent",next:"Suivant ›",pgL:"Page",loc:"fr-CA",btn:"EN",btnL:"English",title:"Rabais Boréal — soldes canadiennes",
upTo:"Jusqu'à",sale:"Soldes"},
en:{cat:{v:"Clothing",c:"Shoes",s:"Bags & accessories",p:"Sports & winter",e:"Electronics",m:"Home"},g:{Homme:"Men",Femme:"Women",Unisexe:"Unisex",Enfant:"Kids",Fille:"Girls","Garçon":"Boys"},all:"All",star:"Featured deal",go:"See the deal",goP:"See the sale",save:"You save",chk:"Checked",stale:"No recently checked prices. Check back soon!",none:"No items match. Try another filter.",cnt:n=>n+" item"+(n>1?"s":"")+" on sale",pgOf:(a,b)=>"page "+a+" of "+b,prev:"‹ Previous",next:"Next ›",pgL:"Page",loc:"en-CA",btn:"FR",btnL:"Français",title:"Rabais Boréal — Canadian sales",
upTo:"Up to",sale:"Sale",
s:{nav1:"Deals",nav2:"Current sales",nav3:"About",nav4:"Newsletter",h1:"The best sales, all in one place.",lead:"We browse Canadian online stores — clothing, shoes, bags, sports and electronics — and keep only the real discounts. You click, and you buy directly from the retailer.",sN:"items on sale",sS:"retailers",sM:"best discount",note:"Prices checked on {d}. They change fast: the final price is the one shown by the retailer. Some links are affiliate links: we may earn a commission if you buy, at no cost to you.",q:"Search: parka, boots, Arc'teryx…",all:"All retailers",g0:"Everyone",gF:"Women",gH:"Men",gU:"Unisex",gE:"Kids",m0:"Any discount",m30:"30% and more",m40:"40% and more",m50:"50% and more",sd:"Biggest discount",spa:"Price: low to high",spd:"Price: high to low",se:"Biggest savings ($)",promos:"Current sales",howH:"How it works",how1:"Every item comes from the “sale” or “deals” page of a retailer that sells in Canada, in Canadian dollars. We show the sale price, the regular price listed by the store and the calculated discount.",how2:"The “See the deal” button takes you to the retailer: that's where you buy, and its terms (shipping, returns, available sizes) apply.",affH:"Affiliate links",aff1:"Rabais Boréal is free. When you buy after clicking “See the deal”, we may receive a commission from the retailer or an affiliate partner. It doesn't change your price, and items are chosen only by the size of the discount.",knowH:"Good to know",know1:"Stock and prices change every day, especially around Boxing Day. Always check the final price before paying.",know2:"For some stores (MEC, Gap, Best Buy), the link goes to the deals page rather than the product page. At Best Buy, the regular price is estimated from the “save” amount shown.",f1:"Rabais Boréal — Canadian deals",f2:"Affiliate links: we may earn a commission. · Updated: {d}",f3:"Contact",f4:"Privacy",f5:"Legal notice",nH:"The best sales, every Thursday.",nP:"One email a week with the biggest discounts. Free, unsubscribe in one click.",nB:"Sign me up",ne:"you@email.ca",nOk:"Your email app will open: just send the message to confirm."}}};
const CATH={v:["Clothing on sale","Coats, sweaters, jeans and activewear on sale at Canadian stores, checked every day."],c:["Shoes on sale","Winter boots, sneakers, heels and running shoes on sale at Canadian stores, checked every day."],s:["Bags & accessories on sale","Bags, scarves, hats and accessories on sale at Canadian stores, checked every day."],p:["Sports & winter gear on sale","Skis, helmets, skates, snowshoes and outdoor gear on sale at Canadian stores, checked every day."],e:["Electronics on sale","Headphones, TVs, tablets, laptops and gaming on sale at Canadian stores, checked every day."],m:["Home deals","Home, kitchen and decor on sale at Canadian stores, checked every day."]};
if(PAGE){T.en.s.h1=CATH[PAGE][0];T.en.s.lead=CATH[PAGE][1]}
Object.assign(T.en.s,{home:"All deals",seeAll:"See all",seeAllN:n=>"See all "+n+" deals"});
// mémoriser le texte français d'origine
T.fr.s={};document.querySelectorAll("[data-i]").forEach(e=>T.fr.s[e.dataset.i]=e.innerHTML.replace(/<span class="upd"><\/span>/g,"{d}"));T.fr.s.q=$("q").placeholder;T.fr.s.ne=$("ne").placeholder;T.fr.s.nOk="Votre logiciel de courriel va s'ouvrir : envoyez simplement le message pour confirmer.";T.fr.s.seeAll="Voir tout";T.fr.s.seeAllN=n=>"Voir les "+n+" aubaines";
let lang="fr";try{lang=localStorage.getItem("lang")||((navigator.language||"").toLowerCase().startsWith("fr")?"fr":"en")}catch(e){lang=(navigator.language||"").toLowerCase().startsWith("en")?"en":"fr"}
const nm=x=>lang==="en"&&x.en?x.en:x.n;
const f=n=>n.toLocaleString(T[lang].loc,{style:"currency",currency:"CAD"});
const pc=d=>lang==="en"?d+"%":d+" %";
let stores=[],best,hero;
let cat="",pg=1;
const PER=24; // articles par page

const drawStatic=()=>{const t=T[lang];
  document.documentElement.lang=lang;document.title=PAGE?t.s.h1+" — Rabais Boréal":t.title;
  const dt=UPD?new Date(UPD+"T12:00:00").toLocaleDateString(t.loc,{day:"numeric",month:"long",year:"numeric"}):"…";
  document.querySelectorAll("[data-i]").forEach(e=>{const v=t.s[e.dataset.i];if(v)e.textContent=v.replace("{d}",dt)});
  $("q").placeholder=t.s.q;$("ne").placeholder=t.s.ne;
  $("lang").textContent=t.btn;$("lang").setAttribute("aria-label",t.btnL);
  if(!D.length){if(LOADED){$("secs").hidden=true;$("res").hidden=false}if(LOADED)$("grid").innerHTML=`<p class="empty">${t.stale}</p>`;else if(!$("grid").querySelector(".card"))$("grid").innerHTML=`<p class="empty">${lang==="en"?"Loading deals…":"Chargement des soldes…"}</p>`;return}
  $("sN").textContent=D.length;$("sS").textContent=stores.length;$("sM").textContent="-"+pc(best.d);
  // Encadré du haut : 3 coups de cœur du quotidien, abordables (vêtements, chaussures, sacs ; 10 à 75 $), 1 par magasin, plus gros rabais
  const TOPN=3,TOPMAX=75,daily=x=>["v","c","s"].includes(x.c)&&x.p>=10&&x.p<=TOPMAX;
  const tops=[],used=new Set();
  const addTops=list=>{for(const x of list){if(tops.length>=TOPN)break;if(!used.has(x.s)&&!tops.includes(x)){tops.push(x);used.add(x.s)}}};
  addTops([...D].filter(x=>daily(x)&&x.d>=30).sort((a,b)=>b.d-a.d||a.p-b.p));
  addTops([...D].filter(daily).sort((a,b)=>b.d-a.d||a.p-b.p));
  for(const x of [...D].filter(x=>x.p<=150).sort((a,b)=>b.d-a.d)){if(tops.length>=TOPN)break;if(!tops.includes(x))tops.push(x)}
  const en=lang==="en",fete=document.documentElement.classList.contains("fetes");
  const tree='<svg class="tree" viewBox="0 0 120 150" aria-hidden="true"><polygon points="60,4 66,18 81,18 69,27 74,41 60,32 46,41 51,27 39,18 54,18" fill="#ffd23f"/><polygon points="60,30 96,74 24,74" fill="#1f8a4c"/><polygon points="60,52 106,104 14,104" fill="#17733f"/><polygon points="60,78 116,136 4,136" fill="#125e33"/><rect x="52" y="136" width="16" height="12" rx="2" fill="#8b5a2b"/><path d="M34 70 Q60 82 86 66 M24 100 Q60 114 98 96 M14 132 Q60 146 108 128" stroke="#fff" stroke-width="1.5" fill="none" opacity=".55"/><g class="bulbs"><circle cx="44" cy="74" r="4.5" fill="#ff4d4d"/><circle cx="74" cy="72" r="4.5" fill="#7cc3ff"/><circle cx="32" cy="100" r="4.5" fill="#ffd23f"/><circle cx="60" cy="106" r="4.5" fill="#ff4d4d"/><circle cx="88" cy="99" r="4.5" fill="#4cd4ff"/><circle cx="22" cy="132" r="4.5" fill="#7cc3ff"/><circle cx="50" cy="139" r="4.5" fill="#ffd23f"/><circle cx="80" cy="137" r="4.5" fill="#ff4d4d"/><circle cx="104" cy="129" r="4.5" fill="#ffd23f"/></g></svg>';
  const lights='<svg class="tlights" viewBox="0 0 400 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 Q25 22 50 8 T100 8 T150 8 T200 8 T250 8 T300 8 T350 8 T400 8" stroke="#0b2f36" stroke-width="2" fill="none"/>'+[...Array(16)].map((_,i)=>`<circle class="b${i%4}" cx="${12+i*25}" cy="${i%2?11:16}" r="5"/>`).join("")+'</svg>';
  $("topDeal").innerHTML=`<div class="tops-h">${fete?tree:""}<h2>${fete?(en?"Holiday top picks":"Coups de cœur des Fêtes"):(en?"Today's top picks":"Coups de cœur du jour")}</h2><p>${en?"3 everyday deals under $"+TOPMAX:"3 aubaines du quotidien à moins de "+TOPMAX+" $"}</p>${fete?lights:""}</div>`+
    `<div class="trows">${tops.map(x=>`<a class="trow" href="${esc(L(x.u))}" target="_blank" rel="sponsored noopener"><span class="ticon">${ICO[x.c]}<span class="tpct">-${pc(x.d)}</span></span><span class="tinfo"><span class="tstore">${esc(x.s)}</span><span class="tname">${esc(nm(x))}</span></span><span class="tprice"><b>${f(x.p)}</b><s>${f(x.o)}</s></span></a>`).join("")}</div>`+
    `<p class="tops-f">${en?"Prices checked today · they can change":"Prix vérifiés aujourd'hui · ils peuvent changer"}</p>`;
  $("pl").innerHTML=P.map(p=>`<div><b>${(p.upTo?t.upTo+" ":"")+esc(pc(p.pct))}</b><strong>${esc(lang==="en"?p.nameEn:p.name)}</strong><p>${esc(lang==="en"?p.en:p.fr)}</p><a href="${esc(L(p.u))}" target="_blank" rel="sponsored noopener">${t.goP}</a></div>`).join("");
  drawWho();drawChips();draw()};
const drawWho=()=>{const L2=WHO_L[lang],ge=$("ge").value;$("who").setAttribute("aria-label",L2.lbl);$("who").innerHTML=WHO.map(g=>`<button type="button" data-g="${g}" aria-pressed="${g===ge}">${L2[g]}</button>`).join("")};
const drawChips=()=>{const t=T[lang];$("cats").innerHTML=`<a href="/"${PAGE?"":' aria-current="page"'}>${esc(t.s.home||"Accueil")}</a>`+Object.entries(t.cat).map(([k,l])=>`<a href="/${SLUG[k]}"${k===PAGE?' aria-current="page"':""}>${esc(l)}</a>`).join("")};
const card=x=>{const t=T[lang];return `<article class="card"><button type="button" class="bell${hasAlert(x.u)?" on":""}" data-u="${esc(x.u)}" aria-label="${lang==="en"?"Price alert":"Alerte de prix"}" title="${lang==="en"?"Alert me when the price drops":"M'avertir quand le prix baisse"}">${BELL}</button><div class="ill">${ICO[x.c]}<span class="pct${x.d>=50?" hot":""}">-${pc(x.d)}</span></div><div class="body"><span class="store">${esc(x.s)}</span><h3>${esc(nm(x))}</h3><span class="meta">${esc(t.cat[x.c])} · ${esc(t.g[x.g])}</span><div class="pr"><b>${f(x.p)}</b><s>${f(x.o)}</s><em>${t.save} ${f(x.e)}</em></div><span class="chk">${t.chk} ${new Date(x.seen+"T12:00:00").toLocaleDateString(t.loc,{day:"numeric",month:"short"})}</span><a class="go" href="${esc(L(x.u))}" target="_blank" rel="sponsored noopener">${t.go}</a></div></article>`};


// ===== Alertes de prix =====
const BELL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0-6 6v3.6L4.3 16a1 1 0 0 0 .9 1.4h13.6a1 1 0 0 0 .9-1.4L18 12.6V9a6 6 0 0 0-6-6Z" fill="currentColor"/><path d="M9.5 19a2.5 2.5 0 0 0 5 0" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const AK="alertes";
const getA=()=>{try{return JSON.parse(localStorage.getItem(AK)||"[]")}catch(e){return[]}};
const setA=a=>{try{localStorage.setItem(AK,JSON.stringify(a))}catch(e){}alertBtn()};
const hasAlert=u=>getA().some(a=>a.k==="p"&&a.u===u);
const aMatches=a=>{const src=ALLD.length?ALLD:D;
  if(a.k==="p")return src.filter(x=>x.u===a.u&&((a.tp&&x.p<=a.tp)||(a.td&&x.d>=a.td)));
  const terms=qTerms(a.q);return src.filter(x=>hit(x,terms)&&forWho(x,a.g||"")&&x.d>=(a.td||0)&&(!a.tp||x.p<=a.tp))};
const aLabel=a=>{const en=lang==="en";
  if(a.k==="p")return (a.tp?(en?"price "+f(a.tp)+" or less":"prix de "+f(a.tp)+" ou moins"):(en?pc(a.td)+" off or more":"rabais de "+pc(a.td)+" ou plus"));
  return "« "+a.q+" »"+(a.g?" · "+T[lang].g[a.g]:"")+" · "+(en?pc(a.td)+" off or more":"rabais de "+pc(a.td)+" ou plus")+(a.tp?(en?" · max "+f(a.tp):" · max "+f(a.tp)):"")};
let dlg;
const openDlg=html=>{if(!dlg){dlg=document.createElement("dialog");dlg.id="adlg";document.body.append(dlg);
    dlg.addEventListener("click",e=>{if(e.target===dlg||e.target.closest(".x"))dlg.close()})}
  dlg.innerHTML=`<div class="ab"><button type="button" class="x" aria-label="${lang==="en"?"Close":"Fermer"}">×</button>${html}</div>`;dlg.showModal()};
const mailPart=()=>{const en=lang==="en";return ALERT_ACTION?`<label class="af">${en?"Email (optional) — we'll write you when it happens":"Courriel (facultatif) — on vous écrit dès que c'est atteint"}<input type="email" name="em" autocomplete="email" placeholder="${en?"you@example.com":"vous@exemple.com"}"></label><p class="fine">${en?"One email to confirm, then only when your alert is reached. Unsubscribe in one click.":"Un courriel pour confirmer, puis seulement quand votre alerte est atteinte. Désabonnement en un clic."} <a href="/confidentialite">${en?"Privacy":"Confidentialité"}</a></p>`
  :`<p class="fine">${en?"You'll see the alert on this site, on this device, as soon as it is reached.":"Vous verrez l'alerte sur ce site, sur cet appareil, dès qu'elle est atteinte."}</p>`};
const sendMail=(a,em)=>{if(!ALERT_ACTION||!em)return;
  const seen=a.k==="q"?aMatches(a).map(x=>x.u).join("\n"):"";
  fetch(ALERT_ACTION,{method:"POST",mode:"no-cors",body:new URLSearchParams({email:em,k:a.k,u:a.u||"",n:a.n||"",s:a.s||"",tp:a.tp||"",td:a.td||"",q:a.q||"",g:a.g||"",lang,seen})}).catch(()=>{})};
const itemDlg=u=>{const x=(ALLD.length?ALLD:D).find(x=>x.u===u);if(!x)return;const en=lang==="en";
  const ex=getA().find(a=>a.k==="p"&&a.u===u);
  const tp=Math.max(1,Math.floor(x.p*.85)),td=Math.min(90,Math.ceil((x.d+10)/5)*5);
  openDlg(`<h2>${BELL}${en?"Price alert":"Alerte de prix"}</h2><p class="ait"><b>${esc(nm(x))}</b><br>${esc(x.s)} · ${en?"now":"en ce moment"} <b>${f(x.p)}</b> (-${pc(x.d)})</p>
  <form class="aform"><fieldset><legend>${en?"Alert me when…":"M'avertir quand…"}</legend>
  <label class="ar"><input type="radio" name="m" value="p" checked> ${en?"the price is at":"le prix est à"} <input type="number" name="tp" min="1" step="0.01" value="${tp}" inputmode="decimal"> $ ${en?"or less":"ou moins"}</label>
  <label class="ar"><input type="radio" name="m" value="d"> ${en?"the discount reaches":"le rabais atteint"} <input type="number" name="td" min="5" max="95" step="5" value="${td}" inputmode="numeric"> % ${en?"or more":"ou plus"}</label></fieldset>
  ${mailPart()}<div class="abtn">${ex?`<button type="button" class="del" data-id="${ex.id}">${en?"Remove alert":"Supprimer l'alerte"}</button>`:""}<button type="submit" class="ok">${BELL}${ex?(en?"Update alert":"Modifier l'alerte"):(en?"Create alert":"Créer l'alerte")}</button></div></form>`);
  const fm=dlg.querySelector("form");
  fm.querySelectorAll('input[type=number]').forEach(i=>i.addEventListener("focus",()=>{fm.m.value=i.name==="tp"?"p":"d"}));
  fm.addEventListener("submit",e=>{e.preventDefault();const m=fm.m.value,v=+fm[m==="p"?"tp":"td"].value;if(!(v>0))return;
    const a={id:ex?ex.id:Date.now().toString(36),k:"p",u:x.u,n:x.n,en:x.en||"",s:x.s,p0:x.p,tp:m==="p"?v:0,td:m==="d"?v:0,at:Date.now()};
    setA([...getA().filter(b=>b.id!==a.id),a]);sendMail(a,fm.em&&fm.em.value.trim());done(a)});
  const dl=fm.querySelector(".del");if(dl)dl.addEventListener("click",()=>{setA(getA().filter(b=>b.id!==dl.dataset.id));dlg.close();redraw()})};
const qDlg=q=>{const en=lang==="en",g=$("ge").value;
  openDlg(`<h2>${BELL}${en?"Search alert":"Alerte de recherche"}</h2><p class="ait">${en?"Tell me about new deals for":"M'avertir des nouveaux rabais pour"} <b>« ${esc(q)} »</b>${g?" · "+esc(T[lang].g[g]):""}</p>
  <form class="aform"><label class="ar">${en?"Minimum discount":"Rabais minimum"} <select name="td">${[30,40,50,60,70].map(n=>`<option value="${n}"${n===50?" selected":""}>${pc(n)}</option>`).join("")}</select></label>
  <label class="ar">${en?"Maximum price (optional)":"Prix maximum (facultatif)"} <input type="number" name="tp" min="1" step="1" inputmode="decimal" placeholder="—"> $</label>
  ${mailPart()}<div class="abtn"><button type="submit" class="ok">${BELL}${en?"Create alert":"Créer l'alerte"}</button></div></form>`);
  const fm=dlg.querySelector("form");
  fm.addEventListener("submit",e=>{e.preventDefault();
    const a={id:Date.now().toString(36),k:"q",q,g,td:+fm.td.value,tp:+fm.tp.value||0,at:Date.now()};
    a.vus=aMatches(a).map(x=>x.u);setA([...getA(),a]);sendMail(a,fm.em&&fm.em.value.trim());done(a)})};
const done=a=>{const en=lang==="en",now=a.k==="q"?a.vus.length:aMatches(a).length;
  dlg.querySelector(".ab").innerHTML=`<button type="button" class="x" aria-label="${en?"Close":"Fermer"}">×</button><h2>${BELL}${en?"Alert created":"Alerte créée"} ✓</h2><p>${esc(aLabel(a))}</p>
  <p>${a.k==="q"&&now?(en?now+" deal"+(now>1?"s":"")+" already match — new ones will be flagged when you come back.":now+" article"+(now>1?"s":"")+" correspond"+(now>1?"ent":"")+" déjà — les nouveaux vous seront signalés à votre retour."):a.k==="p"&&now?(en?"Good news: it's already reached!":"Bonne nouvelle : c'est déjà atteint !"):(en?"Prices are checked every morning. Come back to see if it's reached.":"Les prix sont vérifiés chaque matin. Revenez voir si c'est atteint.")}</p>
  <p class="fine">${en?"Your alerts: the 🔔 button at the bottom right.":"Vos alertes : le bouton 🔔 en bas à droite de l'écran."}</p>`;redraw()};
const redraw=()=>{const s=scrollY;draw();scrollTo(0,s)};
// Vérification au chargement : alertes atteintes
window.alertCheck=()=>{const A=getA();let ch=false;const hits=[];
  A.forEach(a=>{const m=aMatches(a);
    if(a.k==="p"){const x=m[0];if(x&&(!a.hitP||x.p<a.hitP)){hits.push({a,x});a.hitP=x.p;ch=true}}
    else{const v=new Set(a.vus||[]);m.filter(x=>!v.has(x.u)).forEach(x=>{hits.push({a,x});v.add(x.u);ch=true});a.vus=[...v]}});
  if(ch)setA(A);alertBtn();if(hits.length)showHits(hits)};
const showHits=hits=>{const en=lang==="en";let t=document.getElementById("ahits");if(!t){t=document.createElement("aside");t.id="ahits";document.body.append(t)}
  t.innerHTML=`<button type="button" class="x" aria-label="${en?"Close":"Fermer"}">×</button><h3>${BELL}${en?(hits.length>1?hits.length+" alerts reached!":"Your alert is reached!"):(hits.length>1?hits.length+" alertes atteintes !":"Votre alerte est atteinte !")}</h3>`+
  hits.slice(0,6).map(({a,x})=>`<a href="${esc(L(x.u))}" target="_blank" rel="sponsored noopener"><span>${esc(x.s)}</span><b>${esc(nm(x))}</b><em>${f(x.p)} <s>${f(x.o)}</s> · -${pc(x.d)}</em></a>`).join("")+(hits.length>6?`<p>+${hits.length-6}</p>`:"");
  t.querySelector(".x").onclick=()=>t.remove()};
const alertBtn=()=>{let b=document.getElementById("abtn");const A=getA();
  if(!A.length){if(b)b.remove();return}
  if(!b){b=document.createElement("button");b.type="button";b.id="abtn";document.body.append(b);b.addEventListener("click",listDlg)}
  b.innerHTML=BELL+`<span>${A.length}</span>`;b.setAttribute("aria-label",(lang==="en"?"My alerts: ":"Mes alertes : ")+A.length)};
const listDlg=()=>{const en=lang==="en",A=getA();
  openDlg(`<h2>${BELL}${en?"My alerts":"Mes alertes"}</h2>`+(A.length?`<ul class="alist">${A.map(a=>{const m=aMatches(a);
    return `<li><div><b>${a.k==="p"?esc(lang==="en"&&a.en?a.en:a.n):(en?"Search":"Recherche")}</b><span>${a.k==="p"?esc(a.s)+" · ":""}${esc(aLabel(a))}</span>${m.length?`<em class="yes">✓ ${en?"Reached":"Atteinte"}${a.k==="q"?" · "+m.length:""}</em>`:`<em>${en?"Waiting":"En attente"}</em>`}</div><button type="button" class="del" data-id="${a.id}" aria-label="${en?"Delete":"Supprimer"}">×</button></li>`}).join("")}</ul>`:`<p>${en?"No alerts yet.":"Aucune alerte pour l'instant."}</p>`)+
  `<p class="fine">${en?"Alerts are saved in this browser. Tap 🔔 on any deal to add one.":"Les alertes sont gardées dans ce navigateur. Touchez 🔔 sur un article pour en ajouter."}</p>`);
  dlg.querySelectorAll(".alist .del").forEach(b=>b.addEventListener("click",()=>{setA(getA().filter(a=>a.id!==b.dataset.id));listDlg();redraw()}));
  dlg.querySelectorAll(".alist li").forEach((li,i)=>{const a=A[i];const m=aMatches(a);if(!m.length)return;li.style.cursor="pointer";li.querySelector("div").addEventListener("click",()=>{dlg.close();if(a.k==="q"){location.href="/?q="+encodeURIComponent(a.q)}else window.open(L(m[0].u),"_blank","noopener")})})};
document.addEventListener("click",e=>{const b=e.target.closest(".bell");if(b){e.preventDefault();itemDlg(b.dataset.u);return}
  const q=e.target.closest(".qalert");if(q)qDlg(q.dataset.q)});

// ===== Recherche intelligente : sans accents, mots dans n'importe quel ordre, français ↔ anglais =====
const NRM=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/['’`´]/g,"").replace(/œ/g,"oe").replace(/æ/g,"ae");
const SYN=[
 ["manteau","coat","jacket","parka","veste","blouson","doudoune","puffer","anorak","overcoat","trench"],
 ["botte","boot","bottillon","chelsea"],
 ["chaussure","shoe","sneaker","soulier","espadrille","basket","trainer","loafer","derby","oxford","clog","sabot","mocassin","runner"],
 ["sac","bag","tote","backpack","purse","sacoche","fourre","pochette","clutch","crossbody"],
 ["chandail","sweater","pull","cardigan","tricot","knit","sweatshirt","hoodie","molleton","coton ouate","fleece","polaire","crewneck","turtleneck"],
 ["jean","denim"],
 ["pantalon","pant","jogger","legging","sweatpant","trouser","chino"],
 ["chemise","shirt","polo","blouse","tshirt","t-shirt","chemisier"],
 ["robe","dress","jupe","skirt"],
 ["tuque","beanie","bonnet","chapeau","hat","casquette"],
 ["gant","glove","mitaine","mitten"],
 ["foulard","scarf","echarpe"],
 ["ordinateur","laptop","notebook","computer","chromebook","ideapad","macbook"],
 ["ecouteur","headphone","earbud","casque","audio","airpod","openrun"],
 ["tele","tv","television","televiseur"],
 ["montre","watch"],
 ["cellulaire","phone","telephone","smartphone","galaxy","iphone","pixel"],
 ["tablette","tablet","ipad"],
 ["jeu","game","console","quest","playstation","xbox","nintendo","switch"],
 ["ski","snowboard","planche"],
 ["neige","snow","hiver","winter"],
 ["patin","skate"],
 ["randonnee","hiking","hike","trail","trek"],
 ["course","running","run"],
 ["homme","men","mens"],["femme","women","womens","woman","ladies"],["enfant","kid","junior","child","jeunesse"],["fille","girl"],["garcon","boy"],
 ["chaud","warm","insulated","isole","thermique","thermal"],
 ["impermeable","waterproof","gore","repellent","deperlant","rain","pluie"],
 ["laine","wool","merino","cachemire","cashmere"],
 ["cuir","leather","suede","daim","nubuck"],
 ["duvet","down"],
 ["pyjama","pajama","sleepwear"],
 ["cuisine","kitchen","cookware","casserole","poele"],["lit","bed","literie","bedding","drap","sheet","couette","duvet cover"],["serviette","towel"],
 ["lunette","sunglass","glass"],["bijou","jewel","jewellery","jewelry","collier","necklace","bracelet"],["ceinture","belt"],["portefeuille","wallet"]
].map(g=>g.map(NRM).filter(w=>!w.includes(" ")));
const stem=w=>w.length>3&&/[sx]$/.test(w)?w.slice(0,-1):w;
const qTerms=q=>NRM(q).split(/[^a-z0-9]+/).filter(Boolean).map(w=>{const s=stem(w);
  const g=SYN.filter(g=>g.some(m=>m===s||m===w));return {p:s,a:[...new Set(g.flat())].filter(x=>x!==s)}});
const HAY=new WeakMap();
const hay=x=>{let h=HAY.get(x);if(!h){h=NRM([x.n,x.en||"",x.s,CAT[x.c],T.en.cat[x.c],x.g,T.en.g[x.g]].join(" ")).split(/[^a-z0-9]+/).filter(Boolean);HAY.set(x,h)}return h};
// le mot tapé : début de mot ; ses synonymes : mot entier (ou pluriel)
const tm=(t,h)=>h.some(w=>w.startsWith(t.p)||t.a.some(a=>w===a||w===a+"s"||w===a+"es"));
const NAMEH=new WeakMap();
const score=(x,terms)=>{let h=NAMEH.get(x);if(!h){h=NRM([x.n,x.en||"",x.s].join(" ")).split(/[^a-z0-9]+/).filter(Boolean);NAMEH.set(x,h)}return terms.filter(t=>tm(t,h)).length};
const hit=(x,terms)=>{const h=hay(x);return terms.every(t=>tm(t,h))};
const draw=()=>{const t=T[lang];
  const qRaw=$("q").value.trim(),q=qRaw,terms=q?qTerms(q):[],st=$("st").value,ge=$("ge").value,mn=+$("mn").value,so=$("so").value;
  let r=D.filter(x=>(!cat||x.c===cat)&&(!st||x.s===st)&&forWho(x,ge)&&x.d>=mn&&(!terms.length||hit(x,terms)));
  if($("hq")&&document.activeElement!==$("hq"))$("hq").value=qRaw;
  const S={d:(a,b)=>b.d-a.d,pa:(a,b)=>a.p-b.p,pd:(a,b)=>b.p-a.p,e:(a,b)=>b.e-a.e};
  if(terms.length&&so==="d"){const sc=new Map(r.map(x=>[x,score(x,terms)]));r.sort((a,b)=>sc.get(b)-sc.get(a)||S.d(a,b))}else r.sort(S[so]);
  const home=!PAGE&&!q&&!st&&!mn;
  $("secs").hidden=!home;$("res").hidden=home;
  if(home){
    $("secs").innerHTML=Object.keys(SLUG).map(k=>{const it=r.filter(x=>x.c===k);if(!it.length)return"";
      return `<section class="sec"><div class="sec-h"><h2>${esc(t.cat[k])}<small>${t.cnt(it.length)}</small></h2><a href="/${SLUG[k]}">${t.s.seeAll||"Voir tout"} →</a></div><div class="grid">${it.slice(0,HOME_N).map(card).join("")}</div>${it.length>HOME_N?`<div class="more"><a href="/${SLUG[k]}">${(t.s.seeAllN||T.fr.s.seeAllN)(it.length)}</a></div>`:""}</section>`}).join("");
    if(!$("secs").innerHTML)$("secs").innerHTML=`<p class="empty">${t.none}</p>`;
    $("cnt").textContent="";$("pager").innerHTML="";return}
  const np=Math.max(1,Math.ceil(r.length/PER));if(pg>np)pg=np;if(pg<1)pg=1;
  const en=lang==="en";
  $("cnt").innerHTML=esc(q?(en?r.length+" result"+(r.length>1?"s":"")+" for “"+qRaw+"”":r.length+" résultat"+(r.length>1?"s":"")+" pour « "+qRaw+" »"):t.cnt(r.length))+esc(np>1?" · "+t.pgOf(pg,np):"")+(q?` <button type="button" class="qalert" data-q="${esc(qRaw)}">${BELL}${en?"Alert me about new deals":"M'avertir des nouveaux rabais"}</button>`:"");
  const nums=[];for(let i=1;i<=np;i++)if(i===1||i===np||Math.abs(i-pg)<=1)nums.push(i);else if(nums[nums.length-1]!=="…")nums.push("…");
  $("pager").innerHTML=np>1?`<button type="button" data-p="${pg-1}"${pg===1?" disabled":""}>${t.prev}</button>`+nums.map(i=>i==="…"?`<span class="gap">…</span>`:`<button type="button" data-p="${i}" aria-label="${t.pgL} ${i}"${i===pg?' aria-current="page"':""}>${i}</button>`).join("")+`<button type="button" data-p="${pg+1}"${pg===np?" disabled":""}>${t.next}</button>`:"";
  const sugg=(en?["coat","boots","Nike","bag","headphones","sweater"]:["manteau","bottes","Nike","sac","écouteurs","chandail"]).map(w=>`<button type="button" class="sg" data-q="${w}">${w}</button>`).join("");
  const none=q?`<div class="empty nores"><p>${en?"No deals match “"+esc(qRaw)+"” right now.":"Aucun solde ne correspond à « "+esc(qRaw)+" » pour le moment."}</p>${PAGE?`<p><a class="all" href="/?q=${encodeURIComponent(qRaw)}">${en?"Search all departments →":"Chercher dans tous les rayons →"}</a></p>`:""}<p class="sgs">${en?"Try:":"Essayez :"} ${sugg}</p></div>`:`<p class="empty">${t.none}</p>`;
  $("grid").innerHTML=r.length?r.slice((pg-1)*PER,pg*PER).map(card).join(""):none;
};

const init=j=>{
  UPD=j.updated||"";P=j.promos||[];LOADED=true;
  const now=Date.now(),age=x=>x.seen?(now-new Date(x.seen+"T12:00:00").getTime())/864e5:Infinity;
  D=(j.deals||[]).filter(x=>x&&x.p>0&&x.o>x.p&&x.u&&age(x)<=MAXJ).map(x=>({...x,d:Math.round((1-x.p/x.o)*100),e:x.o-x.p}));
  ALLD=D;
  if(PAGE)D=D.filter(x=>x.c===PAGE);
  stores=[...new Set(D.map(x=>x.s))].sort();
  $("st").innerHTML=`<option value="" data-i="all">${esc(T[lang].s.all)}</option>`+stores.map(s=>`<option>${esc(s)}</option>`).join("");
  best=[...D].sort((a,b)=>b.d-a.d)[0];
  hero=[...D].filter(x=>x.d>=35).sort((a,b)=>b.e-a.e)[0]||best;
  drawStatic();if(window.alertCheck)alertCheck()};
(()=>{const sel=$("ge");sel.hidden=true;
  if(![...sel.options].some(o=>o.value==="Fille"))sel.insertAdjacentHTML("beforeend",'<option value="Fille">Fille</option><option value="Garçon">Garçon</option>');
  const w=document.createElement("div");w.id="who";w.className="who";w.setAttribute("role","group");$("deals").querySelector(".w").prepend(w);
  const p=new URLSearchParams(location.search).get("pour");if(p&&SLUG_G[p.toLowerCase()])sel.value=SLUG_G[p.toLowerCase()];
  w.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;sel.value=b.dataset.g;pg=1;
    const u=new URL(location.href);const k=Object.keys(SLUG_G).find(s=>SLUG_G[s]===b.dataset.g);if(k)u.searchParams.set("pour",k);else u.searchParams.delete("pour");history.replaceState(null,"",u);
    drawWho();draw()});
  drawWho();
  // Affichage : grille (cartes) ou liste (lignes compactes), mémorisé dans le navigateur
  const v=document.createElement("div");v.className="view";v.setAttribute("role","group");w.after(v);
  let mode="grille";try{mode=localStorage.getItem("vue")||"grille"}catch(e){}
  const icG='<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="2" width="7" height="7" rx="1.5"/><rect x="11" y="2" width="7" height="7" rx="1.5"/><rect x="2" y="11" width="7" height="7" rx="1.5"/><rect x="11" y="11" width="7" height="7" rx="1.5"/></svg>';
  const icL='<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="3" width="16" height="3" rx="1.5"/><rect x="2" y="8.5" width="16" height="3" rx="1.5"/><rect x="2" y="14" width="16" height="3" rx="1.5"/></svg>';
  const drawView=()=>{const en=lang==="en";document.documentElement.classList.toggle("listv",mode==="liste");v.setAttribute("aria-label",en?"Display":"Affichage");
    v.innerHTML=`<button type="button" data-v="grille" aria-pressed="${mode==="grille"}">${icG}<span>${en?"Grid":"Grille"}</span></button><button type="button" data-v="liste" aria-pressed="${mode==="liste"}">${icL}<span>${en?"List":"Liste"}</span></button>`};
  v.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;mode=b.dataset.v;try{localStorage.setItem("vue",mode)}catch(e){}drawView()});
  drawView();$("lang").addEventListener("click",()=>setTimeout(drawView))})();
// liens de catégorie : garder le choix « Pour qui »
document.addEventListener("click",e=>{const a=e.target.closest("#cats a, .sec-h a, .more a");if(!a)return;const g=$("ge").value;const k=Object.keys(SLUG_G).find(s=>SLUG_G[s]===g);if(k){e.preventDefault();location.href=a.getAttribute("href")+"?pour="+k}});
// ===== Meilleures ventes Amazon.ca (pages officielles, toujours à jour) =====
const AMZ_TAG="rabaisboreal-20"; // identifiant Partenaires Amazon
const AMZ=[["electronics","Électronique","Electronics",'<path d="M4 6h16v10H4zM2 18h20" stroke="currentColor" stroke-width="2" fill="none"/>'],
 ["fashion","Mode","Fashion",'<path d="M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3c-.5 2-2 3-4 3s-3.5-1-4-3z" fill="currentColor"/>'],
 ["toys","Jouets","Toys",'<circle cx="12" cy="9" r="5" fill="currentColor"/><path d="M5 21c1-4 4-6 7-6s6 2 7 6z" fill="currentColor"/>'],
 ["beauty","Beauté","Beauty",'<path d="M9 2h6v5H9zM7 9h10v13H7z" fill="currentColor"/>'],
 ["kitchen","Maison et cuisine","Home & kitchen",'<path d="M12 3 2 11h3v10h14V11h3z" fill="currentColor"/>'],
 ["sports","Sports et plein air","Sports & outdoors",'<path d="M3 20 10 7l4 6 3-4 4 11z" fill="currentColor"/>'],
 ["videogames","Jeux vidéo","Video games",'<rect x="2" y="7" width="20" height="11" rx="5" fill="currentColor"/>'],
 ["","Top 100 tout Amazon","Amazon top 100",'<path d="M12 2l3 7h7l-5.5 4.5 2 7.5L12 17l-6.5 4 2-7.5L2 9h7z" fill="currentColor"/>']];
const amzUrl=s=>"https://www.amazon.ca/gp/bestsellers"+(s?"/"+s:"")+"?tag="+AMZ_TAG;
// Bandeau « Ce qui se vend le plus sur Amazon.ca » sous l'en-tête (pages officielles d'Amazon, toujours à jour)
const AMZF=[
 ["https://www.amazon.ca/deals","Offres du jour","Today's deals","Les rabais du jour sur Amazon.ca","Amazon.ca's deals of the day",'<path d="M3 12 12 3h9v9l-9 9z" fill="currentColor"/><circle cx="16.5" cy="7.5" r="1.8" fill="#fff"/>'],
 ["https://www.amazon.ca/gp/bestsellers","Meilleures ventes","Best sellers","Le top 100, mis à jour souvent","The top 100, updated often",'<path d="M12 2l3 7h7l-5.5 4.5 2 7.5L12 17l-6.5 4 2-7.5L2 9h7z" fill="currentColor"/>'],
 ["https://www.amazon.ca/gp/movers-and-shakers","En forte hausse","Movers & shakers","Les produits dont les ventes explosent","Products whose sales are soaring",'<path d="M3 17l6-6 4 4 8-8M15 7h6v6" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],
 ["https://www.amazon.ca/gp/most-wished-for","Les plus souhaités","Most wished for","Les plus ajoutés aux listes de souhaits","Most added to wish lists",'<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="currentColor"/>']];
(()=>{if(PAGE)return;const hero=document.querySelector(".hero");if(!hero)return;const f=document.createElement("section");f.className="amzf";hero.after(f);
  const draw=()=>{const en=lang==="en";
    f.innerHTML=`<div class="w"><div class="amzf-h"><h2>${en?"What's selling most on Amazon.ca right now":"Ce qui se vend le plus sur Amazon.ca en ce moment"}</h2><p>${en?"Amazon's own live rankings, updated around the clock.":"Les classements officiels d'Amazon, mis à jour en continu."}</p></div><div class="amzf-g">${AMZF.map(([u,fr,enl,dfr,den,ic])=>`<a href="${u}?tag=${AMZ_TAG}" target="_blank" rel="sponsored noopener"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><b>${en?enl:fr}</b><span>${en?den:dfr}</span><em>${en?"See on Amazon.ca →":"Voir sur Amazon.ca →"}</em></a>`).join("")}</div><small>${en?"As an Amazon Associate, Rabais Boréal earns from qualifying purchases.":"En tant que Partenaire Amazon, Rabais Boréal réalise un bénéfice sur les achats remplissant les conditions requises."}</small></div>`};
  draw();$("lang").addEventListener("click",()=>setTimeout(draw))})();
(()=>{if(PAGE)return;const main=document.querySelector("main");const sec=document.createElement("section");sec.className="amz";sec.id="amazon";main.after(sec);
  const foot=document.querySelector("footer .w");const disc=document.createElement("small");disc.className="amzdisc";foot.appendChild(disc);
  const drawAmz=()=>{const en=lang==="en";
    sec.innerHTML=`<div class="w"><div class="amz-h"><h2>${en?"Amazon.ca best sellers":"Meilleures ventes Amazon.ca"}</h2><p>${en?"Amazon's most popular products right now, updated frequently by Amazon. Pick a category:":"Les produits les plus vendus en ce moment sur Amazon.ca, mis à jour régulièrement par Amazon. Choisissez une catégorie :"}</p></div><div class="amz-g">${AMZ.map(([s,fr,enl,ic])=>`<a href="${amzUrl(s)}" target="_blank" rel="sponsored noopener"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><span>${en?enl:fr}</span><em>${en?"See the top sellers →":"Voir les meilleures ventes →"}</em></a>`).join("")}</div></div>`;
    disc.textContent=en?"As an Amazon Associate, Rabais Boréal earns from qualifying purchases.":"En tant que Partenaire Amazon, Rabais Boréal réalise un bénéfice sur les achats remplissant les conditions requises."};
  drawAmz();$("lang").addEventListener("click",()=>setTimeout(drawAmz))})();
// ===== Habillage des Fêtes : du 1er décembre au 6 janvier =====
(()=>{const now=new Date(),m=now.getMonth(),d=now.getDate();
  if(!((m===11)||(m===0&&d<=6)))return;
  document.documentElement.classList.add("fetes");
  const y=m===11?now.getFullYear():now.getFullYear()-1;
  const box=new Date(y,11,26),days=Math.ceil((box-new Date(now.getFullYear(),m,d))/864e5);
  const tree='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2 3h-1l3 4h-1.5l3.5 5h-2l4 5H4l4-5H6l3.5-5H8l3-4h-1z" fill="#4cd47a"/><rect x="10.5" y="18" width="3" height="4" fill="#8b5a2b"/><circle cx="12" cy="1.8" r="1.4" fill="#ffd23f"/></svg>';
  const msg=()=>{const en=lang==="en";
    if(m===11&&days>1)return en?`Happy Holidays! Boxing Day in <b>${days} days</b> — the biggest sales of the year are coming.`:`Joyeuses Fêtes ! Boxing Day dans <b>${days} jours</b> — les plus gros soldes de l'année arrivent.`;
    if(m===11&&days===1)return en?`Merry Christmas Eve! <b>Boxing Day is tomorrow</b>.`:`Joyeux réveillon ! <b>Le Boxing Day, c'est demain</b>.`;
    if(m===11&&days===0)return en?`<b>It's Boxing Day!</b> Prices are dropping everywhere.`:`<b>C'est le Boxing Day !</b> Les prix baissent partout.`;
    if(m===11)return en?`<b>Boxing Week</b> continues until December 31.`:`La <b>semaine du Boxing Day</b> continue jusqu'au 31 décembre.`;
    return en?`<b>Happy New Year!</b> The last holiday deals are here.`:`<b>Bonne année !</b> Voici les dernières aubaines des Fêtes.`};
  let on=true;try{on=localStorage.getItem("neige")!=="0"}catch(e){}
  const bar=document.createElement("div");bar.className="xmas";bar.setAttribute("role","note");
  document.querySelector("header").after(bar);
  const drawBar=()=>{const en=lang==="en";bar.innerHTML=`<div class="w">${tree}<span>${msg()}</span>${tree}<button type="button" id="snowBtn" aria-pressed="${on}">${on?(en?"❄ Stop snow":"❄ Arrêter la neige"):(en?"❄ Let it snow":"❄ Faire neiger")}</button></div>`;
    $("snowBtn").onclick=()=>{on=!on;try{localStorage.setItem("neige",on?"1":"0")}catch(e){}snow(on);drawBar()}};
  // neige légère sur un canevas, sans bloquer les clics
  let cv,raf;const snow=go=>{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    if(!go){if(cv){cancelAnimationFrame(raf);cv.remove();cv=null}return}
    if(cv)return;cv=document.createElement("canvas");cv.id="snow";cv.setAttribute("aria-hidden","true");document.body.appendChild(cv);
    const c=cv.getContext("2d");let W,H,F;const size=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight;F=Array.from({length:Math.min(90,Math.round(W/16))},()=>({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*2.6,s:.3+Math.random()*.9,w:Math.random()*6.28}))};
    size();addEventListener("resize",size);
    const tick=()=>{c.clearRect(0,0,W,H);c.fillStyle="rgba(255,255,255,.85)";c.shadowColor="rgba(8,59,69,.35)";c.shadowBlur=2;
      for(const f of F){f.y+=f.s;f.w+=.01;f.x+=Math.sin(f.w)*.4;if(f.y>H+4){f.y=-4;f.x=Math.random()*W}c.beginPath();c.arc(f.x,f.y,f.r,0,6.28);c.fill()}
      raf=requestAnimationFrame(tick)};tick()};
  drawBar();snow(on);
  $("lang").addEventListener("click",()=>setTimeout(drawBar));
})();
fetch("/deals.json?v="+Date.now()).then(r=>{if(!r.ok)throw 0;return r.json()}).then(init).catch(()=>{$("grid").innerHTML=`<p class="empty">${lang==="en"?"Deals could not load. Please refresh the page.":"Les soldes n'ont pas pu se charger. Rechargez la page."}</p>`});
drawStatic();
$("lang").addEventListener("click",()=>{lang=lang==="fr"?"en":"fr";try{localStorage.setItem("lang",lang)}catch(e){}drawStatic()});
if(NEWS_ACTION)$("nf").action=NEWS_ACTION;
$("nf").addEventListener("submit",e=>{if(NEWS_ACTION)return;e.preventDefault();const m=$("ne").value.trim();if(!m)return;
  location.href="mailto:rabaisboreal@gmail.com?subject="+encodeURIComponent("Inscription infolettre / Newsletter signup")+"&body="+encodeURIComponent((lang==="en"?"Please add this address to the newsletter: ":"Merci d'inscrire cette adresse à l'infolettre : ")+m);
  $("nm").textContent=T[lang].s.nOk});
(()=>{ // Recherche : en-tête sur toutes les pages, ?q= dans l'adresse
  const hw=document.querySelector("header .w"),f=document.createElement("form");
  f.className="hs";f.action="/";f.method="get";f.setAttribute("role","search");
  f.innerHTML='<input id="hq" name="q" type="search" autocomplete="off" enterkeyhint="search"><button type="submit" aria-label="Rechercher"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>';
  hw.insertBefore(f,hw.querySelector("nav"));
  const ph=()=>{const en=lang==="en";$("hq").placeholder=en?"Search items, brands…":"Rechercher un article, une marque…";f.querySelector("button").setAttribute("aria-label",en?"Search":"Rechercher")};
  ph();$("lang").addEventListener("click",()=>setTimeout(ph));
  const sync=()=>{if(PAGE)return;const u=new URL(location.href),v=$("q").value.trim();if(v)u.searchParams.set("q",v);else u.searchParams.delete("q");history.replaceState(null,"",u)};
  const go=v=>{$("q").value=v;pg=1;draw();sync();$("deals").scrollIntoView({behavior:"smooth",block:"start"})};
  f.addEventListener("submit",e=>{const v=$("hq").value.trim();if(PAGE&&v)return; // page catégorie : on cherche dans tous les rayons
    e.preventDefault();go(v)});
  $("q").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();$("q").blur();$("deals").scrollIntoView({behavior:"smooth",block:"start"})}});
  $("q").addEventListener("input",sync);
  $("grid").addEventListener("click",e=>{const b=e.target.closest(".sg");if(b)go(b.dataset.q)});
  const q0=new URLSearchParams(location.search).get("q");if(q0){$("q").value=q0;$("hq").value=q0;draw();setTimeout(()=>$("deals").scrollIntoView({block:"start"}),60)}
})();
["q","st","ge","mn","so"].forEach(id=>$(id).addEventListener("input",()=>{pg=1;draw()}));
$("pager").addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.disabled)return;pg=+b.dataset.p;draw();$("res").scrollIntoView({behavior:"smooth",block:"start"})});
}
