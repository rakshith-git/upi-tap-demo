const $=id=>document.getElementById(id),B=document.body,ITEMS=%ITEMS%,LIS=[...$("menu").children],BYID=Object.fromEntries(ITEMS.map((x,i)=>[x[0],i]));
const UA=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(UA)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const calm=matchMedia("(prefers-reduced-motion:reduce)");
let qty=ITEMS.map(()=>0),typed="",shop={},touched=false,usual=null,seq=[];
const store={get(k,d){try{return JSON.parse(localStorage.getItem("tap:"+k))??d}catch{return d}},set(k,v){try{localStorage.setItem("tap:"+k,JSON.stringify(v))}catch{}}};
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch{}};
const valid=s=>/^[a-z0-9._-]{2,}@[a-z0-9.-]{2,}$/i.test(s);
const enc=o=>Object.entries(o).filter(e=>e[1]).map(([k,v])=>k+"="+encodeURIComponent(v).replace(/%40/g,"@")).join("&");
const paise=(q,t)=>Math.round(Number(t||0)*100)+q.reduce((s,n,i)=>s+n*ITEMS[i][2]*100,0);
const money=p=>p%100?(p/100).toFixed(2):String(p/100);
const words=(q,t)=>[...q.flatMap((n,i)=>n?[n+" "+ITEMS[i][3]]:[]),...(Number(t)?["₹"+money(Math.round(t*100))+" extra"]:[])].join(", ");
// The payment travels as a QR picture handed to the UPI app. It is drawn ahead of time so the tap is instant.
const CAP=200000;let pic=null,picFor="",timer=0;
const payText=p=>"upi://pay?"+enc({pa:shop.pa,pn:shop.pn,mc:shop.mc,am:(p/100).toFixed(2),cu:"INR"});
function paint(p){const t=payText(p);if(t===picFor&&pic)return pic;if(!window.qrcode)return null;
  const q=qrcode(0,"M");q.addData(t);q.make();const n=q.getModuleCount(),z=16,c=document.createElement("canvas");c.width=c.height=(n+8)*z;const x=c.getContext("2d");
  x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.fillStyle="#000";for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect((k+4)*z,(r+4)*z,z,z);
  const u=c.toDataURL("image/png"),b=atob(u.split(",")[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);
  pic=new File([a],"pay-qr.png",{type:"image/png"});picFor=t;return pic}
const warm=()=>{clearTimeout(timer);timer=setTimeout(()=>{const c=current();if(c&&shop.pa&&c.p<=CAP)paint(c.p)},180)};
function readShop(){const p=new URLSearchParams(location.hash.slice(1)),pa=p.get("pa")||"",mc=p.get("mc")||"";
  shop=valid(pa)?{pa,pn:(p.get("pn")||"").slice(0,60),mc:/^\d{4}$/.test(mc)?mc:""}:{};
  $("payee").replaceChildren();if(shop.pa){const b=document.createElement("b");b.textContent=shop.pn||"Pays";$("payee").append(b,shop.pa)}else $("payee").textContent="Add UPI ID";
  findUsual()}
// Most repeated order in the last 20; ties go to the most recent.
function findUsual(){const h=shop.pa?store.get("orders:"+shop.pa,[]):[],c={};usual=null;
  h.forEach((o,i)=>{const k=JSON.stringify(o);c[k]=c[k]||{o,n:0};c[k].n++;c[k].i=i});
  const top=Object.values(c).sort((a,b)=>b.n-a.n||b.i-a.i)[0];if(!top)return;
  const q=ITEMS.map(x=>top.o.q[x[0]]||0);if(Object.keys(top.o.q).some(k=>!(k in BYID)))return;
  usual={q,t:top.o.t||"",label:top.n>1?"Your usual":"Last time"}}
let reels="";
function roll(p){const s="₹"+money(p),box=$("sum"),shape=s.replace(/\d/g,"0"),put=(u,d)=>{u.dataset.d=d;u.style.transform=`translateY(${-d}em)`};
  if(shape!==reels){const old=[...box.querySelectorAll("u")].map(u=>u.dataset.d);reels=shape;box.style.fontSize=Math.min(50,box.clientWidth/([...s].reduce((w,ch)=>w+(ch==="₹"?.66:ch==="."?.27:.6),.02)))+"px";box.replaceChildren(...[...s].map(ch=>{const e=document.createElement("s");
      if(/\d/.test(ch)){const u=document.createElement("u");for(let d=0;d<10;d++){const b=document.createElement("b");b.textContent=d;u.append(b)}e.append(u)}else{e.textContent=ch;e.className=ch==="₹"?"rs":"pt"}return e}));
    const us=[...box.querySelectorAll("u")];us.forEach((u,i)=>put(u,old[old.length-us.length+i]??0));box.offsetWidth}
  const ds=s.replace(/\D/g,"");box.querySelectorAll("u").forEach((u,i)=>put(u,ds[i]))}
const typing=()=>B.classList.contains("typing");
function current(){const p=paise(qty,typed);return p?{q:qty,t:typed,p}:usual&&!typing()?{...usual,p:paise(usual.q,usual.t)}:null}
const go=(el,kf,o)=>{if(calm.matches||!el||!el.animate)return;el.getAnimations().forEach(a=>a instanceof CSSAnimation||a instanceof CSSTransition||a.cancel());return el.animate(kf,{duration:420,easing:"cubic-bezier(.3,.7,.3,1)",...o})};
// Tray: every item you add lands here, and leaves from here.
let els=[];
function tray(list,drop){const want=[...list],keep=[];
  for(const e of els){const k=want.findIndex(x=>x===e.k);if(k>=0){want.splice(k,1);keep.push(e)}else{const n=e.el,a=go(n.firstChild,[{transform:"none",opacity:1},{transform:"translateY(-26px) scale(.6)",opacity:0}],{duration:160,fill:"forwards"});a?a.onfinish=()=>n.remove():n.remove()}}
  for(const k of want){const el=document.createElement("div");el.className="it";if(typeof k==="number")el.innerHTML=`<svg viewBox="8 2 104 104" aria-hidden="true"><use href="#g-${ITEMS[k][0]}"/></svg>`;else{el.className="it sum";el.innerHTML='<div class="coin"></div>'}
    $("items").append(el);const e={k,el,fresh:true};keep.push(e)}
  els=keep.sort((a,b)=>(a.k==="t")-(b.k==="t"));const W=$("items").clientWidth,n=els.length,x=n&&els[n-1].k==="t"?14:0,s=56+x,step=n>1?Math.min(52,(W-s-x-16)/(n-1)):0,left=(W-(step*(n-1)+s+x))/2;
  els.forEach((e,i)=>{if(e.k==="t")e.el.firstChild.textContent="₹"+typed_(list);const to=`translateX(${left+i*step+(e.k==="t"&&n>1?x:0)}px)`;if(e.fresh){e.el.style.transition="none";e.el.style.transform=to;e.el.offsetWidth;e.el.style.transition="";e.fresh=false;
      if(drop)go(e.el.firstChild,[{transform:"translateY(-74px) rotate(-14deg)",opacity:0,easing:"cubic-bezier(.5,0,.9,.6)"},{transform:"translateY(0) scale(1.12,.84)",opacity:1,offset:.42},{transform:"translateY(-9px) scale(.97,1.04)",offset:.66},{transform:"none"}],{duration:430})}
    else e.el.style.transform=to});
  if(drop&&want.length)go($("lip"),[{transform:"none"},{transform:"none",offset:.36},{transform:"translateY(3px)",offset:.5},{transform:"none"}],{duration:430})}
let shownT="";const typed_=()=>shownT;
function draw(drop){const c=current(),own=!!c&&c.q===qty;
  B.classList.toggle("none",!c);roll(c?c.p:0);
  let list=[];if(c){list=own?[...seq]:c.q.flatMap((n,i)=>Array(n).fill(i));if(Number(c.t)){shownT=c.t;list.push("t")}}
  tray(list.length>30?list.slice(-30):list,drop&&own);
  $("hint").style.opacity=c||typing()?0:1;$("last").hidden=!c||own;if(c&&!own)$("last").textContent=c.label;
  const big=!!c&&c.p>CAP;$("send").classList.toggle("off",!c||big);$("open").classList.toggle("off",!c);$("send").lastChild.textContent=big?"₹2,000 is the limit":"Amount filled in";
  const what=c?`${own?"":c.label+": "}${words(c.q,c.t)}. Pay ₹${money(c.p)} with `:"";
  $("send").setAttribute("aria-label",what+"Google Pay. "+$("send").lastChild.textContent);$("open").setAttribute("aria-label",what+"PhonePe. Scan the shop's QR");warm()}
// Each food moves the way that food would.
const sq=[{transform:"none"},{transform:"scale(1.1,.86)",offset:.2},{transform:"translateY(-9px) scale(.95,1.07)",offset:.46},{transform:"scale(1.04,.95)",offset:.74},{transform:"none"}];
const MOVE={chai:[["",sq],[".a",[{transform:"none"},{transform:"rotate(-7deg)",offset:.25},{transform:"rotate(6deg)",offset:.55},{transform:"rotate(-3deg)",offset:.8},{transform:"none"}],700]],
 samosa:[["",[{transform:"none"},{transform:"rotate(-9deg) translateY(-7px)",offset:.3},{transform:"rotate(6deg)",offset:.62},{transform:"none"}],480],[".a",[{transform:"none"},{transform:"rotate(-16deg)",offset:.35},{transform:"none"}],520]],
 coffee:[["",sq],[".a",[{transform:"none"},{transform:"scale(1.05,1.5)",offset:.4},{transform:"scale(1,.88)",offset:.7},{transform:"none"}],620]],
 vadapav:[["",sq],[".a",[{transform:"none"},{transform:"translateY(-19px) rotate(-11deg)",offset:.38},{transform:"translateY(2px)",offset:.72},{transform:"none"}],560],[".c",[{transform:"none"},{transform:"rotate(-14deg)",offset:.4},{transform:"none"}],520]],
 idli:[[".b",[{transform:"none"},{transform:"translateY(-10px) rotate(24deg)",offset:.4},{transform:"none"}],520],[".a",sq],[".c",sq,520]],
 dosa:[[".a",[{transform:"none"},{transform:"translate(5px,-9px) rotate(-7deg)",offset:.35},{transform:"translate(0,1px) rotate(2deg)",offset:.7},{transform:"none"}],520],[".b",[{transform:"none"},{transform:"none",offset:.5},{transform:"translateY(-5px)",offset:.7},{transform:"none"}],560]],
 poha:[["",sq],[".a",[{transform:"none"},{transform:"scale(1.02,1.16)",offset:.42},{transform:"none"}],480],[".b",[{transform:"none"},{transform:"translateY(-17px)",offset:.4},{transform:"none"}],520]],
 coldcoffee:[["",sq],[".b",[{transform:"none"},{transform:"rotate(-15deg)",offset:.3},{transform:"rotate(9deg)",offset:.62},{transform:"none"}],700],[".c",[{transform:"none"},{transform:"translateY(9px) rotate(10deg)",offset:.35},{transform:"translateY(-3px)",offset:.7},{transform:"none"}],700]],
 lassi:[["",sq],[".a",[{transform:"none"},{transform:"scale(.94,1.35)",offset:.4},{transform:"scale(1.03,.9)",offset:.7},{transform:"none"}],620],[".b",[{transform:"none"},{transform:"translateY(-11px)",offset:.42},{transform:"none"}],560]]};
function setQty(i,n){const li=LIS[i];qty[i]=Math.max(0,Math.min(99,n));if(qty[i])li.children[1].textContent=qty[i];li.classList.toggle("on",qty[i]>0);
  li.firstElementChild.setAttribute("aria-label",`${ITEMS[i][1]}, ₹${ITEMS[i][2]}. ${qty[i]} added`);li.lastElementChild.tabIndex=qty[i]?0:-1}
$("menu").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;touched=true;const i=LIS.indexOf(b.parentNode),less=b.classList.contains("less"),was=qty[i];buzz(less?5:9);setQty(i,was+(less?-1:1));if(qty[i]===was)return;
  if(less)seq.splice(seq.lastIndexOf(i),1);else{seq.push(i);const g=$("g-"+ITEMS[i][0]);MOVE[ITEMS[i][0]].forEach(([s,k,d])=>go(s?g.querySelector(s):g,k,d?{duration:d}:{}));if(was)go(b.parentNode.children[1],[{transform:"scale(1.35)"},{transform:"none"}],{duration:220})}
  draw(true)});
