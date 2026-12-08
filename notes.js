/* YÖKDİL · Notlar (ajanda), el yazısı tanıma, "Claude'a sor" kutusu */
"use strict";
(function(){
const NKEY="yk-notes-v1",AKEY="yk-ai-key",MODEL="claude-sonnet-5-5";
let N={pages:[],cur:0};
try{const d=JSON.parse(localStorage.getItem(NKEY)||"null");if(d&&Array.isArray(d.pages))N=d;}catch(e){}
const nsave=()=>{try{localStorage.setItem(NKEY,JSON.stringify(N));}catch(e){alert("Not kaydedilemedi; iPad depolaması dolu olabilir.");}};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const aiKey=()=>{try{return localStorage.getItem(AKEY)||"";}catch(e){return "";}};
const TRDATE=d=>new Date(d+"T12:00:00").toLocaleDateString("tr-TR",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
const md=t=>esc(t).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/^#+\s*(.+)$/gm,"<b>$1</b>").replace(/^[-*]\s+/gm,"• ").replace(/\n/g,"<br>");

/* ---------- stil ---------- */
const css=`
#v-notes .nbar{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:10px}
.nbar .sp{flex:1}.npos{font:600 .9rem var(--f-ui);color:var(--muted);padding:0 4px}
.npage{position:relative;background:var(--sheet);border:1px solid var(--line);border-radius:6px;box-shadow:0 2px 10px rgba(0,0,0,.06);padding:22px 26px 12px;min-height:55vh;display:flex;flex-direction:column;margin-bottom:14px}
.nph{font:700 1.05rem var(--f-ui);color:var(--scrub);border-bottom:2px solid var(--scrub);padding-bottom:6px;margin-bottom:12px}
.npb{flex:1;display:flex;flex-direction:column;gap:12px}
.nitem{position:relative;padding:4px 34px 4px 10px;border-left:3px solid var(--line)}
.ntext{white-space:pre-wrap;font-size:1.02rem;line-height:1.55;outline:none;min-height:1.5em;border-radius:4px}
.ntext:focus{background:var(--scrub-soft)}
.nsrc{font-size:.78rem;color:var(--muted);margin-bottom:2px}
.ndel{position:absolute;right:2px;top:0;border:0;background:none;color:var(--muted);font-size:1.05rem;cursor:pointer;padding:4px}
.nink{display:block;width:100%;height:auto;color:var(--ink)}
.nirec{margin-top:4px}
.npf{text-align:center;color:var(--muted);font-size:.85rem;margin-top:18px}
.nlink{position:absolute;right:12px;top:6px;border:0;background:none;color:var(--muted);font-size:.8rem;cursor:pointer}
.nempty{color:var(--muted);font-style:italic}
.hwbox{border:1px solid var(--line);border-radius:10px;background:var(--sheet) repeating-linear-gradient(to bottom,transparent 0,transparent 47px,var(--line) 47px,var(--line) 48px);height:240px;overflow:hidden}
.hwc{width:100%;height:100%;touch-action:none;display:block;cursor:crosshair}
.hwt{width:100%;margin-top:8px;font:1rem var(--f-ui);padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink);box-sizing:border-box}
.hwrow{display:flex;margin-top:8px;gap:6px;flex-wrap:wrap;align-items:center}
.hwmsg{font-size:.85rem;color:var(--muted)}
.qtools{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
.qtb{border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:999px;padding:5px 11px;font:600 .82rem var(--f-ui);cursor:pointer;position:relative;z-index:3}
#nsheet{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 62px);width:min(680px,calc(100vw - 16px));max-height:72vh;overflow:auto;z-index:40;background:var(--sheet);border:1px solid var(--line);border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.3);padding:12px 14px;box-sizing:border-box}
.shd{display:flex;align-items:center;gap:8px;margin-bottom:6px}.shsub{color:var(--muted);font-size:.85rem}
.shx{margin-left:auto;border:0;background:none;font-size:1.25rem;color:var(--ink);cursor:pointer;padding:2px 6px}
.shq{font-family:var(--f-read);font-size:.95rem;color:var(--muted);margin-bottom:8px;max-height:5.5em;overflow:auto}
.shmsgs{display:flex;flex-direction:column;gap:8px;margin-bottom:8px}
.msg-user{align-self:flex-end;background:var(--scrub-soft);padding:7px 11px;border-radius:12px 12px 2px 12px;max-width:85%}
.msg-assistant{background:var(--paper);border:1px solid var(--line);padding:9px 12px;border-radius:12px 12px 12px 2px;line-height:1.55}
.msg-assistant.busy{color:var(--muted);font-style:italic}
.msg-err{color:var(--bad);font-size:.9rem}
.shchips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.shin{display:flex;gap:6px;align-items:flex-end}
.shta{flex:1;font:1rem var(--f-ui);padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink);min-width:0}
.nkey{width:100%;box-sizing:border-box;padding:8px;font:1rem var(--f-ui);border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink);margin-bottom:8px}
#nprint{display:none}
@media print{
 body>*:not(#nprint){display:none!important}
 #nprint{display:block!important}
 html,body{background:#fff!important}
 .npage{break-after:page;page-break-after:always;border:0;box-shadow:none;border-radius:0;min-height:25cm;color:#000;background:#fff;margin:0;padding:0 4mm}
 .npage:last-child{break-after:auto;page-break-after:auto}
 .nph{color:#000;border-color:#000}.nitem{border-left-color:#999;break-inside:avoid}.nsrc,.npf{color:#444}.nink{color:#000}
}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

/* ---------- sayfalar ---------- */
function ensurePage(){if(!N.pages.length){N.pages.push({id:uid(),date:todayStr(),items:[]});N.cur=0;nsave();}N.cur=Math.max(0,Math.min(N.cur|0,N.pages.length-1));}
function todayPage(){const t=todayStr();const c=N.pages[N.cur];if(c&&c.date===t)return c;
  for(let i=N.pages.length-1;i>=0;i--)if(N.pages[i].date===t)return N.pages[i];
  const p={id:uid(),date:t,items:[]};N.pages.push(p);return p;}
function addItem(it,pageId){const p=(pageId&&N.pages.find(x=>x.id===pageId))||todayPage();it.id=uid();it.t=Date.now();p.items.push(it);N.cur=N.pages.indexOf(p);nsave();
  if(S.tab==="notes")render();return N.pages.indexOf(p)+1;}
function findItem(id){for(const p of N.pages){const it=p.items.find(x=>x.id===id);if(it)return {p,it};}return null;}

function svgOf(it){const d=it.strokes.map(s=>"M"+s.x.map((x,i)=>x+" "+s.y[i]).join("L")).join("");
  return `<svg class="nink" viewBox="0 0 ${it.w} ${it.h}" style="max-width:${it.w}px"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;}
function itemHTML(it,print){const src=it.src?`<div class="nsrc">${esc(it.src.label||"")}${it.src.q?" · "+esc(it.src.q):""}</div>`:"";
  const del=print?"":`<button class="ndel" data-n="del" data-nid="${it.id}" title="Notu sil">✕</button>`;
  if(it.k==="i")return `<div class="nitem">${src}${svgOf(it)}${print?"":`<button class="btn small nirec" data-n="rec" data-nid="${it.id}">🔤 Yazıya çevir</button>`}${del}</div>`;
  return `<div class="nitem">${src}<div class="ntext"${print?"":` contenteditable="true" data-nid="${it.id}"`}>${esc(it.text)}</div>${del}</div>`;}
function pageHTML(p,i,print){return `<article class="npage"><header class="nph">${esc(TRDATE(p.date))}</header><div class="npb">${p.items.length?p.items.map(it=>itemHTML(it,print)).join(""):`<p class="nempty">Bu sayfa henüz boş.</p>`}</div><footer class="npf">— ${i+1} —</footer>${print?"":`<button class="nlink" data-n="delpage">Sayfayı sil</button>`}</article>`;}

function keyPanel(){const k=aiKey();
  return `<div class="panel"><h3>🤖 Claude bağlantısı</h3>
  <p class="hint" style="margin-top:0">“Claude'a sor” kutusu ve el yazısının daha doğru tanınması için gerekli. Anahtarı <b>console.anthropic.com</b> → API Keys bölümünden alırsın. Ücreti Claude aboneliğinden ayrıdır ve kullandıkça ödenir; bir soru genelde birkaç kuruş tutar. Anahtar yalnızca bu iPad'de saklanır ve yedek koduna girmez. Anahtar yoksa el yazısı Google'ın ücretsiz tanıma servisiyle çevrilir.</p>
  ${k?`<p>✓ Bağlı (anahtar …${esc(k.slice(-4))})</p><div class="row"><button class="btn small" data-n="keytest">Bağlantıyı dene</button><button class="btn small" data-n="keydel">Anahtarı kaldır</button></div>`
     :`<input class="nkey" type="password" placeholder="sk-ant-…" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="row"><button class="btn small primary" data-n="keysave">Kaydet</button></div>`}
  <div class="hint nkmsg"></div></div>`;}

function render(){const v=document.getElementById("v-notes");if(!v)return;ensurePage();const p=N.pages[N.cur],n=N.pages.length;
  v.innerHTML=`<div class="nbar"><button class="btn small" data-n="prev"${N.cur?"":" disabled"}>◀</button><span class="npos">Sayfa ${N.cur+1} / ${n}</span><button class="btn small" data-n="next"${N.cur<n-1?"":" disabled"}>▶</button><span class="sp"></span><button class="btn small" data-n="new">＋ Yeni sayfa</button><button class="btn small" data-n="pdf">📄 PDF olarak al</button></div>
  ${pageHTML(p,N.cur,false)}
  <div class="panel" id="nwrite"><h3>✍️ El yazısıyla not al</h3><p class="hint" style="margin-top:0">Kalemle çizgilerin üstüne yaz, sonra “Yazıya çevir”e bas. Çıkan metni kontrol edip “Notlara ekle” de. Not, yukarıda açık olan sayfaya eklenir.</p>${hwHTML()}</div>
`;
  hwInit(v.querySelector("#nwrite"),{page:p.id});}

/* ---------- Claude destek ---------- */
const RKEY="yk-req-v1",SUPPORT_URL="https://claude.ai/code/session_01QmCU7PiCWnhfadRc9MhkPr";
let R=[];try{const d=JSON.parse(localStorage.getItem(RKEY)||"[]");if(Array.isArray(d))R=d;}catch(e){}
const rsave=()=>{try{localStorage.setItem(RKEY,JSON.stringify(R));}catch(e){}};
const KINDS={eksik:"🐞 Hata / eksik",istek:"✨ Yeni özellik",soru:"❓ Soru",icerik:"📚 Ders / soru içeriği"};
function reqText(list){const ver=(window.YK_PROG&&YK_PROG.version)||"?";const L=[`YÖKDİL UYGULAMA · DESTEK TALEBİ (sürüm ${ver})`,""];
  list.forEach((r,i)=>{L.push(`${i+1}. [${KINDS[r.kind]||r.kind}] ${new Date(r.t).toLocaleString("tr-TR",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"})}`);L.push(r.text);L.push("");});
  return L.join("\n").trim();}
function renderHelp(){const v=document.getElementById("v-help");if(!v)return;const open=R.filter(r=>!r.done),done=R.filter(r=>r.done);
  const item=r=>`<div class="nitem"><div class="nsrc">${esc(KINDS[r.kind]||r.kind)} · ${esc(new Date(r.t).toLocaleString("tr-TR",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}))}</div><div class="ntext"${r.done?' style="opacity:.6;text-decoration:line-through"':""}>${esc(r.text)}</div>
    <div class="hwrow"><button class="btn small" data-n="rdone" data-rid="${r.id}">${r.done?"↺ Tekrar aç":"✓ Çözüldü"}</button><button class="btn small" data-n="rdel" data-rid="${r.id}">Sil</button></div></div>`;
  v.innerHTML=`<div class="panel"><h3>🤖 Claude destek</h3>
  <p class="hint" style="margin-top:0">Uygulamada bir eksik, hata ya da eklenmesini istediğin bir şey varsa buraya yaz. Talepler bu iPad'de birikir. Hazır olunca <b>“Kopyala ve Claude'a gönder”</b>e bas: hepsi panoya kopyalanır ve Claude sohbetin açılır; mesaj kutusuna yapıştırıp gönderirsin.</p>
  <div class="hwrow" style="margin-top:0">${Object.entries(KINDS).map(([k,t])=>`<button class="btn small${(window._rk||"eksik")===k?" primary":""}" data-n="rkind" data-k="${k}">${t}</button>`).join("")}</div>
  <textarea class="hwt rtext" rows="4" placeholder="Ne eksik ya da ne eklensin? Klavyeyle yaz ya da aşağıdaki kutuya kalemle yazıp “Yazıya çevir” de."></textarea>
  <details style="margin-top:8px"><summary class="hint" style="cursor:pointer">✍️ Kalemle yaz</summary><div id="rhw">${hwHTML().replace('data-hw="save">📒 Notlara ekle','data-hw="tobox">⬆ Yukarı aktar').replace('<button class="btn small" data-hw="raw">✍️ El yazısı olarak ekle</button>',"")}</div></details>
  <div class="hwrow"><button class="btn primary" data-n="radd">Talebi kaydet</button><span class="hwmsg rmsg"></span></div></div>
  <div class="panel"><h3>Bekleyen talepler (${open.length})</h3>${open.length?open.map(item).join(""):`<p class="nempty">Bekleyen talep yok.</p>`}
  <div class="hwrow"><button class="btn primary" data-n="rsend"${open.length?"":" disabled"}>📋 Kopyala ve Claude'a gönder</button><a class="btn" href="${SUPPORT_URL}" target="_blank" rel="noopener">Claude sohbetini aç</a></div>
  <textarea class="hwt rcopy" rows="5" readonly hidden></textarea></div>
  ${done.length?`<div class="panel"><h3>Çözülenler (${done.length})</h3>${done.map(item).join("")}</div>`:""}
  ${keyPanel()}`;
  hwInit(v.querySelector("#rhw"),{});}

/* ---------- el yazısı kutusu ---------- */
const HW=new WeakMap();let penSeen=false;
function hwHTML(){return `<div class="hw"><div class="hwbox"><canvas class="hwc"></canvas></div>
  <div class="hwrow"><button class="btn small primary" data-hw="rec">🔤 Yazıya çevir</button><button class="btn small" data-hw="undo">↶ Geri al</button><button class="btn small" data-hw="clear">Temizle</button><button class="btn small" data-hw="raw">✍️ El yazısı olarak ekle</button></div>
  <textarea class="hwt" rows="3" placeholder="Tanınan metin burada çıkar. Düzeltebilir ya da klavyeyle de yazabilirsin."></textarea>
  <div class="hwrow"><button class="btn small primary" data-hw="save">📒 Notlara ekle</button><span class="hwmsg"></span></div></div>`;}
function hwPt(cv,e){const r=cv.getBoundingClientRect();return [Math.round((e.clientX-r.left)*10)/10,Math.round((e.clientY-r.top)*10)/10];}
function hwInit(root,opt){const el=root.querySelector(".hw");const cv=el.querySelector("canvas");
  const s={el,cv,strokes:[],draw:null,t0:0,src:opt.src||null,page:opt.page||null};HW.set(el,s);hwSize(s);
  cv.addEventListener("pointerdown",e=>{if(e.pointerType==="pen")penSeen=true;if(e.pointerType==="touch"&&penSeen)return;
    e.preventDefault();e.stopPropagation();try{cv.setPointerCapture(e.pointerId);}catch(_){}
    if(!s.t0)s.t0=Date.now();const p=hwPt(cv,e);s.draw={x:[p[0]],y:[p[1]],t:[Date.now()-s.t0]};hwDraw(s);});
  cv.addEventListener("pointermove",e=>{if(!s.draw)return;e.preventDefault();const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
    for(const ev of evs.length?evs:[e]){const p=hwPt(cv,ev),d=s.draw;if(Math.hypot(p[0]-d.x[d.x.length-1],p[1]-d.y[d.y.length-1])<1)continue;d.x.push(p[0]);d.y.push(p[1]);d.t.push(Date.now()-s.t0);}hwDraw(s);});
  const end=()=>{if(s.draw){s.strokes.push(s.draw);s.draw=null;hwDraw(s);}};
  cv.addEventListener("pointerup",end);cv.addEventListener("pointercancel",end);
  cv.addEventListener("touchmove",e=>e.preventDefault(),{passive:false});
  return s;}
function hwSize(s){const dpr=window.devicePixelRatio||1;s.w=s.cv.clientWidth;s.h=s.cv.clientHeight;s.cv.width=Math.round(s.w*dpr);s.cv.height=Math.round(s.h*dpr);hwDraw(s);}
function hwDraw(s){const ctx=s.cv.getContext("2d"),dpr=window.devicePixelRatio||1;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,s.cv.width,s.cv.height);ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue("--ink").trim()||"#111";ctx.lineWidth=2.4;ctx.lineCap="round";ctx.lineJoin="round";
  for(const k of s.draw?[...s.strokes,s.draw]:s.strokes){ctx.beginPath();ctx.moveTo(k.x[0],k.y[0]);if(k.x.length===1)ctx.lineTo(k.x[0]+.1,k.y[0]+.1);for(let i=1;i<k.x.length;i++)ctx.lineTo(k.x[i],k.y[i]);ctx.stroke();}}
window.addEventListener("resize",()=>{document.querySelectorAll(".hw").forEach(el=>{const s=HW.get(el);if(s&&s.cv.clientWidth&&s.cv.clientWidth!==s.w)hwSize(s);});});
/* yazılan kısmı kırp: koordinatları sol üstten başlat */
function cropInk(strokes){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const s of strokes)for(let i=0;i<s.x.length;i++){x0=Math.min(x0,s.x[i]);y0=Math.min(y0,s.y[i]);x1=Math.max(x1,s.x[i]);y1=Math.max(y1,s.y[i]);}
  const P=8;return {w:Math.ceil(x1-x0+2*P),h:Math.ceil(y1-y0+2*P),strokes:strokes.map(s=>({x:s.x.map(v=>Math.round((v-x0+P)*10)/10),y:s.y.map(v=>Math.round((v-y0+P)*10)/10),t:s.t}))};}

