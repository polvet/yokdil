/* iPad/iPhone Safari: klavye kapandıktan sonra alt menü ve düğmeler bazen ekranın ortasında
   asılı kalıyor (görünen alan ile sayfa alanı kaymış kalıyor). Burada yerine oturtulur. */
"use strict";
(function(){
const vv=window.visualViewport;if(!vv)return;
const st=document.createElement("style");
st.textContent="#vvprobe{position:fixed;left:0;bottom:0;width:1px;height:0;visibility:hidden;pointer-events:none}"+
"html.vvfix :is(nav.tabs,#pop,#rulefab,#ruledrawer,#inkbar,#dictbtn,#dictbox,#nsheet,#ezbox,#tBtn,#tPanel){translate:0 var(--vvfix,0px)}";
document.head.appendChild(st);
const probe=document.createElement("div");probe.id="vvprobe";probe.setAttribute("aria-hidden","true");document.body.appendChild(probe);
const root=document.documentElement;
let timer=0,down=false,seen=0;/* seen: kaydırmanın düzeltemediği son kayma */
function typing(){const a=document.activeElement;if(!a||a===document.body)return false;
  if(!(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))return false;
  if(!a.getClientRects().length){a.blur();return false;}/* kapatılan kutuda odak kalmış */
  return true;}
function gap(){return vv.offsetTop+vv.height-probe.getBoundingClientRect().bottom;}
function setFix(px){if(px){root.style.setProperty("--vvfix",px+"px");root.classList.add("vvfix");}
  else if(root.classList.contains("vvfix")){root.classList.remove("vvfix");root.style.removeProperty("--vvfix");}}
function nudge(){const x=window.scrollX,y=window.scrollY;window.scrollTo(x,y>0?y-1:1);
  requestAnimationFrame(()=>window.scrollTo(x,y));}
function check(){
  if(down){later(300);return;}
  if(typing()||Math.abs(vv.scale-1)>.02){setFix(0);return;}
  const g0=Math.round(gap());
  if(Math.abs(g0)<=2){seen=0;setFix(0);return;}
  if(g0===seen){setFix(Math.abs(g0)>60?g0:0);return;}/* aynı kayma: sayfayı tekrar oynatma */
  nudge();
  /* Kaydırma düzeltmediyse çubukları kayma kadar geri it */
  setTimeout(()=>{if(typing()||Math.abs(vv.scale-1)>.02){setFix(0);return;}
    const g=Math.round(gap());seen=Math.abs(g)<=2?0:g;setFix(Math.abs(g)>60?g:0);},150);}
function later(ms){clearTimeout(timer);timer=setTimeout(check,ms);}
addEventListener("pointerdown",()=>{down=true;},true);
for(const t of ["pointerup","pointercancel"])addEventListener(t,()=>{down=false;later(300);},true);
document.addEventListener("focusout",()=>{setTimeout(()=>{if(!typing()&&!down)nudge();},350);later(700);});
document.addEventListener("focusin",()=>later(50));
vv.addEventListener("resize",()=>later(250));
vv.addEventListener("scroll",()=>later(250));
addEventListener("scroll",()=>later(250),{passive:true});
addEventListener("pageshow",()=>later(300));
document.addEventListener("visibilitychange",()=>{down=false;if(!document.hidden)later(300);});
})();