function openPad(){if(typing())return;touched=true;B.classList.add("typing");history.pushState({pad:1},"");$("dots").setAttribute("aria-label","Back to the menu");draw()}
function shutPad(){if(!typing())return;B.classList.remove("typing");typed=Number(typed)?typed.replace(/\.$/,""):"";$("dots").setAttribute("aria-label","Type an amount");draw()}
const closePad=()=>{if(history.state&&history.state.pad)history.back();else shutPad()};
$("dots").onclick=()=>typing()?closePad():openPad();
addEventListener("popstate",shutPad);
addEventListener("keydown",e=>{if(e.key==="Escape"&&typing())closePad()});
$("keys").onclick=e=>{const k=e.target.closest("button");if(!k)return;const v=k.dataset.k;let t=v==="<"?typed.slice(0,-1):typed+v;t=t.replace(/^0+(?=\d)/,"").replace(/^\./,"0.");
  const ok=/^\d{0,5}(\.\d{0,2})?$/.test(t);if(ok)typed=t;buzz(ok?7:28);go(k,[{transform:"scale(.84)"},{transform:"none"}],{duration:200});if(!ok)go($("sum"),[{transform:"none"},{transform:"translateX(-6px)"},{transform:"translateX(5px)"},{transform:"none"}],{duration:200});draw(true)};
