/* YÖKDİL · 📇 Ezber kartları (aralıklı tekrar, Leitner kutuları) — notlarımdaki kelime ve bağlaçlar */
"use strict";
(function(){
const D=window.YK_NOTVOCAB;if(!D)return;
const KEY="yk-ez-v1",GAP=[0,1,2,4,8,16,30];/* kutu → bir sonraki tekrar için gün */
const CARDS=[...D.words.map(x=>({id:"w:"+x.w,k:"w",...x})),...D.conn.map(x=>({id:"c:"+x.w,k:"c",...x}))];
const BYID=new Map(CARDS.map(c=>[c.id,c]));
let E={c:{},np:20,dn:{},deck:"all"};
try{const d=JSON.parse(localStorage.getItem(KEY)||"null");if(d&&d.c)E=Object.assign(E,d);}catch(e){}
const esave=()=>{try{localStorage.setItem(KEY,JSON.stringify(E));}catch(e){}};
const today=()=>todayStr();
const addDays=(d,n)=>{const t=new Date(d+"T12:00:00");t.setDate(t.getDate()+n);return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0");};
const inDeck=c=>E.deck==="all"||(E.deck==="w"&&c.k==="w")||(E.deck==="c"&&c.k==="c");
const newToday=()=>E.dn[today()]||0;
function counts(){const t=today();let due=0,nw=0,learned=0,seen=0;
  for(const c of CARDS){const s=E.c[c.id];if(!s){if(inDeck(c))nw++;continue;}seen++;if(s.b>=4)learned++;if(inDeck(c)&&s.due<=t)due++;}
  return {due,nw,learned,seen,newLeft:Math.max(0,Math.min(nw,E.np-newToday())),total:CARDS.length};}
function buildQueue(){const t=today();const dueC=CARDS.filter(c=>inDeck(c)&&E.c[c.id]&&E.c[c.id].due<=t).sort((a,b)=>E.c[a.id].due.localeCompare(E.c[b.id].due)||E.c[a.id].b-E.c[b.id].b);
  const left=Math.max(0,E.np-newToday());const nw=CARDS.filter(c=>inDeck(c)&&!E.c[c.id]).slice(0,left);
  const q=[];let i=0,j=0;while(i<dueC.length||j<nw.length){if(i<dueC.length)q.push(dueC[i++].id);if(i<dueC.length)q.push(dueC[i++].id);if(j<nw.length)q.push(nw[j++].id);}
  return q;}
let Q=[],cur=null,flipped=false,rev=false,sess={ok:0,bad:0};

const css=`
#ezbox{position:fixed;inset:0;z-index:45;background:var(--paper);overflow:auto;padding:14px 14px calc(env(safe-area-inset-bottom,0px) + 20px)}
#ezbox .ezw{max-width:640px;margin:0 auto}
#ezbox .ezh{display:flex;align-items:center;gap:8px;margin-bottom:10px}
#ezbox .ezh b{font:700 1.15rem var(--f-ui)}
#ezbox .ezx{margin-left:auto;border:1px solid var(--line);background:var(--sheet);color:var(--ink);border-radius:10px;padding:6px 12px;font:600 .9rem var(--f-ui);cursor:pointer}
#ezbox .ezst{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}
#ezbox .ezst span{background:var(--sheet);border:1px solid var(--line);border-radius:999px;padding:4px 10px;font-size:.82rem}
#ezbox .ezcard{background:var(--sheet);border:1px solid var(--line);border-radius:18px;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:26px 22px;min-height:300px;display:flex;flex-direction:column;justify-content:center;text-align:center;cursor:pointer}
#ezbox .ezk{font-size:.78rem;color:var(--muted);text-transform:uppercase;letter-spacing:.05em}
#ezbox .ezf{font:700 2rem var(--f-read);margin:10px 0 4px;word-break:break-word}
#ezbox .ezf.tr{font:700 1.6rem var(--f-ui)}
#ezbox .ezsub{color:var(--muted);font-size:.95rem}
#ezbox .ezback{margin-top:16px;padding-top:14px;border-top:1px dashed var(--line);text-align:left}
#ezbox .ezback .m{font:700 1.3rem var(--f-ui);text-align:center;margin-bottom:8px}
#ezbox .ezback .m.en{font-family:var(--f-read)}
#ezbox .ezback .s{font-size:.95rem;margin:6px 0}
#ezbox .ezback .x{background:var(--paper);border-left:3px solid var(--scrub);border-radius:6px;padding:8px 10px;margin-top:8px}
#ezbox .ezback .x i{font-family:var(--f-read);font-size:1.05rem}
#ezbox .ezback .x b{color:var(--scrub)}
#ezbox .ezbtns{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
#ezbox .ezbtns button{padding:14px 6px;border-radius:12px;border:1px solid var(--line);font:700 1rem var(--f-ui);cursor:pointer;background:var(--sheet);color:var(--ink)}
#ezbox .ezbtns .bad{border-color:#dc2626;color:#dc2626}#ezbox .ezbtns .ok{border-color:#16a34a;color:#16a34a}
#ezbox .ezflip{width:100%;margin-top:12px;padding:14px;border-radius:12px;font:700 1.05rem var(--f-ui)}
#ezbox .ezpb{height:8px;background:var(--line);border-radius:4px;overflow:hidden;margin:4px 0 12px}#ezbox .ezpb i{display:block;height:100%;background:var(--scrub)}
#ezbox .ezopt{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}
#ezbox .ezdone{text-align:center;padding:30px 10px}
.ezban{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:var(--sheet);border:1px solid var(--line);border-radius:14px;padding:10px 14px;margin:0 0 12px}
.ezban .t{flex:1;min-width:180px}.ezban .t b{display:block}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

const say=(t)=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/…/g," ").replace(/\(.*?\)/g,""));u.lang="en-US";u.rate=.85;speechSynthesis.speak(u);}catch(_){}};
const bold=ex=>esc(ex).replace(/\[(.+?)\]/g,"<b>$1</b>");
const plain=ex=>ex.replace(/\[(.+?)\]/g,"$1");

function box(){let b=document.getElementById("ezbox");if(!b){b=document.createElement("div");b.id="ezbox";b.hidden=true;document.body.appendChild(b);}return b;}
function header(){const c=counts();const pct=Math.round(c.learned/c.total*100);
  return `<div class="ezh"><b>📇 Ezber kartları</b><button class="ezx" data-ez="close">Kapat ✕</button></div>
  <div class="ezst"><span>🔁 Tekrar: <b>${c.due}</b></span><span>🆕 Bugün yeni: <b>${c.newLeft}</b></span><span>✅ Öğrenilen: <b>${c.learned}</b> / ${c.total}</span><span>Bu oturum: ${sess.ok} ✓ · ${sess.bad} ✗</span></div>
  <div class="ezpb"><i style="width:${pct}%"></i></div>`;}
function render(){const b=box();if(b.hidden)return;
  if(!cur){const c=counts();
    b.innerHTML=`<div class="ezw">${header()}<div class="ezcard ezdone" style="cursor:default"><div style="font-size:2.4rem">🎉</div><h3 style="margin:8px 0">Bugünlük kartlar bitti!</h3>
      <p class="ezsub">Bildiğin kartlar birkaç gün sonra, bilemediklerin yarın tekrar gelecek. Böylece kelimeler kalıcı hafızaya geçer.</p>
      <div class="ezopt" style="justify-content:center;margin-top:12px">${c.nw?`<button class="btn primary" data-ez="more">＋ 10 yeni kart daha</button>`:""}<button class="btn" data-ez="close">Kapat</button></div></div>
      ${settings()}</div>`;return;}
  const s=E.c[cur.id];const isNew=!s;const kind=cur.k==="w"?`Kelime · ${esc(cur.pos)} · ${cur.day}. gün`:`Bağlaç`;
  const front=rev?`<div class="ezk">${kind} · Türkçeden İngilizceye</div><div class="ezf tr">${esc(cur.tr)}</div><div class="ezsub">${cur.k==="c"?esc(cur.cat):"İngilizcesi ne?"}</div>`
                 :`<div class="ezk">${kind}${isNew?" · 🆕 yeni":` · kutu ${s.b}`}</div><div class="ezf" lang="en">${esc(cur.w)}</div><div class="ezsub">${cur.k==="c"&&cur.gr?esc(cur.gr):""}</div>`;
  const back=flipped?`<div class="ezback">
      <div class="m${rev?" en":""}" ${rev?'lang="en"':""}>${esc(rev?cur.w:cur.tr)}</div>
      ${cur.k==="w"&&cur.syn&&cur.syn.length?`<div class="s">🟰 <b>Eş anlamlıları:</b> <span lang="en">${esc(cur.syn.join(", "))}</span></div>`:""}
      ${cur.k==="c"?`<div class="s">🏷️ <b>Grup:</b> ${esc(cur.cat)}${cur.gr?` · <b>Yapı:</b> ${esc(cur.gr)}`:""}</div>`:""}
      <div class="x"><i lang="en">${bold(cur.ex)}</i><br><span class="ezsub">${esc(cur.extr)}</span></div></div>`:"";
  b.innerHTML=`<div class="ezw">${header()}
    <div class="ezcard" data-ez="flip">${front}${back}</div>
    <div class="ezopt" style="justify-content:center"><button class="btn small" data-ez="say">🔊 Dinle</button>${flipped?`<button class="btn small" data-ez="sayex">🔊 Örnek cümleyi dinle</button>`:""}</div>
    ${flipped?`<div class="ezbtns"><button class="bad" data-ez="a0">❌ Bilmedim</button><button data-ez="a1">🤔 Zorlandım</button><button class="ok" data-ez="a2">✅ Bildim</button></div>`
             :`<button class="btn primary ezflip" data-ez="flip">Cevabı göster</button>`}
    <p class="hint" style="text-align:center">Önce kendin hatırlamaya çalış (sesli söyle ya da kâğıda yaz), sonra kartı çevir. Kalan: ${Q.length+1} kart</p>
    ${settings()}</div>`;}
function settings(){return `<details style="margin-top:14px"><summary class="hint" style="cursor:pointer">⚙️ Ayarlar</summary>
  <div class="ezopt"><span class="hint" style="margin:0">Kartlar:</span>${[["all","Hepsi"],["w","Kelimeler"],["c","Bağlaçlar"]].map(([k,t])=>`<button class="btn small${E.deck===k?" primary":""}" data-ez="deck" data-v="${k}">${t}</button>`).join("")}</div>
  <div class="ezopt"><span class="hint" style="margin:0">Günde yeni kart:</span>${[10,20,30,40].map(n=>`<button class="btn small${E.np===n?" primary":""}" data-ez="np" data-v="${n}">${n}</button>`).join("")}</div></details>`;}
function next(){cur=Q.length?BYID.get(Q.shift()):null;flipped=false;const s=cur&&E.c[cur.id];rev=!!(s&&s.b>=3&&Math.random()<.5);render();
  if(cur&&!rev&&!flipped)setTimeout(()=>{},0);}
function answer(g){if(!cur)return;const t=today();let s=E.c[cur.id];
  if(!s){s=E.c[cur.id]={b:1,due:t,n:0,l:0};E.dn[t]=(E.dn[t]||0)+1;}
  s.n++;
  if(g===0){s.b=1;s.l++;s.due=t;sess.bad++;Q.splice(Math.min(3,Q.length),0,cur.id);}
  else if(g===1){s.b=Math.max(1,s.b);s.due=addDays(t,1);sess.ok++;}
  else{s.b=Math.min(6,s.b+1);s.due=addDays(t,GAP[s.b-1]||1);sess.ok++;}
  for(const d in E.dn)if(d<addDays(t,-30))delete E.dn[d];
  esave();next();}
function open(deck){if(deck)E.deck=deck;const b=box();b.hidden=false;document.body.style.overflow="hidden";sess={ok:0,bad:0};Q=buildQueue();next();}
function close(){const b=box();b.hidden=true;b.innerHTML="";document.body.style.overflow="";cur=null;try{speechSynthesis.cancel();}catch(_){}
  if(S.tab==="prog"&&typeof renderProg==="function"&&!progRun)renderProg();}
function banner(){const c=counts();const n=c.due+c.newLeft;
  return `<div class="ezban"><div class="t"><b>📇 Ezber kartları · notlarındaki kelime ve bağlaçlar</b><span class="hint" style="margin:0">${n?`Bugün ${n} kart seni bekliyor (${c.due} tekrar + ${c.newLeft} yeni)`:"Bugünlük kartlar bitti ✓"} · öğrenilen ${c.learned}/${c.total}</span></div><button class="btn${n?" primary":""}" data-ez-open>${n?"Başla →":"Aç"}</button></div>`;}

document.addEventListener("click",e=>{const o=e.target.closest&&e.target.closest("[data-ez-open]");if(o){open(o.dataset.ezOpen||null);return;}
  const b=e.target.closest&&e.target.closest("#ezbox [data-ez]");if(!b)return;const a=b.dataset.ez;
  if(a==="close")close();
  else if(a==="flip"){if(!flipped&&cur){flipped=true;render();}}
  else if(a==="say"&&cur)say(cur.w);
  else if(a==="sayex"&&cur)say(plain(cur.ex));
  else if(a[0]==="a"&&flipped)answer(+a[1]);
  else if(a==="more"){E.dn[today()]=Math.max(0,newToday()-10);esave();Q=buildQueue();next();}
  else if(a==="deck"){E.deck=b.dataset.v;esave();Q=buildQueue();next();}
  else if(a==="np"){E.np=+b.dataset.v;esave();Q=buildQueue();next();}
});
document.addEventListener("keydown",e=>{const b=document.getElementById("ezbox");if(!b||b.hidden)return;
  if(e.key==="Escape")close();else if(e.key===" "&&!flipped){e.preventDefault();flipped=true;render();}else if(flipped&&"123".includes(e.key))answer(+e.key-1);});
window.YKE={open,banner,known:()=>{const r=[];for(const id in E.c)if(E.c[id].b>=4){const c=BYID.get(id);if(c)r.push(c.w.toLowerCase());}return r;},
  exportData:()=>E,importData:d=>{if(!d||!d.c)return;for(const k in d.c){const a=E.c[k],x=d.c[k];if(!a||x.b>a.b||(x.b===a.b&&x.due>a.due))E.c[k]=x;}esave();}};
try{if(S.tab==="prog"&&typeof renderProg==="function")renderProg();}catch(_){}
})();
