const $=id=>document.getElementById(id),B=document.body,ITEMS=%ITEMS%,LIS=[...$("menu").children],BYID=Object.fromEntries(ITEMS.map((x,i)=>[x[0],i]));
const UA=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(UA)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const calm=matchMedia("(prefers-reduced-motion:reduce)");
let qty=ITEMS.map(()=>0),typed="",shop={},touched=false,usual=null;
const store={get(k,d){try{return JSON.parse(localStorage.getItem("tap:"+k))??d}catch{return d}},set(k,v){try{localStorage.setItem("tap:"+k,JSON.stringify(v))}catch{}}};
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch{}};
const valid=s=>/^[a-z0-9._-]{2,}@[a-z0-9.-]{2,}$/i.test(s);
const enc=o=>Object.entries(o).filter(e=>e[1]).map(([k,v])=>k+"="+encodeURIComponent(v).replace(/%40/g,"@")).join("&");
const paise=(q,t)=>Math.round(Number(t||0)*100)+q.reduce((s,n,i)=>s+n*ITEMS[i][2]*100,0);
const money=p=>p%100?(p/100).toFixed(2):String(p/100);
const words=(q,t)=>[...q.flatMap((n,i)=>n?[n+" "+ITEMS[i][3]]:[]),...(Number(t)?["₹"+money(Math.round(t*100))+" extra"]:[])].join(", ");
function link(p,app){const q=enc({pa:shop.pa,pn:shop.pn,mc:shop.mc,am:(p/100).toFixed(2),cu:"INR"});
  return ({gpay:"gpay://upi/pay?",phonepe:"phonepe://pay?",paytm:"paytmmp://pay?"}[app]||"upi://pay?")+q}
function readShop(){const p=new URLSearchParams(location.hash.slice(1)),pa=p.get("pa")||"",mc=p.get("mc")||"";
  shop=valid(pa)?{pa,pn:(p.get("pn")||"").slice(0,60),mc:/^\d{4}$/.test(mc)?mc:""}:{};
  $("payee").replaceChildren();if(shop.pa){const b=document.createElement("b");b.textContent=shop.pn||"Pays";$("payee").append(b,shop.pa)}
  findUsual()}
// Most repeated order in the last 20; ties go to the most recent.
function findUsual(){const h=shop.pa?store.get("orders:"+shop.pa,[]):[],c={};usual=null;
  h.forEach((o,i)=>{const k=JSON.stringify(o);c[k]=c[k]||{o,n:0};c[k].n++;c[k].i=i});
  const top=Object.values(c).sort((a,b)=>b.n-a.n||b.i-a.i)[0];if(!top)return;
  const q=ITEMS.map(x=>top.o.q[x[0]]||0);if(Object.keys(top.o.q).some(k=>!(k in BYID)))return;
  usual={q,t:top.o.t||"",label:top.n>1?"Your usual":"Last time"}}
let reels="";
function roll(p){const s="₹"+money(p),box=$("sum"),shape=s.replace(/\d/g,"0");
  if(shape!==reels){const old=[...box.querySelectorAll("u")].map(u=>u.dataset.d);reels=shape;box.replaceChildren(...[...s].map(ch=>{const e=document.createElement("s");
      if(/\d/.test(ch)){const u=document.createElement("u");for(let d=0;d<10;d++){const b=document.createElement("b");b.textContent=d;u.append(b)}e.append(u)}else{e.textContent=ch;e.className=ch==="₹"?"rs":"pt"}return e}));
    const us=[...box.querySelectorAll("u")];us.forEach((u,i)=>{const d=old[old.length-us.length+i]??0;u.style.transform=`translateY(${-52*d}px)`});box.offsetWidth}
  const ds=s.replace(/\D/g,"");box.querySelectorAll("u").forEach((u,i)=>{u.dataset.d=ds[i];u.style.transform=`translateY(${-52*ds[i]}px)`})}
function current(){const p=paise(qty,typed);return p?{q:qty,t:typed,p}:usual&&!B.classList.contains("typing")?{...usual,p:paise(usual.q,usual.t)}:null}
function draw(){const c=current(),own=c&&c.q===qty,bar=$("bar");
  B.classList.toggle("has",!!c);if(!c&&!reels)roll(1500);
  if(c){roll(c.p);const w=words(c.q,c.t);$("em").textContent=own?"":c.label;$("em").hidden=own;;const n=qty.reduce((a,b)=>a+b,0),t=Number(typed);$("list").textContent=own?[n?n+(n>1?" items":" item"):"",t?(n?"+ ":"")+"₹"+money(Math.round(t*100)):""].filter(Boolean).join(" "):w;
    bar.setAttribute("aria-label",`${own?"":c.label+": "}${w}. Continue with ₹${money(c.p)}`);bar.href=shop.pa?link(c.p,ios&&store.get("app","")):"#"}
  else if(B.classList.contains("typing")){roll(0);$("em").hidden=true;$("list").textContent="";bar.removeAttribute("href")}
  bar.tabIndex=c?0:-1;
  const t=Number(typed);$("typed").textContent=typed?"₹"+typed:"₹0";$("dotn").hidden=!t;$("dotg").style.display=t?"none":"";$("dotn").textContent="+₹"+typed}