// The order slides off the tray as the UPI app opens, and is back when you return.
function leave(){els.forEach((e,i)=>go(e.el.firstChild,[{transform:"none"},{transform:"translateX(-10px)",offset:.25},{transform:"translateX(480px) rotate(12deg)"}],{duration:380,delay:(els.length-1-i)*18,fill:"forwards",easing:"cubic-bezier(.6,0,.8,.4)"}));setTimeout(back,1400)}
function back(){els.forEach(e=>e.el.firstChild.getAnimations().forEach(a=>a.cancel()))}
addEventListener("pageshow",back);addEventListener("resize",()=>{reels="";draw()});
function remember(c){const q={};c.q.forEach((n,i)=>{if(n)q[ITEMS[i][0]]=n});const k="orders:"+shop.pa;store.set(k,[...store.get(k,[]),{q,t:c.t}].slice(-20))}
function ready(){const c=current();if(!c||c.p>CAP)return null;if(!shop.pa){setup();return null}return c}
let busy=false;const say=t=>{$("send").lastChild.textContent=t;setTimeout(()=>draw(),2600)};
$("send").onclick=async()=>{const c=ready();if(!c||busy)return;const f=paint(c.p);if(!f)return;
  if(!navigator.canShare||!navigator.canShare({files:[f]})){say("Open this page in Chrome");return}
  buzz(14);busy=true;try{await navigator.share({files:[f]});remember(c);leave()}catch(e){if(e.name!=="AbortError")say("Didn't open. Tap again")}busy=false};
