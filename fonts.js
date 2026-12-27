/* Letters for the zine. Every choice is shown in its own lettering, with your own words. The fonts live in type.css. */
(()=>{const GROUPS={"Typed": ["Special Elite", "Syne Mono", "Workbench"], "Old press": ["IM Fell English", "EB Garamond", "Uncial Antiqua", "UnifrakturMaguntia", "Smokum"], "By hand": ["Reenie Beanie", "Homemade Apple", "Rock Salt", "Yuji Boku", "Love Ya Like A Sister"], "Strange": ["Redacted Script", "Megrim", "Fredericka the Great", "Barrio", "Rubik Dirt", "Rubik Wet Paint", "Codystar"]},
/* retired. an old zine that uses one keeps it */
OLD=["Courier Prime", "Cutive Mono", "Cormorant Garamond", "Zeyada", "Jim Nightshade", "Major Mono Display", "Rubik Glitch", "Caesar Dressing"],KEPT={plain:'600 #px Bahnschrift,"DIN Alternate","Segoe UI",Roboto,sans-serif',book:"600 #px Georgia,serif",type:'700 #px "Courier New",monospace'};
const ZF=window.ZFONTS={},sel=$("face"),all=Object.values(GROUPS).flat(),B={};for(const f of[...all,...OLD]){ZF[f]=`400 #px "${f}",Georgia,serif`;sel.append(new Option(f,f))}
const font=(f,z)=>(ZF[f]||KEPT[f]).replace("#",z);
function add(box,f){const b=document.createElement("button");b.style.font=font(f,20);b.setAttribute("aria-label",f);b.onclick=()=>choose(f);box.append(b);B[f]=b}
const box=$("faces");for(const g in GROUPS){const h=document.createElement("h3"),d=document.createElement("div");h.textContent=g;d.className="faces";for(const f of GROUPS[g])add(d,f);box.append(h,d)}
const was=document.createElement("div"),h=document.createElement("h3");h.textContent="From before";was.append(h);const wd=document.createElement("div");wd.className="faces";for(const f of[...Object.keys(KEPT),...OLD])add(wd,f);was.append(wd);box.prepend(was);
/* a few of your own words, short enough for a button */
function mine(){const t=($("words").value.split("\n").map(s=>s.trim()).find(Boolean)||$("title").value.trim()||"behind the hiss").split(/\s+/);let s=t.shift().slice(0,18);while(t.length&&(s+" "+t[0]).length<=16)s+=" "+t.shift();return s}
let now="",ready={};
async function choose(f){if(busy||f===sel.value)return;await window.lettered(f);if(busy)return;sel.value=f;sel.onchange()}
window.lettered=async f=>{if(!ZF[f]||ready[f])return;try{ready[f]=(await document.fonts.load(font(f,40))).length>0}catch{}};
/* called whenever the zine is shown */
window.letters=()=>{const f=sel.value,s=mine(),k=f+"|"+s;if(k===now)return;const turned=!now.startsWith(f+"|");now=k;for(const q in B){B[q].textContent=s;B[q].setAttribute("aria-pressed",q===f);if(!all.includes(q))B[q].hidden=q!==f}
  was.hidden=all.includes(f);const S=$("facesay");S.textContent=s;S.style.font=font(f,24);S.style.lineHeight=1.3;if(turned&&ZF[f]&&!ready[f])window.lettered(f).then(()=>{if(ready[f]&&sel.value===f)soon()})};
})();