/* ---------- tanıma ---------- */
async function recClaude(o){const sc=Math.min(2,1400/Math.max(o.w,1));const c=document.createElement("canvas");c.width=Math.round(o.w*sc);c.height=Math.round(o.h*sc);
  const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.scale(sc,sc);x.strokeStyle="#000";x.lineWidth=2.6;x.lineCap="round";x.lineJoin="round";
  for(const k of o.strokes){x.beginPath();x.moveTo(k.x[0],k.y[0]);if(k.x.length===1)x.lineTo(k.x[0]+.1,k.y[0]+.1);for(let i=1;i<k.x.length;i++)x.lineTo(k.x[i],k.y[i]);x.stroke();}
  const data=c.toDataURL("image/png").split(",")[1];
  return (await callClaude([{role:"user",content:[{type:"image",source:{type:"base64",media_type:"image/png",data}},{type:"text",text:"Bu görüntüde el yazısıyla yazılmış kısa bir ders notu var (Türkçe ve İngilizce karışık olabilir). Yazıyı aynen metne dök; satır sonlarını koru, içeriği düzeltme veya yorumlama. Okunamayan kelimeye [?] yaz. Yalnızca metni ver."}]}],"Sen el yazısını metne çeviren bir yardımcısın. Yalnızca çevrilen metni yazarsın.",600)).replace(/\*\*/g,"");}
