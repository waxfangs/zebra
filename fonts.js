/* More letters for the zine. They come from Google Fonts, so the first use of each needs the internet. */
(()=>{const GROUPS={"Typewriter":["Special Elite","Courier Prime","Cutive Mono","Syne Mono"],"Old books":["EB Garamond","IM Fell English","Cormorant Garamond","Uncial Antiqua","UnifrakturMaguntia"],"Handwritten":["Reenie Beanie","Homemade Apple","Zeyada","Jim Nightshade"],"Weird":["Megrim","Codystar","Major Mono Display","Rubik Glitch","Rubik Wet Paint","Caesar Dressing"]};
const ZF=window.ZFONTS={},sel=document.getElementById("face"),link=document.createElement("link");link.rel="stylesheet";
link.href="https://fonts.googleapis.com/css2?"+Object.values(GROUPS).flat().map(f=>"family="+f.replace(/ /g,"+")).join("&")+"&display=swap";
for(const[g,list]of Object.entries(GROUPS)){const o=document.createElement("optgroup");o.label=g;for(const f of list){ZF[f]=`400 #px "${f}",Georgia,serif`;o.append(new Option(f,f))}sel.append(o)}
const sample=document.createElement("p");sample.style.cssText="font-size:26px;line-height:1.3;margin:4px 0 14px;overflow-wrap:anywhere";sample.textContent="a moth behind the hiss";sel.closest(".row").after(sample);
const ready=new Promise(r=>{link.onload=()=>r(true);link.onerror=()=>r(false)});document.head.append(link);
let seen="";
async function look(){const f=sel.value;if(f===seen)return;seen=f;sample.style.font=(ZF[f]||(f==="book"?'600 #px Georgia,serif':f==="type"?'700 #px "Courier New",monospace':'600 #px sans-serif')).replace("#",26);
  if(!ZF[f])return;
  const ok=await ready;let got=[];try{got=await document.fonts.load(`40px "${f}"`)}catch{}
  if(!ok||!got.length){seen="";say("That lettering needs the internet the first time. Using a plain one for now.",true);return}
  if(sel.value===f&&!busy)sel.onchange()}
sel.addEventListener("change",look);setInterval(look,700)})();
