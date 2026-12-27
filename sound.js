/* one sound for the whole app. add it in any tab, and every tab that has none of its own picks it up. it stays on this device */
(()=>{const top_=(()=>{try{return parent.document?parent:window}catch{return window}})(),SR=24000,LONG=SR*300,sleep=t=>new Promise(r=>setTimeout(r,t));
const DB=new Promise(r=>{try{const q=indexedDB.open("neume-sound",1);q.onupgradeneeded=()=>q.result.createObjectStore("box");q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const box=async(m,f)=>{const d=await DB;if(!d)throw 0;return new Promise((r,j)=>{const t=d.transaction("box",m),q=f(t.objectStore("box"));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>j(t.error)})};
const read=k=>Promise.race([box("readonly",s=>s.get(k)),sleep(3000)]).catch(()=>null),keep=(k,v)=>box("readwrite",s=>v?s.put(v,k):s.delete(k)).catch(()=>{});
const small=x=>Int16Array.from(x.length>LONG?x.subarray(0,LONG):x,v=>Math.max(-1,Math.min(1,v))*32000),big=x=>Float32Array.from(x,v=>v/32000);
const now=()=>top_.neumeSound=top_.neumeSound||read("shared");
/* the same song added twice counts as one */
function share(x,name,title){const q=small(x),s={id:name+"/"+q.length,name,title:(title||"").trim(),x:q};top_.neumeSound=Promise.resolve(s);keep("shared",s);return s.id}
/* a button that offers the newest sound to a tab that is using something else */
const offer=(after,f)=>{const b=document.createElement("button");b.className="offer";b.hidden=true;b.onclick=f;after.after(b);return b},short=n=>n.length>26?n.slice(0,25)+"…":n;
/* o.after: where the button goes. o.use: what to do with a sound. o.drop: forget the tab's own one */
function follow(o){const b=offer(o.after,async()=>{if(o.busy())return;o.drop();T.own=false;T.id=null;await T.sync()});
  const T={id:null,own:false,async boot(id){T.own=!!id;T.id=id||null;await T.sync()},mine(x,name,title){T.own=true;T.id=share(x,name,title);b.hidden=true;return T.id},
    async sync(){const s=await now();if(!s||!s.x){b.hidden=true;return}if(!T.own&&T.id!==s.id&&!o.busy()){T.id=s.id;await o.use(big(s.x),s.name,s.title)}b.hidden=!T.own||T.id===s.id;b.textContent=`Use “${short(s.name)}” here`}};return T}
window.Sound={now,share,follow,offer,short,read,keep,small,big}})();