async function recGoogle(o){if(!navigator.onLine)throw new Error("OFFLINE");const LH=48,lines={};
  for(const s of o.strokes){const cy=(Math.min(...s.y)+Math.max(...s.y))/2;const k=Math.floor(cy/LH);(lines[k]=lines[k]||[]).push(s);}
  const out=[];
  for(const k of Object.keys(lines).map(Number).sort((a,b)=>a-b)){const ink=lines[k].map(s=>[s.x.map(Math.round),s.y.map(Math.round),s.t]);let r;
    try{r=await fetch("https://inputtools.google.com/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8",{method:"POST",headers:{"content-type":"application/json"},
      body:JSON.stringify({options:"enable_pre_space",requests:[{writing_guide:{writing_area_width:Math.round(o.w),writing_area_height:Math.round(o.h)},ink,language:"tr"}]})});}catch(e){throw new Error("OFFLINE");}
    const j=await r.json().catch(()=>null);if(!j||j[0]!=="SUCCESS")throw new Error("Tanıma servisi cevap vermedi. Biraz sonra tekrar dene.");
    out.push(((j[1]&&j[1][0]&&j[1][0][1])||[""])[0]);}
  return out.join("\n");}
function recognize(o){return aiKey()?recClaude(o):recGoogle(o);}

