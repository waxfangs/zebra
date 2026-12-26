/* Print block: a drawing or picture becomes a raised, mirrored block to ink and press */
(()=>{const $=i=>document.getElementById(i),MAXH=240,SKIN={fine:{cell:.15,grow:0},regular:{cell:.2,grow:1}};
let own=null,busy=false;
const say=t=>$("bsay").textContent=t;
/* 1 = raised. rows run top to bottom, the way it will look on paper */
async function art(){const k=SKIN[$("bnoz").value],mm=+$("bwide").value;let src;
  if(own)src=own;else{if(!window.parent.borrow)throw Error("Open this from Neume Press, or choose a saved picture.");const d=await parent.borrow("drawings");src=await d.blockArt(Math.round(mm/k.cell))}
  const wide=Math.min(mm,MAXH*src.width/src.height),w=Math.round(wide/k.cell),h=Math.max(1,Math.round(w*src.height/src.width)),c=document.createElement("canvas");c.width=w;c.height=h;
  const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,w,h);x.drawImage(src,0,0,w,h);const p=x.getImageData(0,0,w,h).data;
  let m=new Uint8Array(w*h);for(let i=0;i<w*h;i++)m[i]=.3*p[i*4]+.59*p[i*4+1]+.11*p[i*4+2]<(own?128:170)?1:0;
  for(let g=0;g<k.grow;g++){const n=m.slice();for(let y=0;y<h;y++)for(let q=0;q<w;q++){const i=y*w+q;if(!m[i]&&((q&&m[i-1])||(q<w-1&&m[i+1])||(y&&m[i-w])||(y<h-1&&m[i+w])))n[i]=1}m=n}
  /* squares that only touch at a corner confuse the slicer, so join them */
  for(let again=true;again;){again=false;for(let y=0;y<h-1;y++)for(let q=0;q<w-1;q++){const i=y*w+q,a=m[i],b=m[i+1],c_=m[i+w],d=m[i+w+1];if(a&&d&&!b&&!c_){m[i+1]=1;again=true}else if(b&&c_&&!a&&!d){m[i]=1;again=true}}}
  return{m,w,h,cell:k.cell}}
/* a flat slab, with the mirrored design standing on it */
function stl({m,w,h,cell}){const T=[],tri=(a,b,c)=>T.push(a,b,c),quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};
  const box=(x0,y0,z0,x1,y1,z1)=>{const P=(i,j,k)=>[i?x1:x0,j?y1:y0,k?z1:z0];quad(P(0,0,0),P(0,1,0),P(1,1,0),P(1,0,0));quad(P(0,0,1),P(1,0,1),P(1,1,1),P(0,1,1));quad(P(0,0,0),P(1,0,0),P(1,0,1),P(0,0,1));quad(P(1,1,0),P(0,1,0),P(0,1,1),P(1,1,1));quad(P(0,1,0),P(0,0,0),P(0,0,1),P(0,1,1));quad(P(1,0,0),P(1,1,0),P(1,1,1),P(1,0,1))};
  const M=2.5,BASE=3,TOP=5,Z=BASE-.2;box(0,0,0,w*cell+M*2,h*cell+M*2,BASE);
  const on=(q,y)=>q>=0&&y>=0&&q<w&&y<h&&m[y*w+(w-1-q)];/* mirrored here */
  for(let y=0;y<h;y++)for(let q=0;q<w;q++){if(!on(q,y))continue;const x0=M+q*cell,x1=M+(q+1)*cell,y0=M+(h-1-y)*cell,y1=M+(h-y)*cell;
    quad([x0,y0,TOP],[x1,y0,TOP],[x1,y1,TOP],[x0,y1,TOP]);quad([x0,y0,Z],[x0,y1,Z],[x1,y1,Z],[x1,y0,Z]);
    if(!on(q-1,y))quad([x0,y1,Z],[x0,y0,Z],[x0,y0,TOP],[x0,y1,TOP]);if(!on(q+1,y))quad([x1,y0,Z],[x1,y1,Z],[x1,y1,TOP],[x1,y0,TOP]);
    if(!on(q,y+1))quad([x0,y0,Z],[x1,y0,Z],[x1,y0,TOP],[x0,y0,TOP]);if(!on(q,y-1))quad([x1,y1,Z],[x0,y1,Z],[x0,y1,TOP],[x1,y1,TOP])}
  const n=T.length/3,buf=new ArrayBuffer(84+n*50),v=new DataView(buf);v.setUint32(80,n,true);let o=84;
  for(let i=0;i<T.length;i+=3){o+=12;for(let j=0;j<3;j++)for(let a=0;a<3;a++){v.setFloat32(o,T[i+j][a],true);o+=4}o+=2}
  return{buf,n,size:[w*cell+M*2,h*cell+M*2,TOP]}}
async function preview(){if(busy)return;busy=true;$("bmake").disabled=true;say("Getting it ready…");
  try{const a=await art(),c=$("bview");c.width=a.w;c.height=a.h;const x=c.getContext("2d"),o=x.createImageData(a.w,a.h);for(let i=0;i<a.m.length;i++){o.data.set(a.m[i]?[20,24,26,255]:[252,253,252,255],i*4)}x.putImageData(o,0,0);
    const s=[(a.w*a.cell+5)|0,(a.h*a.cell+5)|0];say(`This is how it will press. Block is about ${s[0]} × ${s[1]} mm.`);return a}
  catch(e){say(e.message||"That didn't work. Try another picture.")}finally{busy=false;$("bmake").disabled=false}}
$("bshow").onclick=()=>{own=null;preview()};
$("bfile").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;try{own=await createImageBitmap(f);preview()}catch{say("I couldn't open that picture.")}};
$("bwide").onchange=$("bnoz").onchange=()=>{if($("bview").width>1)preview()};
$("bmake").onclick=async()=>{const a=await preview();if(!a)return;const s=stl(a),u=URL.createObjectURL(new Blob([s.buf],{type:"model/stl"})),l=document.createElement("a");l.href=u;l.download=`print-block-${$("bwide").value}mm.stl`;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);say("Saved. Open it in Bambu Studio.")};
window.blockMake=async()=>stl(await art());
})();
