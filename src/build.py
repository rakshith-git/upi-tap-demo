"""Builds index.html: one file with the menu, styles, script and only the letters it uses."""
import base64,io,json,re,gzip,os
from fontTools import subset
from fontTools.ttLib import TTFont
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),".."))
SHOP="Tapri"
ITEMS=[["chai","Cutting chai",15,"chai"],["samosa","Samosa",20,"samosa"],["coffee","Filter coffee",25,"coffee"],["vadapav","Vada pav",30,"vada pav"],["idli","Idli vada",50,"idli vada"],["dosa","Masala dosa",80,"dosa"],["poha","Poha",35,"poha"],["coldcoffee","Cold coffee",70,"cold coffee"],["lassi","Lassi",45,"lassi"]]
col=json.load(open("src/colors.json"))
def font(p,t):
    f=TTFont(p);o=subset.Options();o.flavor="woff2";o.layout_features=["kern"];o.hinting=False;o.name_IDs=[]
    s=subset.Subsetter(o);s.populate(text=t);s.subset(f);f.flavor="woff2";b=io.BytesIO();f.save(b);print(os.path.basename(p),len(b.getvalue()),"bytes")
    assert all(ord(c) in f.getBestCmap() for c in t),"missing letters"
    return base64.b64encode(b.getvalue()).decode()
ui="0123456789₹.,+ Continue Your usual Last time extra Other amount Open with GPay PhonePe Paytm Who gets the money? Save and make QR"
read=lambda p:open(p,encoding="utf-8").read()
css=read("src/style.css").replace("%SIGN%",font("src/fonts/Shrikhand.ttf",SHOP)).replace("%BOARD%",font("src/fonts/Khand.ttf","".join(sorted(set(ui+"".join(i[1]+i[3] for i in ITEMS)+"items")))))
css=re.sub(r"/\*.*?\*/","",css,flags=re.S);css=re.sub(r"\s*\n\s*","",css)
lis="".join(f'<li><button class="add" aria-label="{n}, ₹{p}"><span class="pic" style="background:{col[k]}"><img src="img/{k}.webp" alt="" draggable="false" decoding="async" {"fetchpriority=high" if i<3 else "loading=lazy" if i>4 else ""}></span><span class="lab"><span>{n}</span><span>₹{p}</span></span></button><b class="n" aria-hidden="true"></b><button class="less" tabindex="-1" aria-label="One less {n}"><i></i></button></li>' for i,(k,n,p,_) in enumerate(ITEMS))
js="\n".join(l.strip() for l in read("src/app.js").replace("%ITEMS%",json.dumps(ITEMS,ensure_ascii=False,separators=(",",":"))).splitlines() if not l.strip().startswith("//"))
keys="".join(f'<button data-k="{k}"{" aria-label=Delete" if k=="<" else ""}>{k if k!="<" else BACK}</button>' for BACK in ['<svg width="32" height="24" viewBox="0 0 32 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M10 2h20v20H10L2 12zM15 8l8 8M23 8l-8 8"/></svg>'] for k in "123456789.0<")
dots="".join(f'<circle cx="{x}" cy="{y}" r="2.6"/>' for y in (4,13,22) for x in (4,13,22))
h=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><meta name="theme-color" content="#ffc917"><meta name="format-detection" content="telephone=no"><title>{SHOP}</title><link rel="icon" href="data:,"><style>{css}</style></head><body>
<header><h1>{SHOP}</h1><div id="payee"></div></header><main><ul id="menu">{lis}</ul></main>
<footer><button id="switch" hidden>Use a different UPI app</button><button id="edit">Shop owner setup</button><a href="https://github.com/rakshith-git/upi-tap-demo/blob/main/CREDITS.md">Photo credits</a></footer>
<div id="veil"></div>
<section id="pad" aria-label="Other amount"><p><span>Other amount</span><span id="typed" aria-live="polite">₹0</span><button id="x" aria-label="Close keypad"><svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="3.4"><path d="M2 7l9 9 9-9"/></svg></button></p><div id="keys">{keys}</div></section>
<button id="dots" aria-label="Type an amount"><svg id="dotg" width="26" height="26" fill="currentColor">{dots}</svg><b id="dotn" hidden></b></button>
<a id="bar" href="#" tabindex="-1"><span id="sum" aria-hidden="true"></span><span id="what"><em id="em"></em><span id="list"></span></span><span id="go">Continue<svg width="13" height="20" fill="none" stroke="currentColor" stroke-width="3.6"><path d="M2 2l8 8-8 8"/></svg></span></a>
<dialog id="apps" aria-label="Open with"><h2>Open with</h2><a class="app" data-app="gpay">GPay</a><a class="app" data-app="phonepe">PhonePe</a><a class="app" data-app="paytm">Paytm</a><div style="height:var(--sb)"></div></dialog>
<dialog id="own" aria-label="Shop owner setup"><h2>Who gets the money?</h2><form id="form" class="pad"><label>UPI ID, or the full upi:// text from the shop's QR<input id="pa" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="shopname@bank"></label><label>Name on the UPI account<input id="pn" autocomplete="off" maxlength="60"></label><p id="err" role="alert" hidden></p><button class="solid">Save and make QR</button><div id="qr" hidden><img id="qrimg" alt="QR code for this shop"><span>Scan with any UPI app</span></div></form></dialog>
<script>{js}</script></body></html>'''
open("index.html","w",encoding="utf-8",newline="\n").write(h)
print("index.html",len(h.encode()),"gzip",len(gzip.compress(h.encode(),9)))