/* ---------- Claude ---------- */
async function callClaude(messages,system,maxTok){const key=aiKey();if(!key)throw new Error("NOKEY");if(!navigator.onLine)throw new Error("OFFLINE");let r;
  try{r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":key,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:MODEL,max_tokens:maxTok||1200,system,messages})});}
  catch(e){throw new Error("OFFLINE");}
  const j=await r.json().catch(()=>({}));
  if(!r.ok){if(r.status===401)throw new Error("BADKEY");throw new Error((j.error&&j.error.message)||("HTTP "+r.status));}
  return (j.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("\n").trim();}
const errMsg=e=>({NOKEY:"Claude bağlantısı kurulmamış. Destek sekmesinin en altındaki “Claude bağlantısı” bölümüne API anahtarını gir.",OFFLINE:"İnternet yok. Claude'a sormak için internet gerekiyor.",BADKEY:"API anahtarı geçersiz. Destek sekmesinden kontrol et."}[e.message]||("Hata: "+e.message));
const SYS_ASK="Sen YÖKDİL Sağlık Bilimleri sınavına hazırlanan, İngilizce bilmeyen bir Türk veteriner hekime ders veren sabırlı bir İngilizce öğretmenisin. Her zaman Türkçe, sade ve kısa anlat (çoğunlukla 6–10 satır). Gramer terimlerini Türkçe karşılığıyla ver; İngilizce örnek cümlelerin yanına Türkçesini yaz. Öğrenci soruyu henüz cevaplamadıysa doğru şıkkı doğrudan söyleme: ipucu ver, kuralı hatırlat. Cevapladıysa doğru şıkkın neden doğru, seçtiği şıkkın neden yanlış olduğunu açıkla. Uygunsa YÖKDİL'de bu tip soruyu hızlı çözme taktiğini bir satırla ekle. Markdown tablo kullanma.";
const CONV={};let SH=null;
function qInfo(qi){if(!progRun)return null;const f=findTest(progRun.id);if(!f)return null;const q=f.t.questions[qi];const a=progRun.ans[qi];return {f,q,a,n:progRun.idx.indexOf(qi)+1,tid:progRun.id};}
function qContext(I){const L="ABCDE",q=I.q;let s=`Test: ${I.f.t.title}\nSoru: ${q.q}\nŞıklar:\n${q.options.map((o,i)=>L[i]+") "+o).join("\n")}\n`;
  if(I.a===undefined)s+="Öğrenci bu soruyu henüz cevaplamadı.\n";
  else s+=`Öğrencinin cevabı: ${L[I.a]}) ${q.options[I.a]} (${I.a===q.answer?"doğru":"yanlış"})\nDoğru cevap: ${L[q.answer]}) ${q.options[q.answer]}\nUygulamadaki kısa açıklama: ${q.explain||""}\n`;
  return s;}
function sheet(){let s=document.getElementById("nsheet");if(!s){s=document.createElement("div");s.id="nsheet";s.hidden=true;document.body.appendChild(s);}return s;}
function closeSheet(){const s=sheet();s.hidden=true;s.innerHTML="";SH=null;}
function openAsk(qi){const I=qInfo(qi);if(!I)return;const key=I.tid+"|"+qi;CONV[key]=CONV[key]||{qi,msgs:[]};SH={mode:"ask",key,qi};renderAsk();
  const ta=sheet().querySelector(".shta");if(ta&&!("ontouchstart" in window))ta.focus();}
function renderAsk(){const s=sheet();const c=CONV[SH.key];const I=qInfo(SH.qi);if(!I){closeSheet();return;}
  const quick=I.a===undefined?["İpucu ver","Bu soru hangi konuyu ölçüyor?","Cümledeki kelimeleri açıkla"]:I.a===I.q.answer?["Neden bu şık doğru?","Cümleyi Türkçeye çevir","Bu kuralı başka örneklerle anlat"]:["Benim şıkkım neden yanlış?","Doğru cevabı adım adım anlat","Bu kuralı başka örneklerle anlat"];
  const last=[...c.msgs].reverse().find(m=>m.role==="assistant");
  s.innerHTML=`<div class="shd"><b>🤖 Claude'a sor</b><span class="shsub">${esc(I.f.t.title)} · Soru ${I.n}</span><button class="shx" data-s="close" aria-label="Kapat">✕</button></div>
  <div class="shq" lang="en">${esc(I.q.q)}</div>
  <div class="shmsgs">${c.msgs.map(m=>`<div class="msg-${m.role}">${m.role==="user"?esc(m.show):md(m.content)}</div>`).join("")}${c.busy?`<div class="msg-assistant busy">Claude düşünüyor…</div>`:""}${c.err?`<div class="msg-err">${esc(c.err)}</div>`:""}</div>
  ${c.msgs.length||c.busy?"":`<div class="shchips">${quick.map(t=>`<button class="btn small" data-s="quick" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>`}
  <div class="shin"><textarea class="shta" rows="2" placeholder="Neyi anlamadın? Yaz ya da kalemle karala (Scribble)."${c.busy?" disabled":""}></textarea><button class="btn primary" data-s="send"${c.busy?" disabled":""}>Gönder</button></div>
  ${last&&!c.busy?`<div class="hwrow"><button class="btn small" data-s="tonote">📒 Son cevabı notlara ekle</button><span class="hwmsg"></span></div>`:""}`;
  s.hidden=false;const m=s.querySelector(".shmsgs");if(m&&c.msgs.length)s.scrollTop=s.scrollHeight;}
async function sendAsk(txt){txt=(txt||"").trim();if(!txt||!SH)return;const key=SH.key;const c=CONV[key];const I=qInfo(c.qi);if(!I||c.busy)return;
  c.err=null;c.msgs.push({role:"user",show:txt,content:c.msgs.length?txt:qContext(I)+"\nÖğrencinin sorusu: "+txt});c.busy=true;renderAsk();
  try{const ans=await callClaude(c.msgs.map(m=>({role:m.role,content:m.content})),SYS_ASK,1200);c.msgs.push({role:"assistant",content:ans||"(boş cevap)"});}
  catch(e){const u=c.msgs.pop();c.err=errMsg(e);c.retry=u&&u.show;}
  c.busy=false;if(SH&&SH.key===key){renderAsk();if(c.err&&c.retry){const ta=sheet().querySelector(".shta");if(ta)ta.value=c.retry;}}}
function openQNote(qi){const I=qInfo(qi);if(!I)return;SH={mode:"note",qi};const s=sheet();
  s.innerHTML=`<div class="shd"><b>📒 Not al</b><span class="shsub">${esc(I.f.t.title)} · Soru ${I.n} → bugünün sayfasına</span><button class="shx" data-s="close" aria-label="Kapat">✕</button></div>${hwHTML()}`;
  s.hidden=false;hwInit(s,{src:{label:I.f.t.title+" · Soru "+I.n,q:I.q.q}});}

/* ---------- PDF (yazdır → PDF) ---------- */
function printAll(){ensurePage();let el=document.getElementById("nprint");if(!el){el=document.createElement("div");el.id="nprint";document.body.appendChild(el);}
  el.innerHTML=N.pages.map((p,i)=>pageHTML(p,i,true)).join("");const t=document.title;document.title="YÖKDİL Notlarım "+todayStr();
  const done=()=>{document.title=t;el.innerHTML="";window.removeEventListener("afterprint",done);};window.addEventListener("afterprint",done);
  setTimeout(()=>{try{window.print();}catch(e){alert("Bu cihazda yazdırma açılamadı. Uygulamayı Safari'de açıp tekrar dene.");done();}},50);}

/* ---------- olaylar ---------- */
function hwMsg(s,t){const m=s.el.querySelector(".hwmsg");if(m)m.textContent=t;}
document.addEventListener("click",async e=>{const t=e.target;
  const ask=t.closest&&t.closest("[data-ask]");if(ask){openAsk(+ask.dataset.ask);return;}
  const qn=t.closest&&t.closest("[data-qnote]");if(qn){openQNote(+qn.dataset.qnote);return;}
  const sb=t.closest&&t.closest("#nsheet [data-s]");if(sb){const a=sb.dataset.s;
    if(a==="close")closeSheet();
    else if(a==="quick")sendAsk(sb.dataset.t);
    else if(a==="send"){const ta=sheet().querySelector(".shta");sendAsk(ta&&ta.value);}
    else if(a==="tonote"&&SH){const c=CONV[SH.key];const I=qInfo(c.qi);const last=[...c.msgs].reverse().find(m=>m.role==="assistant");const lu=[...c.msgs].reverse().find(m=>m.role==="user");
      if(last&&I){const pg=addItem({k:"t",text:(lu?"Sorum: "+lu.show+"\n\n":"")+last.content.replace(/\*\*(.+?)\*\*/g,"$1"),src:{label:"🤖 Claude · "+I.f.t.title+" · Soru "+I.n,q:I.q.q}});const m=sheet().querySelector(".hwmsg");if(m)m.textContent=`Eklendi ✓ (Notlar › sayfa ${pg})`;}}
    return;}
  const hb=t.closest&&t.closest(".hw [data-hw]");if(hb){const s=HW.get(hb.closest(".hw"));if(!s)return;const a=hb.dataset.hw;const ta=s.el.querySelector(".hwt");
    if(a==="undo"){s.strokes.pop();hwDraw(s);}
    else if(a==="clear"){s.strokes=[];s.t0=0;hwDraw(s);}
    else if(a==="rec"){if(!s.strokes.length){hwMsg(s,"Önce kutuya yaz.");return;}hb.disabled=true;hwMsg(s,"Tanınıyor…");
      try{const txt=await recognize({strokes:s.strokes,w:s.w,h:s.h});ta.value=(ta.value.trim()?ta.value.trimEnd()+"\n":"")+txt;s.strokes=[];s.t0=0;hwDraw(s);hwMsg(s,"✓ Kontrol et, gerekirse düzelt, sonra “Notlara ekle”.");}
      catch(err){hwMsg(s,err.message==="OFFLINE"?"İnternet yok. “El yazısı olarak ekle” ile kaydet; internet gelince notta “Yazıya çevir”e basarsın.":errMsg(err));}
      hb.disabled=false;}
    else if(a==="raw"){if(!s.strokes.length){hwMsg(s,"Önce kutuya yaz.");return;}const c=cropInk(s.strokes);const pg=addItem({k:"i",...c,src:s.src},s.page);s.strokes=[];s.t0=0;hwDraw(s);if(S.tab!=="notes")hwMsg(s,`Eklendi ✓ (Notlar › sayfa ${pg})`);}
    else if(a==="tobox"){const txt=ta.value.trim();if(!txt){hwMsg(s,"Önce “Yazıya çevir”e bas.");return;}const rt=document.querySelector("#v-help .rtext");rt.value=(rt.value.trim()?rt.value.trimEnd()+"\n":"")+txt;ta.value="";hwMsg(s,"✓ Yukarıdaki kutuya aktarıldı.");}
    else if(a==="save"){const txt=ta.value.trim();if(!txt){hwMsg(s,s.strokes.length?"Önce “Yazıya çevir”e bas ya da “El yazısı olarak ekle”yi kullan.":"Eklenecek bir şey yok.");return;}
      const pg=addItem({k:"t",text:txt,src:s.src},s.page);ta.value="";if(S.tab!=="notes")hwMsg(s,`Eklendi ✓ (Notlar › sayfa ${pg})`);}
    return;}
  const nb=t.closest&&t.closest("#v-notes [data-n],#v-help [data-n]");if(nb){const a=nb.dataset.n;const sec=nb.closest("section");const rr=()=>sec.id==="v-help"?renderHelp():render();
    if(a==="prev"){N.cur--;nsave();render();}
    else if(a==="next"){N.cur++;nsave();render();}
    else if(a==="new"){N.pages.push({id:uid(),date:todayStr(),items:[]});N.cur=N.pages.length-1;nsave();render();window.scrollTo(0,0);}
    else if(a==="pdf")printAll();
    else if(a==="delpage"){const p=N.pages[N.cur];if(p&&(!p.items.length||confirm("Bu sayfadaki tüm notlar silinsin mi?"))){N.pages.splice(N.cur,1);N.cur=Math.max(0,N.cur-1);nsave();render();}}
    else if(a==="del"){const f=findItem(nb.dataset.nid);if(f&&confirm("Bu not silinsin mi?")){f.p.items=f.p.items.filter(x=>x!==f.it);nsave();render();}}
    else if(a==="rec"){const f=findItem(nb.dataset.nid);if(!f)return;nb.disabled=true;nb.textContent="Tanınıyor…";
      try{const txt=await recognize(f.it);f.it.k="t";f.it.text=txt;delete f.it.strokes;delete f.it.w;delete f.it.h;nsave();render();}
      catch(err){alert(err.message==="OFFLINE"?"İnternet yok; internet gelince tekrar dene.":errMsg(err));nb.disabled=false;nb.textContent="🔤 Yazıya çevir";}}
    else if(a==="keysave"){const v=(sec.querySelector(".nkey").value||"").trim();if(!/^sk-ant-/.test(v)){sec.querySelector(".nkmsg").textContent="Anahtar “sk-ant-” ile başlamalı.";return;}try{localStorage.setItem(AKEY,v);}catch(_){}rr();}
    else if(a==="keydel"){if(confirm("API anahtarı bu iPad'den silinsin mi?")){try{localStorage.removeItem(AKEY);}catch(_){}rr();}}
    else if(a==="keytest"){const m=sec.querySelector(".nkmsg");m.textContent="Deneniyor…";try{const r=await callClaude([{role:"user",content:"Sadece 'Bağlantı tamam' yaz."}],"Kısa cevap ver.",20);m.textContent="✓ "+r;}catch(err){m.textContent=errMsg(err);}}
    else if(a==="rkind"){window._rk=nb.dataset.k;sec.querySelectorAll('[data-n="rkind"]').forEach(b=>b.classList.toggle("primary",b===nb));}
    else if(a==="radd"){const ta=sec.querySelector(".rtext");const txt=ta.value.trim();if(!txt){sec.querySelector(".rmsg").textContent="Önce ne istediğini yaz.";return;}R.push({id:uid(),t:Date.now(),kind:window._rk||"eksik",text:txt});rsave();renderHelp();sec.querySelector(".rmsg").textContent="Kaydedildi ✓";}
    else if(a==="rdone"){const r=R.find(x=>x.id===nb.dataset.rid);if(r){r.done=!r.done;rsave();renderHelp();}}
    else if(a==="rdel"){if(confirm("Bu talep silinsin mi?")){R=R.filter(x=>x.id!==nb.dataset.rid);rsave();renderHelp();}}
    else if(a==="rsend"){const txt=reqText(R.filter(r=>!r.done));const box=sec.querySelector(".rcopy");box.hidden=false;box.value=txt;
      (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>{nb.textContent="Kopyalandı ✓ · sohbete yapıştır";}).catch(()=>{box.select();nb.textContent="Kutudaki metni kopyala, sonra sohbete yapıştır";});
      window.open(SUPPORT_URL,"_blank");}
    return;}
});
document.addEventListener("focusout",e=>{const el=e.target.closest&&e.target.closest("#v-notes .ntext[data-nid]");if(!el)return;const f=findItem(el.dataset.nid);if(!f)return;
  const v=el.innerText.replace(/\n$/,"");if(v!==f.it.text){f.it.text=v;nsave();}});

window.YKN={render,renderHelp,close:closeSheet,exportData:()=>N,importData:d=>{if(!d||!Array.isArray(d.pages))return;for(const p of d.pages){const ex=N.pages.find(x=>x.id===p.id);if(!ex)N.pages.push(p);else for(const it of p.items||[])if(!ex.items.some(x=>x.id===it.id))ex.items.push(it);}nsave();}};
})();
