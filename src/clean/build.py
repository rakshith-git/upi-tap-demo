"""Builds clean.html: one file with drawings, styles, script and only the letters it uses."""
import base64,io,json,re,gzip,os,sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);os.chdir(os.path.join(H,"..",".."))
from art import ART
SHOP="Tapri"
ITEMS=[["chai","Cutting chai",15,"chai"],["samosa","Samosa",20,"samosa"],["coffee","Filter coffee",25,"coffee"],["vadapav","Vada pav",30,"vada pav"],["idli","Idli vada",50,"idli vada"],["dosa","Masala dosa",80,"dosa"],["poha","Poha",35,"poha"],["coldcoffee","Cold coffee",70,"cold coffee"],["lassi","Lassi",45,"lassi"]]
read=lambda p:open(p,encoding="utf-8").read()
ui=SHOP+"0123456789₹., Your usual Last time Tap what you're having Choose UPI app is the limit Done Save QR Who gets the money? Save and make QR"
def font(t):
    f=instancer.instantiateVariableFont(TTFont("src/fonts/Figtree.ttf"),{"wght":620});o=subset.Options();o.flavor="woff2";o.layout_features=["kern"];o.hinting=False;o.name_IDs=[]
    s=subset.Subsetter(o);s.populate(text=t);s.subset(f);assert all(ord(c) in f.getBestCmap() for c in t),[c for c in t if ord(c) not in f.getBestCmap()]
    f.flavor="woff2";b=io.BytesIO();f.save(b);print("font",len(b.getvalue()));return base64.b64encode(b.getvalue()).decode()
css=read("src/clean/style.css").replace("%FONT%",font("".join(sorted(set(ui+"".join(i[1] for i in ITEMS))))))
css=re.sub(r"\s*\n\s*","",re.sub(r"/\*.*?\*/","",css,flags=re.S))
minus='<svg width="34" height="34"><circle cx="17" cy="17" r="15"/><path stroke-width="3" stroke-linecap="round" d="M11 17h12"/></svg>'
lis="".join(f'<li style="--t:{ART[k][1]};--i:{i}"><button class="add" aria-label="{n}, ₹{p}"><svg viewBox="0 0 120 112" fill="none" aria-hidden="true"><ellipse class="shade" cx="60" cy="102" rx="37" ry="5"/><g id="g-{k}">{ART[k][0]}</g>{ART[k][2]}</svg><span class="lab">{n}<span>₹{p}</span></span></button><b class="n" aria-hidden="true"></b><button class="less" tabindex="-1" aria-label="One less {n}">{minus}</button></li>' for i,(k,n,p,_) in enumerate(ITEMS))
js="\n".join(l.strip() for l in read("src/clean/app.js").replace("%ITEMS%",json.dumps(ITEMS,ensure_ascii=False,separators=(",",":"))).splitlines() if not l.strip().startswith("//"))
BACK='<svg width="32" height="24" viewBox="0 0 32 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 2h15a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H11L2 12zM15 8.500l7 7M22 8.500l-7 7"/></svg>'
keys="".join(f'<button style="--i:{i}" data-k="{k}"{" aria-label=Delete" if k=="<" else ""}>{BACK if k=="<" else k}</button>' for i,k in enumerate("123456789.0<"))
dots="".join(f'<circle class="{"e" if (x+y)%2 else "k"}" cx="{4+x*9}" cy="{4+y*9}" r="2.700"/>' for y in range(3) for x in range(3))
h=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><meta name="theme-color" content="#ffffff" media="(prefers-color-scheme:light)"><meta name="theme-color" content="#101415" media="(prefers-color-scheme:dark)"><meta name="format-detection" content="telephone=no"><title>{SHOP}</title><link rel="icon" href="data:,"><style>{css}</style></head><body class="none">
<header><h1>{SHOP}</h1><button id="payee"></button></header>
<main><ul id="menu">{lis}</ul><div id="keys" role="group" aria-label="Type an amount">{keys}</div></main>
<div id="dock"><div id="tray"><span id="hint">Tap what you're having</span><span id="last" hidden></span><div id="items"></div><div id="lip"></div></div>
<div id="row"><span id="sum" aria-hidden="true"></span><button id="dots" aria-label="Type an amount"><svg width="26" height="26" aria-hidden="true">{dots}</svg></button></div>
<div id="pay"><button id="send">Choose UPI app</button><button id="show" aria-label="Show or save the payment QR"><svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3z"/><path stroke-linecap="round" d="M15 15h.01M20.500 15h.01M17.800 18h.01M15 20.800h.01M20.500 20.800h.01"/></svg></button></div></div>
<dialog id="pics" aria-label="Payment QR"><h2 id="shotsum"></h2><div class="pad"><img id="shot" alt="Payment QR with the amount filled in"><p id="saved" role="status"></p><a id="save" class="solid" download="pay-qr.png">Save QR</a><button id="done" type="button">Done</button></div></dialog>
<dialog id="own" aria-label="Shop owner setup"><h2>Who gets the money?</h2><form id="form" class="pad"><label>UPI ID, or the full upi:// text from the shop's QR<input id="pa" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="shopname@bank"></label><label>Name on the UPI account<input id="pn" autocomplete="off" maxlength="60"></label><p id="err" role="alert" hidden></p><button class="solid">Save and make QR</button><div id="qr" hidden><img id="qrimg" alt="QR code for this shop"><span>Scan with any UPI app</span></div></form></dialog>
<script>{js}</script></body></html>'''
open("clean.html","w",encoding="utf-8",newline="\n").write(h)
print("clean.html",len(h.encode()),"gzip",len(gzip.compress(h.encode(),9)))
