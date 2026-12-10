/* YÖKDİL · Uygulama içi sözlük (İngilizce ⇄ Türkçe), sayfadan çıkmadan */
"use strict";
(function(){
const css=`
#dictbtn{position:fixed;left:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 72px);z-index:25;border:1px solid var(--line);background:var(--sheet);color:var(--ink);border-radius:22px;padding:9px 14px;font:600 .92rem var(--f-ui);box-shadow:0 6px 22px rgba(0,0,0,.18);cursor:pointer}
#dictbox{position:fixed;left:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 122px);z-index:41;width:min(460px,calc(100vw - 20px));max-height:66vh;overflow:auto;background:var(--sheet);border:1px solid var(--line);border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.3);padding:12px 14px;box-sizing:border-box}
#dictbox .dh{display:flex;align-items:center;gap:8px;margin-bottom:8px}
#dictbox .dx{margin-left:auto;border:0;background:none;font-size:1.25rem;color:var(--ink);cursor:pointer;padding:2px 6px}
#dictbox input{width:100%;box-sizing:border-box;font:1.08rem var(--f-ui);padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink)}
#dictbox .dhint{font-size:.8rem;color:var(--muted);margin:6px 2px 4px}
#dictbox .de{padding:9px 2px;border-bottom:1px solid var(--line)}
#dictbox .de:last-child{border-bottom:0}
#dictbox .dw{font:700 1.08rem var(--f-read)}
#dictbox .dt{margin-top:2px;line-height:1.45}
#dictbox .ds{font-size:.72rem;color:var(--muted);margin-left:6px;font-weight:400}
#dictbox .dex{font-size:.88rem;margin-top:5px;padding:5px 8px;border-left:3px solid var(--scrub);background:var(--paper);border-radius:4px}
#dictbox .dex i{font-family:var(--f-read)}
#dictbox .dex span{color:var(--muted)}
#dictbox .da{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
#dictbox .dsec{font:600 .78rem var(--f-ui);color:var(--muted);text-transform:uppercase;letter-spacing:.04em;margin:10px 0 2px}
#dictbox .dmsg{font-size:.88rem;color:var(--muted);padding:6px 2px}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

const trLow=s=>String(s||"").toLocaleLowerCase("tr").trim();
const isTr=s=>/[çğıöşü]/i.test(s);
let IDX=null,EX=null;
/* İngilizce → Türkçe dizin: uygulamanın kelime bankası + sözlüğü + senin eklediklerin */
function buildIdx(){const m=new Map();
  const put=(k,tr,src,lv)=>{k=String(k||"").toLowerCase().trim();if(!k||!tr)return;if(!m.has(k))m.set(k,{k,tr,src,lv});};
  for(const k in S.dict)put(k,S.dict[k],"Senin sözlüğün");
  for(const k in BANK)put(k,BANK[k].tr,"Kelime bankası",BANK[k].lv);
  for(const k in DICT)put(k,DICT[k],"Sözlük");
  IDX=[...m.values()];}
/* Testlerdeki tam cümleler (örnek cümle için) */
function buildEx(){EX=[];const P=window.YK_PROG;if(!P)return;
  for(const w of P.weeks||[])for(const l of w.lessons||[])for(const t of l.tests||[])for(const q of t.questions||[]){try{const f=fullPair(q);if(f.en&&f.tr&&f.en.length<220)EX.push(f);}catch(e){}}}
function examples(word,n){if(!EX)buildEx();const forms=cands(word);const re=new RegExp("\\b("+forms.map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")\\b","i");
  const out=[];for(const e of EX){if(re.test(e.en)){out.push(e);if(out.length>=n)break;}}return out;}

function search(q){if(!IDX)buildIdx();const ql=q.toLowerCase().trim(),qt=trLow(q);const res={exact:null,en:[],tr:[]};if(!ql)return res;
  const hit=lookup(ql,null);
  if(hit){const it=IDX.find(x=>x.k===hit.key);res.exact=it||{k:hit.key,tr:hit.tr,src:hit.src};}
  if(!isTr(q)){for(const x of IDX){if(x.k!==(res.exact&&res.exact.k)&&x.k.startsWith(ql))res.en.push(x);}res.en.sort((a,b)=>a.k.length-b.k.length);res.en=res.en.slice(0,12);}
  if(qt.length>=2){const re=new RegExp("(^|[\\s,/(;-])"+qt.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
    for(const x of IDX){if(res.exact&&x.k===res.exact.k)continue;if(re.test(trLow(x.tr)))res.tr.push(x);if(res.tr.length>=15)break;}
    res.tr.sort((a,b)=>trLow(a.tr).indexOf(qt)-trLow(b.tr).indexOf(qt)||a.k.length-b.k.length);}
  return res;}

function entry(x,withEx){const ex=withEx?examples(x.k,2):[];const unk=S.prog&&S.prog.unk&&S.prog.unk[x.k]&&S.prog.unk[x.k].st==="unk";
  return `<div class="de"><div class="dw" lang="en">${esc(x.k)}<span class="ds">${esc(x.src||"")}${x.lv?" · seviye "+x.lv:""}</span></div><div class="dt">${esc(x.tr)}</div>
  ${ex.map(e=>`<div class="dex"><i lang="en">${esc(e.en)}</i><br><span>${esc(e.tr)}</span></div>`).join("")}
  <div class="da">${"speechSynthesis" in window?`<button class="btn small" data-d="say" data-w="${esc(x.k)}">🔊 Dinle</button>`:""}<button class="btn small" data-d="unk" data-w="${esc(x.k)}" data-tr="${esc(x.tr)}"${unk?" disabled":""}>${unk?"📕 Listede":"📕 Bilinmeyenlere ekle"}</button></div></div>`;}

let lastQ="",timer=0;
function render(){const box=document.getElementById("dictbox");if(!box)return;const out=box.querySelector(".dres");const q=box.querySelector("input").value;lastQ=q;
  if(!q.trim()){out.innerHTML=`<div class="dhint">İngilizce ya da Türkçe bir kelime yaz. Uygulamadaki ${IDX?IDX.length:"binlerce"} kelimelik sözlük internetsiz çalışır; bulunamazsa internetten çevirebilirsin.</div>`;return;}
  const r=search(q);let h="";
  if(r.exact)h+=entry(r.exact,true);
  if(r.en.length)h+=`<div class="dsec">${r.exact?"Benzer kelimeler":"Bununla başlayanlar"}</div>`+r.en.map(x=>entry(x,false)).join("");
  if(r.tr.length)h+=`<div class="dsec">Türkçesi “${esc(q.trim())}” olanlar</div>`+r.tr.map(x=>entry(x,false)).join("");
  if(!r.exact)h+=`${h?"":`<div class="dmsg">Uygulamanın sözlüğünde yok.</div>`}<div class="da" style="margin-top:10px"><button class="btn small primary" data-d="web">🌐 İnternetten çevir</button><span class="dmsg dweb"></span></div>`;
  if(!h)h=`<div class="dmsg">Bulunamadı.</div>`;
  out.innerHTML=h;}
function open(){let box=document.getElementById("dictbox");
  if(box&&!box.hidden){box.hidden=true;return;}
  if(!box){box=document.createElement("div");box.id="dictbox";document.body.appendChild(box);
    box.innerHTML=`<div class="dh"><b>📖 Sözlük</b><span class="ds">İngilizce ⇄ Türkçe</span><button class="dx" data-d="close" aria-label="Kapat">✕</button></div>
    <input type="search" placeholder="Kelime yaz… (ör. outbreak, salgın)" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="en"><div class="dres"></div>`;
    box.querySelector("input").addEventListener("input",()=>{clearTimeout(timer);timer=setTimeout(render,120);});}
  box.hidden=false;IDX=null;render();const i=box.querySelector("input");setTimeout(()=>i.focus(),30);}
async function web(btn){const box=document.getElementById("dictbox");const q=box.querySelector("input").value.trim();const m=box.querySelector(".dweb");if(!q)return;
  if(!navigator.onLine){m.textContent="İnternet yok.";return;}btn.disabled=true;m.textContent="Çevriliyor…";
  const tr=isTr(q)||(!/^[a-z' -]+$/i.test(q));const sl=tr?"tr":"en",tl=tr?"en":"tr";
  try{const r=await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&dt=bd&q=`+encodeURIComponent(q));const d=await r.json();
    const main=(d&&d[0]||[]).map(x=>x&&x[0]||"").join("").trim();
    const alts=(d&&d[1]||[]).map(g=>(g[0]?g[0]+": ":"")+(g[1]||[]).slice(0,5).join(", ")).join(" · ");
    const res=[main,alts].filter(Boolean).join(" — ");if(!res)throw 0;
    const en=tr?main.toLowerCase():q.toLowerCase(),trv=tr?q:res;
    m.innerHTML=`<div class="de" style="border:0"><div class="dw" lang="en">${esc(en)}<span class="ds">Google Çeviri</span></div><div class="dt">${esc(trv)}</div><div class="da"><button class="btn small" data-d="keep" data-w="${esc(en)}" data-tr="${esc(tr?q:(main||res))}">💾 Sözlüğüme kaydet</button></div></div>`;}
  catch(e){m.textContent="Çeviri alınamadı, sonra tekrar dene.";btn.disabled=false;}}

function ensureBtn(){if(document.getElementById("dictbtn"))return;const b=document.createElement("button");b.id="dictbtn";b.type="button";b.textContent="📖 Sözlük";b.setAttribute("data-d","open");document.body.appendChild(b);}
ensureBtn();
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-d]");if(!b)return;const a=b.dataset.d;
  if(a==="open")open();
  else if(a==="close"){document.getElementById("dictbox").hidden=true;}
  else if(a==="say"){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(b.dataset.w);u.lang="en-US";u.rate=.9;speechSynthesis.speak(u);}catch(_){}}
  else if(a==="unk"){recordLookup(b.dataset.w,{key:b.dataset.w,tr:b.dataset.tr});b.textContent="📕 Listede";b.disabled=true;}
  else if(a==="web")web(b);
  else if(a==="keep"){S.dict[b.dataset.w]=b.dataset.tr;save();IDX=null;b.textContent="✓ Kaydedildi";b.disabled=true;}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){const box=document.getElementById("dictbox");if(box)box.hidden=true;}});
window.YKD={open};
})();
