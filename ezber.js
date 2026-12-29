/* YÖKDİL · 📇 Ezber kartları — notlarımdaki kelime ve bağlaçlar
   Aşama 1: seçenekli (İngilizce → 4 Türkçe anlam). 5 doğru → Aşama 2.
   Aşama 2: yazarak (Türkçe → İngilizcesini yaz). 2 doğru → ✅ Bilinenler (30 günde bir yazarak kontrol). */
"use strict";
(function(){
const D=window.YK_NOTVOCAB;if(!D)return;
const KEY="yk-ez-v1",MC_NEED=5,TY_NEED=2,MC_GAP=[1,1,2,3,4],KNOWN_GAP=30;
const SV=[];try{for(const wk of (window.YK_PROG&&window.YK_PROG.weeks)||[])for(const l of wk.lessons||[])for(const v of l.vocab||[])SV.push({id:"s:"+l.id+":"+v.w,k:"s",lid:l.id,lt:l.title,...v});}catch(_){}
const CARDS=[...D.words.map(x=>({id:"w:"+x.w,k:"w",...x})),...D.conn.map(x=>({id:"c:"+x.w,k:"c",...x})),...SV];
const BYID=new Map(CARDS.map(c=>[c.id,c]));
let E={c:{},np:20,dn:{},deck:"all"};
try{const d=JSON.parse(localStorage.getItem(KEY)||"null");if(d&&d.c)E=Object.assign(E,d);}catch(e){}
/* eski kart verisini yeni düzene taşı */
for(const id in E.c){const s=E.c[id];if(s.mc===undefined){s.mc=Math.min(MC_NEED,Math.max(0,((s.b||1)-1)*2));s.ty=0;s.known=false;}}
const esave=()=>{try{localStorage.setItem(KEY,JSON.stringify(E));}catch(e){}};
const today=()=>todayStr();
const addDays=(d,n)=>{const t=new Date(d+"T12:00:00");t.setDate(t.getDate()+n);return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0");};
const inDeck=c=>E.deck==="all"||(E.deck==="w"&&c.k==="w")||(E.deck==="c"&&c.k==="c")||(E.deck==="s"&&c.k==="s")||(E.deck.startsWith("s:")&&c.k==="s"&&c.lid===E.deck.slice(2));
const newToday=()=>E.dn[today()]||0;
const stage=s=>!s?"new":s.known?"known":s.mc>=MC_NEED?"type":"mc";
function counts(){const t=today();let due=0,nw=0,known=0,type=0,mc=0;
  for(const c of CARDS){const s=E.c[c.id];if(!s){if(inDeck(c))nw++;continue;}const g=stage(s);
    if(g==="known")known++;else if(g==="type")type++;else mc++;if(inDeck(c)&&s.due<=t)due++;}
  return {due,nw,known,type,mc,newLeft:Math.max(0,Math.min(nw,E.np-newToday())),total:CARDS.length};}
function buildQueue(){const t=today();const dueC=CARDS.filter(c=>inDeck(c)&&E.c[c.id]&&E.c[c.id].due<=t).sort((a,b)=>E.c[a.id].due.localeCompare(E.c[b.id].due));
  const left=E.deck.startsWith("s:")?1e9:Math.max(0,E.np-newToday());const nw=CARDS.filter(c=>inDeck(c)&&!E.c[c.id]).slice(0,left);
  const q=[];let i=0,j=0;while(i<dueC.length||j<nw.length){if(i<dueC.length)q.push(dueC[i++].id);if(i<dueC.length)q.push(dueC[i++].id);if(j<nw.length)q.push(nw[j++].id);}
  return q;}
let Q=[],cur=null,mode="mc",opts=[],picked=null,res=null,hintN=0,sess={ok:0,bad:0},view="cards";

const css=`
#ezbox{position:fixed;inset:0;z-index:45;background:var(--paper);overflow:auto;padding:14px 14px calc(env(safe-area-inset-bottom,0px) + 20px)}
#ezbox .ezw{max-width:640px;margin:0 auto}
#ezbox .ezh{display:flex;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap}
#ezbox .ezh b{font:700 1.15rem var(--f-ui)}
#ezbox .ezx{margin-left:auto;border:1px solid var(--line);background:var(--sheet);color:var(--ink);border-radius:10px;padding:6px 12px;font:600 .9rem var(--f-ui);cursor:pointer}
#ezbox .ezst{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}
#ezbox .ezst span{background:var(--sheet);border:1px solid var(--line);border-radius:999px;padding:4px 10px;font-size:.82rem}
#ezbox .ezcard{background:var(--sheet);border:1px solid var(--line);border-radius:18px;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:22px 20px;text-align:center}
#ezbox .ezk{font-size:.78rem;color:var(--muted);text-transform:uppercase;letter-spacing:.05em}
#ezbox .ezf{font:700 2rem var(--f-read);margin:10px 0 4px;word-break:break-word}
#ezbox .ezf.tr{font:700 1.5rem var(--f-ui)}
#ezbox .ezsub{color:var(--muted);font-size:.95rem}
#ezbox .ezdots{margin:6px 0 2px;font-size:.85rem;color:var(--muted)}
#ezbox .ezopts{display:grid;gap:8px;margin-top:14px;text-align:left}
#ezbox .ezopts button{padding:13px 14px;border-radius:12px;border:1px solid var(--line);background:var(--paper);color:var(--ink);font:600 1.02rem var(--f-ui);cursor:pointer;text-align:left}
#ezbox .ezopts button .n{color:var(--muted);margin-right:8px}
#ezbox .ezopts button.ok{border:2px solid #16a34a;background:rgba(22,163,74,.12)}
#ezbox .ezopts button.bad{border:2px solid #dc2626;background:rgba(220,38,38,.1)}
#ezbox .ezopts button:disabled{cursor:default}
#ezbox .eztype{margin-top:14px}
#ezbox .eztype input{width:100%;box-sizing:border-box;font:600 1.25rem var(--f-read);padding:12px 14px;border:2px solid var(--line);border-radius:12px;background:var(--paper);color:var(--ink);text-align:center}
#ezbox .eztype input:focus{border-color:var(--scrub);outline:none}
#ezbox .ezhint{font:600 1.15rem var(--f-read);letter-spacing:.18em;margin:10px 0 4px;color:var(--scrub)}
#ezbox .ezrow{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:10px}
#ezbox .ezres{margin-top:12px;padding:10px 12px;border-radius:12px;font-weight:700}
#ezbox .ezres.ok{background:rgba(22,163,74,.14);color:#15803d}#ezbox .ezres.bad{background:rgba(220,38,38,.12);color:#b91c1c}
#ezbox .ezback{margin-top:14px;padding-top:12px;border-top:1px dashed var(--line);text-align:left}
#ezbox .ezback .s{font-size:.95rem;margin:6px 0}
#ezbox .ezback .x{background:var(--paper);border-left:3px solid var(--scrub);border-radius:6px;padding:8px 10px;margin-top:8px}
#ezbox .ezback .x i{font-family:var(--f-read);font-size:1.05rem}
#ezbox .ezback .x b{color:var(--scrub)}
#ezbox .eznext{width:100%;margin-top:12px;padding:14px;border-radius:12px;font:700 1.05rem var(--f-ui)}
#ezbox .ezpb{height:8px;background:var(--line);border-radius:4px;overflow:hidden;margin:4px 0 12px;display:flex}#ezbox .ezpb i{display:block;height:100%}
#ezbox .ezopt{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}
#ezbox .ezdone{text-align:center;padding:30px 10px}
#ezbox .ezlist{text-align:left}#ezbox .ezlist .it{display:flex;gap:10px;align-items:center;padding:9px 4px;border-bottom:1px solid var(--line)}
#ezbox .ezlist .it .w{font:700 1.02rem var(--f-read);min-width:120px}#ezbox .ezlist .it .t{flex:1;color:var(--muted);font-size:.92rem}
.ezban{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:var(--sheet);border:1px solid var(--line);border-radius:14px;padding:10px 14px;margin:0 0 12px}
.ezban .t{flex:1;min-width:180px}.ezban .t b{display:block}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

const say=(t)=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/…/g," ").replace(/\(.*?\)/g,""));u.lang="en-US";u.rate=.85;speechSynthesis.speak(u);}catch(_){}};
const bold=ex=>esc(ex).replace(/\[(.+?)\]/g,"<b>$1</b>");
const plain=ex=>ex.replace(/\[(.+?)\]/g,"$1");
const norm=w=>String(w||"").toLowerCase().replace(/\(.*?\)/g," ").replace(/…|\.\.\./g," ").replace(/[’']/g,"'").replace(/[^a-z' -]/g," ").replace(/\s+/g," ").trim();
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=Array.from({length:n+1},(_,j)=>j);
  for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c;}return p[n];}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function makeOpts(c){const pool=CARDS.filter(x=>x.k===c.k&&x.id!==c.id&&x.tr!==c.tr&&(c.k!=="w"||x.pos===c.pos));
  const alt=CARDS.filter(x=>x.k===c.k&&x.id!==c.id&&x.tr!==c.tr);const src=pool.length>=3?pool:alt;const used=new Set([c.tr]);const out=[];
  for(const x of shuffle(src.slice())){if(used.has(x.tr))continue;used.add(x.tr);out.push(x.tr);if(out.length===3)break;}
  return shuffle([c.tr,...out]);}
function mask(w,n){let k=0;return [...w].map(ch=>/[a-z]/i.test(ch)?(k++<n?ch:"_"):ch===" "?"\u2003":ch).join(" ");}

function box(){let b=document.getElementById("ezbox");if(!b){b=document.createElement("div");b.id="ezbox";b.hidden=true;document.body.appendChild(b);}return b;}
function header(){const c=counts();const w=n=>(n/c.total*100).toFixed(1)+"%";
  return `<div class="ezh"><b>📇 Ezber kartları</b><button class="btn small" data-ez="known">✅ Bilinenler (${c.known})</button><button class="ezx" data-ez="close">Kapat ✕</button></div>
  <div class="ezst"><span>🔁 Bugün tekrar: <b>${c.due}</b></span><span>🆕 Bugün yeni: <b>${c.newLeft}</b></span><span>🔘 Seçenekli: <b>${c.mc}</b></span><span>✍️ Yazma: <b>${c.type}</b></span><span>✅ Bilinen: <b>${c.known}</b> / ${c.total}</span></div>
  <div class="ezpb" title="yeşil: bilinen · sarı: yazma aşaması · mavi: seçenekli aşama"><i style="width:${w(c.known)};background:#16a34a"></i><i style="width:${w(c.type)};background:#eab308"></i><i style="width:${w(c.mc)};background:#60a5fa"></i></div>`;}
function backInfo(){return `<div class="ezback">
  ${cur.k==="w"&&cur.syn&&cur.syn.length?`<div class="s">🟰 <b>Eş anlamlıları:</b> <span lang="en">${esc(cur.syn.join(", "))}</span></div>`:""}
  ${cur.k==="c"?`<div class="s">🏷️ <b>Grup:</b> ${esc(cur.cat)}${cur.gr?` · <b>Yapı:</b> ${esc(cur.gr)}`:""}</div>`:""}
  <div class="x"><i lang="en">${bold(cur.ex)}</i><br><span class="ezsub">${esc(cur.extr)}</span></div>
  <div class="ezrow"><button class="btn small" data-ez="say">🔊 Kelimeyi dinle</button><button class="btn small" data-ez="sayex">🔊 Örneği dinle</button></div></div>`;}
function render(){const b=box();if(b.hidden)return;
  if(view==="known"){const ks=CARDS.filter(c=>stage(E.c[c.id])==="known");
    b.innerHTML=`<div class="ezw">${header()}<div class="ezcard ezlist"><h3 style="margin:0 0 6px">✅ Bilinen kelimeler (${ks.length})</h3>
      <p class="hint" style="margin-top:0">5 kez seçenekle ve 2 kez yazarak doğru bildiklerin. 30 günde bir yazarak kontrol edilir; unutursan yazma aşamasına geri döner.</p>
      ${ks.length?ks.map(c=>`<div class="it"><span class="w" lang="en">${esc(c.w)}</span><span class="t">${esc(c.tr)}</span><button class="btn small" data-ez="relearn" data-id="${esc(c.id)}">↺ Tekrar çalış</button></div>`).join(""):`<p class="ezsub">Henüz yok. Kartları çözdükçe burası dolacak.</p>`}
      <div class="ezrow"><button class="btn primary" data-ez="back">← Kartlara dön</button></div></div></div>`;return;}
  if(!cur){const c=counts();
    b.innerHTML=`<div class="ezw">${header()}<div class="ezcard ezdone"><div style="font-size:2.4rem">🎉</div><h3 style="margin:8px 0">Bugünlük kartlar bitti!</h3>
      <p class="ezsub">Doğru bildiklerin birkaç gün sonra, bilemediklerin yarın tekrar gelecek.</p>
      <div class="ezopt" style="justify-content:center;margin-top:12px">${c.nw?`<button class="btn primary" data-ez="more">＋ 10 yeni kart daha</button>`:""}<button class="btn" data-ez="close">Kapat</button></div></div>
      ${settings()}</div>`;return;}
  const s=E.c[cur.id];const g=stage(s);const kind=cur.k==="w"?`Kelime · ${esc(cur.pos)} · ${cur.day}. gün`:cur.k==="s"?`⭐ Yıldızlı soru kelimesi · ${esc(cur.pos)}`:`Bağlaç`;
  let body;
  if(mode==="mc"){const n=s?s.mc:0;
    body=`<div class="ezk">${kind} · ${g==="new"?"🆕 yeni":"🔘 seçenekli"}</div><div class="ezf" lang="en">${esc(cur.w)}</div>
      <div class="ezdots">${"●".repeat(n)}${"○".repeat(MC_NEED-n)} &nbsp;${n}/${MC_NEED} doğru → sonra yazma</div>
      <div class="ezopts">${opts.map((o,i)=>{let cls="";if(picked!==null){if(o===cur.tr)cls="ok";else if(i===picked)cls="bad";}
        return `<button class="${cls}" data-ez="pick" data-i="${i}"${picked!==null?" disabled":""}><span class="n">${i+1})</span>${esc(o)}</button>`;}).join("")}</div>
      ${res?`<div class="ezres ${res.ok?"ok":"bad"}">${esc(res.msg)}</div>${backInfo()}<button class="btn primary eznext" data-ez="next">Devam →</button>`:""}`;}
  else{const n=s?s.ty:0;const hw=hintN?mask(cur.w,hintN):mask(cur.w,1);
    body=`<div class="ezk">${kind} · ${g==="known"?"✅ bilinen · kontrol":"✍️ yazma aşaması"}</div><div class="ezf tr">${esc(cur.tr)}</div>
      ${cur.k==="c"?`<div class="ezsub">${esc(cur.cat)}</div>`:""}
      <div class="ezdots">${g==="known"?"Bilinenlerde kalması için doğru yaz":`${"●".repeat(n)}${"○".repeat(TY_NEED-n)} &nbsp;${n}/${TY_NEED} doğru yazım → ✅ bilinenler`}</div>
      <div class="ezhint" lang="en">${esc(hw)}</div>
      <div class="eztype"><input id="eztin" type="text" placeholder="İngilizcesini yaz…" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="en"${res?" disabled":""} value="${res?esc(res.typed||""):""}"></div>
      ${res?`<div class="ezres ${res.ok?"ok":"bad"}">${esc(res.msg)}</div>${backInfo()}<button class="btn primary eznext" data-ez="next">Devam →</button>`
           :`<div class="ezrow"><button class="btn primary" data-ez="check">Kontrol et</button><button class="btn" data-ez="hint">💡 Bir harf daha</button><button class="btn" data-ez="giveup">Bilmiyorum</button></div>`}`;}
  b.innerHTML=`<div class="ezw">${header()}<div class="ezcard">${body}</div>
    <p class="hint" style="text-align:center">Kalan: ${Q.length+1} kart · Bu oturum: ${sess.ok} ✓ · ${sess.bad} ✗</p>${settings()}</div>`;
  if(mode==="type"&&!res){const i=document.getElementById("eztin");if(i&&!("ontouchstart" in window))i.focus();}}
function settings(){return `<details style="margin-top:14px"><summary class="hint" style="cursor:pointer">⚙️ Ayarlar</summary>
  <div class="ezopt"><span class="hint" style="margin:0">Kartlar:</span>${[["all","Hepsi"],["w","Kelimeler"],["c","Bağlaçlar"],["s","⭐ Yıldızlı"]].concat(E.deck.startsWith("s:")?[[E.deck,"⭐ Bu ders"]]:[]).map(([k,t])=>`<button class="btn small${E.deck===k?" primary":""}" data-ez="deck" data-v="${k}">${t}</button>`).join("")}</div>
  <div class="ezopt"><span class="hint" style="margin:0">Günde yeni kart:</span>${[10,20,30,40].map(n=>`<button class="btn small${E.np===n?" primary":""}" data-ez="np" data-v="${n}">${n}</button>`).join("")}</div></details>`;}
function next(){cur=Q.length?BYID.get(Q.shift()):null;picked=null;res=null;hintN=0;
  if(cur){const g=stage(E.c[cur.id]);mode=(g==="type"||g==="known")?"type":"mc";if(mode==="mc")opts=makeOpts(cur);}
  render();}
function ensure(){const t=today();let s=E.c[cur.id];if(!s){s=E.c[cur.id]={mc:0,ty:0,known:false,due:t,n:0,l:0};E.dn[t]=(E.dn[t]||0)+1;}return s;}
function requeue(){Q.splice(Math.min(3,Q.length),0,cur.id);}
function pick(i){if(picked!==null||!cur)return;picked=i;const s=ensure();const t=today();s.n++;const ok=opts[i]===cur.tr;
  if(ok){s.mc=Math.min(MC_NEED,s.mc+1);sess.ok++;
    if(s.mc>=MC_NEED){s.due=addDays(t,1);res={ok:true,msg:`✓ Doğru! 5/5 tamam — bu kelime artık yazma aşamasında. Bir dahaki sefere İngilizcesini yazacaksın.`};}
    else{s.due=addDays(t,MC_GAP[s.mc-1]||1);res={ok:true,msg:`✓ Doğru! (${s.mc}/${MC_NEED}) Sonraki günlerde tekrar gelecek.`};}}
  else{s.mc=Math.max(0,s.mc-1);s.l++;s.due=t;sess.bad++;requeue();res={ok:false,msg:`✗ Doğrusu: ${cur.tr} — birazdan tekrar gelecek.`};}
  esave();render();}
function check(giveup){if(res||!cur)return;const inp=document.getElementById("eztin");const typed=giveup?"":(inp&&inp.value||"");
  const a=norm(typed),b=norm(cur.w);const s=ensure();const t=today();s.n++;
  const d=lev(a,b);const tol=b.replace(/ /g,"").length>=10?2:b.length>=5?1:0;
  const ok=!giveup&&a&&d<=tol;
  if(ok&&hintN>1){s.due=addDays(t,1);sess.ok++;res={ok:true,typed,msg:`✓ Doğru, ama ipucuyla — bu sefer sayılmadı, yarın yine yazacaksın. (${cur.w})`};}
  else if(ok){const typo=d>0?` (küçük yazım hatası; doğrusu: ${cur.w})`:"";sess.ok++;
    if(s.known){s.due=addDays(t,KNOWN_GAP);res={ok:true,typed,msg:`✓ Doğru! Bilinenlerde kalmaya devam.${typo}`};}
    else{s.ty++;if(s.ty>=TY_NEED){s.known=true;s.kd=t;s.due=addDays(t,KNOWN_GAP);res={ok:true,typed,msg:`🎉 Doğru! Bu kelime artık ✅ Bilinenler listesinde.${typo}`};}
         else{s.due=addDays(t,2);res={ok:true,typed,msg:`✓ Doğru! (${s.ty}/${TY_NEED}) Bir kez daha doğru yazarsan bilinenlere geçecek.${typo}`};}}}
  else{s.l++;sess.bad++;const was=s.known;s.known=false;s.ty=0;s.due=t;requeue();
    res={ok:false,typed,msg:`✗ Doğrusu: ${cur.w}${was?" — bilinenlerden çıktı, yazma aşamasına döndü.":" — birazdan tekrar gelecek."}`};}
  esave();render();}
function open(deck){if(deck)E.deck=deck;view="cards";const b=box();b.hidden=false;document.body.style.overflow="hidden";sess={ok:0,bad:0};Q=buildQueue();next();}
function close(){const b=box();b.hidden=true;b.innerHTML="";document.body.style.overflow="";cur=null;try{speechSynthesis.cancel();}catch(_){}
  if(S.tab==="prog"&&typeof renderProg==="function"&&!progRun)renderProg();}
function banner(){const c=counts();const n=c.due+c.newLeft;
  return `<div class="ezban"><div class="t"><b>📇 Ezber kartları · notlarındaki kelime ve bağlaçlar</b><span class="hint" style="margin:0">${n?`Bugün ${n} kart seni bekliyor (${c.due} tekrar + ${c.newLeft} yeni)`:"Bugünlük kartlar bitti ✓"} · ✅ bilinen ${c.known}/${c.total} · ✍️ yazma ${c.type}</span></div><button class="btn${n?" primary":""}" data-ez-open>${n?"Başla →":"Aç"}</button></div>`;}

document.addEventListener("click",e=>{const o=e.target.closest&&e.target.closest("[data-ez-open]");if(o){open(o.dataset.ezOpen||null);return;}
  const b=e.target.closest&&e.target.closest("#ezbox [data-ez]");if(!b)return;const a=b.dataset.ez;
  if(a==="close")close();
  else if(a==="pick")pick(+b.dataset.i);
  else if(a==="check")check(false);
  else if(a==="giveup")check(true);
  else if(a==="hint"){hintN=Math.max(2,hintN+1);const v=(document.getElementById("eztin")||{}).value||"";render();const i=document.getElementById("eztin");if(i)i.value=v;}
  else if(a==="next")next();
  else if(a==="say"&&cur)say(cur.w);
  else if(a==="sayex"&&cur)say(plain(cur.ex));
  else if(a==="known"){view="known";render();}
  else if(a==="back"){view="cards";render();}
  else if(a==="relearn"){const s=E.c[b.dataset.id];if(s){s.known=false;s.ty=0;s.due=today();esave();render();}}
  else if(a==="more"){E.dn[today()]=Math.max(0,newToday()-10);esave();Q=buildQueue();next();}
  else if(a==="deck"){E.deck=b.dataset.v;esave();Q=buildQueue();next();}
  else if(a==="np"){E.np=+b.dataset.v;esave();Q=buildQueue();next();}
});
document.addEventListener("keydown",e=>{const b=document.getElementById("ezbox");if(!b||b.hidden||view!=="cards")return;
  if(e.key==="Escape"){close();return;}
  if(res&&e.key==="Enter"){e.preventDefault();next();return;}
  if(mode==="mc"&&picked===null&&"1234".includes(e.key)){pick(+e.key-1);return;}
  if(mode==="type"&&!res&&e.key==="Enter"){e.preventDefault();check(false);}});
window.YKE={open,banner,known:()=>{const r=[];for(const id in E.c)if(E.c[id].known){const c=BYID.get(id);if(c)r.push(c.w.toLowerCase());}return r;},
  exportData:()=>E,importData:d=>{if(!d||!d.c)return;for(const k in d.c){const a=E.c[k],x=d.c[k];const sc=z=>z?(z.known?100:0)+(z.mc||0)*10+(z.ty||0)+((z.b||0)):-1;if(sc(x)>sc(a))E.c[k]=x;}esave();}};
try{if(S.tab==="prog"&&typeof renderProg==="function")renderProg();}catch(_){}
})();