function setQty(i,n){const li=LIS[i],b=li.children[1];qty[i]=Math.max(0,Math.min(99,n));b.textContent=qty[i]||"";li.classList.toggle("on",qty[i]>0);
  li.firstElementChild.setAttribute("aria-label",`${ITEMS[i][1]}, ₹${ITEMS[i][2]}. ${qty[i]} added`);li.lastElementChild.tabIndex=qty[i]?0:-1;
  if(qty[i]&&!calm.matches&&b.animate)b.animate([{transform:"scale(1.4) rotate(-9deg)"},{transform:"scale(.94) rotate(-5deg)",offset:.55},{transform:"scale(1) rotate(-6deg)"}],{duration:220,easing:"ease-out",fill:"forwards"});
  draw()}
$("menu").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;touched=true;const i=LIS.indexOf(b.parentNode),less=b.className==="less";buzz(less?5:9);setQty(i,qty[i]+(less?-1:1))});
// Keypad. Android's back gesture closes it instead of leaving the page.
function openPad(){if(B.classList.contains("typing"))return;touched=true;B.classList.add("typing");history.pushState({pad:1},"");draw();$("x").focus({preventScroll:true})}
function shutPad(){if(!B.classList.contains("typing"))return;B.classList.remove("typing");typed=Number(typed)?typed.replace(/\.$/,""):"";draw();$("dots").focus({preventScroll:true})}
const closePad=()=>{if(history.state&&history.state.pad)history.back();else shutPad()};
$("dots").onclick=openPad;$("x").onclick=$("veil").onclick=closePad;
addEventListener("popstate",shutPad);
addEventListener("keydown",e=>{if(e.key==="Escape"&&B.classList.contains("typing"))closePad()});
$("keys").onclick=e=>{const k=e.target.closest("button");if(!k)return;const v=k.dataset.k;let t=v==="<"?typed.slice(0,-1):typed+v;t=t.replace(/^0+(?=\d)/,"").replace(/^\./,"0.");
  if(/^\d{0,5}(\.\d{0,2})?$/.test(t)){typed=t;buzz(7)}else buzz(28);draw()};
function remember(c){const q={};c.q.forEach((n,i)=>{if(n)q[ITEMS[i][0]]=n});const k="orders:"+shop.pa;store.set(k,[...store.get(k,[]),{q,t:c.t}].slice(-20))}
$("bar").onclick=e=>{const c=current();if(!c||!shop.pa){e.preventDefault();if(c)setup();return}
  if(ios&&!store.get("app","")){e.preventDefault();document.querySelectorAll(".app").forEach(a=>{a.href=link(c.p,a.dataset.app);a.onclick=()=>{store.set("app",a.dataset.app);remember(c);$("apps").close();draw()}});$("apps").showModal();return}
  buzz(14);remember(c)};
$("switch").hidden=!ios;$("switch").onclick=()=>{store.set("app","");draw();$("switch").textContent="We'll ask next time"};
document.querySelectorAll("dialog").forEach(d=>d.onclick=e=>{if(e.target===d)d.close()});
function setup(){$("pa").value=shop.pa||"";$("pn").value=shop.pn||"";$("qr").hidden=$("err").hidden=true;$("own").showModal()}
$("edit").onclick=setup;
$("form").onsubmit=e=>{e.preventDefault();let pa=$("pa").value.trim(),pn=$("pn").value.trim(),mc=pa===shop.pa?shop.mc:"";
  if(/^upi:/i.test(pa)){const q=new URLSearchParams(pa.split("?")[1]||"");pa=(q.get("pa")||"").trim();pn=pn||q.get("pn")||"";mc=q.get("mc")||""}
  $("err").hidden=valid(pa);if(!valid(pa)){$("err").textContent="A UPI ID looks like name@bank.";return}
  history.replaceState(null,"","#"+enc({pa,pn,mc}));readShop();draw();
  const go=()=>{const q=qrcode(0,"M");q.addData(location.href);q.make();$("qrimg").src=q.createDataURL(6,24);$("qr").hidden=false};
  if(window.qrcode)return go();const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js";s.onload=go;s.onerror=()=>{$("err").textContent="Saved. The QR needs a connection, so save again when you're online.";$("err").hidden=false};document.head.append(s)};
addEventListener("hashchange",()=>{readShop();draw()});
readShop();draw();
if("serviceWorker"in navigator&&location.protocol==="https:"){navigator.serviceWorker.onmessage=e=>{if(e.data==="new"&&!touched)location.reload()};addEventListener("load",()=>navigator.serviceWorker.register("sw.js"))}