// PhonePe can't read a shared picture, so this only opens the app. If the plain link does nothing, Android gets a second one that names the app.
$("open").onclick=()=>{const c=current();if(!c)return;let left=false;const out=()=>{if(!document.hidden||left)return;left=true;if(shop.pa)remember(c)};
  buzz(14);document.addEventListener("visibilitychange",out);location.href="phonepe://";
  if(!ios)setTimeout(()=>{if(!left)location.href="intent://#Intent;scheme=phonepe;package=com.phonepe.app;end"},900);
  setTimeout(()=>document.removeEventListener("visibilitychange",out),4000)};
document.querySelectorAll("dialog").forEach(d=>d.onclick=e=>{if(e.target===d)d.close()});
function setup(){$("pa").value=shop.pa||"";$("pn").value=shop.pn||"";$("qr").hidden=$("err").hidden=true;$("own").showModal()}
$("payee").onclick=setup;
$("form").onsubmit=e=>{e.preventDefault();let pa=$("pa").value.trim(),pn=$("pn").value.trim(),mc=pa===shop.pa?shop.mc:"";
  if(/^upi:/i.test(pa)){const q=new URLSearchParams(pa.split("?")[1]||"");pa=(q.get("pa")||"").trim();pn=pn||q.get("pn")||"";mc=q.get("mc")||""}
  $("err").hidden=valid(pa);if(!valid(pa)){$("err").textContent="A UPI ID looks like name@bank.";return}
  history.replaceState(null,"","#"+enc({pa,pn,mc}));readShop();draw();
  const go=()=>{const q=qrcode(0,"M");q.addData(location.href);q.make();$("qrimg").src=q.createDataURL(6,24);$("qr").hidden=false};
  if(window.qrcode)go()};
addEventListener("hashchange",()=>{readShop();draw()});
readShop();draw();
if("serviceWorker"in navigator&&location.protocol==="https:"){navigator.serviceWorker.onmessage=e=>{if(e.data==="new"&&!touched)location.reload()};addEventListener("load",()=>navigator.serviceWorker.register("sw.js"))}

{const q=document.createElement("script");q.src="qr.js";q.onload=warm;document.head.append(q)}
