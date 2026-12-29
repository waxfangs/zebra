/* Zebra 4-inch label printer (203 dpi), printed through the computer's own printer driver */
(()=>{const WIDE=812,TALL=1218,bar=document.getElementById("bar"),say=t=>document.getElementById("say").textContent=t;
/* this tab's art, upright, black and white, at printer size */
function art(){if(typeof refresh==="function")refresh();
  const drawn=typeof picture==="function"&&typeof now_==="function";
  if(!drawn&&!img)return null;
  let c;if(drawn){c=picture(now_(),WIDE/384)}
  else{c=document.createElement("canvas");c.width=384;c.height=img.h;const x=c.getContext("2d"),o=x.createImageData(384,img.h),p=new Uint32Array(o.data.buffer);
    for(let i=0;i<p.length;i++)p[i]=img.b[(i/384|0)*48+((i%384)>>3)]&(128>>(i%384&7))?0xff000000:0xffffffff;x.putImageData(o,0,0)}
  /* drawings are already printer size; dot pictures are doubled exactly and centred */
  const w=drawn?WIDE:768,h=drawn?c.height:c.height*2,out=document.createElement("canvas");out.width=WIDE;out.height=h;
  const x=out.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,WIDE,h);x.imageSmoothingEnabled=false;x.drawImage(c,(WIDE-w)/2,0,w,h);
  const d=x.getImageData(0,0,WIDE,h),q=d.data;for(let i=0;i<q.length;i+=4){const v=.3*q[i]+.59*q[i+1]+.11*q[i+2]<140?0:255;q[i]=q[i+1]=q[i+2]=v}x.putImageData(d,0,0);return out}
/* labels: cut into 4 x 6 pages. roll: one long page */
function pages(a,roll){if(roll)return[a];const n=Math.max(1,Math.ceil(a.height/TALL));
  return Array.from({length:n},(_,i)=>{const c=document.createElement("canvas");c.width=WIDE;c.height=TALL;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,WIDE,TALL);
    x.drawImage(a,0,n===1?Math.floor((TALL-a.height)/2):-i*TALL);return c})}
function send(roll){let a;try{a=art()}catch{say("That picture couldn't be made ready.");return}
  if(!a){say("Make something first, then send it to the Zebra.");return}
  const list=pages(a,roll),hi=(list[0].height/203).toFixed(2),f=document.createElement("iframe");
  f.style.cssText="position:fixed;width:0;height:0;border:0";document.body.append(f);const doc=f.contentDocument;
  doc.open();doc.write(`<style>@page{size:4in ${hi}in;margin:0}html,body{margin:0}img{display:block;width:4in;height:${hi}in;image-rendering:pixelated;break-after:page}img:last-child{break-after:auto}</style>`);doc.close();
  Promise.all(list.map(c=>{const i=doc.createElement("img");i.src=c.toDataURL("image/png");doc.body.append(i);return i.decode()})).then(()=>{
    f.contentWindow.onafterprint=()=>f.remove();f.contentWindow.focus();f.contentWindow.print();
    say(roll?`Roll: ${hi} inches long. Pick the Zebra and set that paper length.`:`${list.length} label${list.length>1?"s":""}. Pick the Zebra, 4 × 6, scale 100%.`)}).catch(()=>{f.remove();say("That picture couldn't be made ready.")})}
for(const[t,roll]of[["Zebra labels",false],["Zebra roll",true]]){const b=document.createElement("button");b.textContent=t;b.onclick=()=>send(roll);bar.insertBefore(b,document.getElementById("towall"))}
window.zebraPages=roll=>pages(art(),roll);
})();
