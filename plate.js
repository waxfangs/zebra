/* Thin free plates (Kirchhoff), solved by the Rayleigh-Ritz method. lam is the usual frequency number:
   omega * L^2 * sqrt(mass/stiffness), where L is the side of a square or the radius of a disc. */
(function(G){"use strict";
const NU=.33;
function gauss(n){const x=[],w=[];for(let i=0;i<n;i++){let z=Math.cos(Math.PI*(i+.75)/(n+.5)),d=0;for(let it=0;it<50;it++){let a=1,b=0;for(let j=0;j<n;j++){const c=b;b=a;a=((2*j+1)*z*b-j*c)/(j+1)}d=n*(z*a-b)/(z*z-1);const s=a/d;z-=s;if(Math.abs(s)<1e-15)break}x.push(z);w.push(2/((1-z*z)*d*d))}return[x,w]}
/* Legendre values with first and second slopes */
function leg(n,x){const p=[1,x],d=[0,1],s=[0,0];for(let k=1;k<n-1;k++){p[k+1]=((2*k+1)*x*p[k]-k*p[k-1])/(k+1);d[k+1]=d[k-1]+(2*k+1)*p[k];s[k+1]=s[k-1]+(2*k+1)*d[k]}return[p.slice(0,n),d.slice(0,n),s.slice(0,n)]}
function jacobi(A,n){const V=new Float64Array(n*n);for(let i=0;i<n;i++)V[i*n+i]=1;let tot=0;for(let i=0;i<n*n;i++)tot+=A[i]*A[i];
  for(let sweep=0;sweep<30;sweep++){let off=0;for(let p=0;p<n;p++)for(let q=p+1;q<n;q++)off+=A[p*n+q]**2;if(off<tot*1e-22)break;
    for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){const apq=A[p*n+q];if(Math.abs(apq)<1e-11)continue;const th=(A[q*n+q]-A[p*n+p])/(2*apq),t=Math.sign(th||1)/(Math.abs(th)+Math.sqrt(th*th+1)),c=1/Math.sqrt(t*t+1),s=t*c;
      for(let k=0;k<n;k++){const a=A[k*n+p],b=A[k*n+q];A[k*n+p]=c*a-s*b;A[k*n+q]=s*a+c*b}
      for(let k=0;k<n;k++){const a=A[p*n+k],b=A[q*n+k];A[p*n+k]=c*a-s*b;A[q*n+k]=s*a+c*b}
      for(let k=0;k<n;k++){const a=V[k*n+p],b=V[k*n+q];V[k*n+p]=c*a-s*b;V[k*n+q]=s*a+c*b}}}
  return[Array.from({length:n},(_,i)=>A[i*n+i]),V]}
/* ---- square, side mapped to -1..1 ---- */
const N=15,GR=129;
function square(){const[X,Wt]=gauss(24),m=()=>Array.from({length:N},()=>new Float64Array(N)),A=m(),B=m(),C=m(),nz=Array.from({length:N},(_,i)=>Math.sqrt((2*i+1)/2));
  X.forEach((x,q)=>{const[p,d,s]=leg(N,x);for(let i=0;i<N;i++)for(let k=0;k<N;k++){const f=Wt[q]*nz[i]*nz[k];A[i][k]+=f*s[i]*s[k];B[i][k]+=f*d[i]*d[k];C[i][k]+=f*s[i]*p[k]}});
  /* the plate is the same mirrored either way, so solve the four parities apart: quicker and cleaner */
  const table=Array.from({length:GR},(_,g)=>{const p=leg(N,g/(GR-1)*2-1)[0];return p.map((v,i)=>v*nz[i])}),modes=[];
  for(const a of[0,1])for(const b of[0,1]){const I=[];for(let i=a;i<N;i+=2)for(let j=b;j<N;j+=2)I.push([i,j]);const n=I.length,K=new Float64Array(n*n);
    I.forEach(([i,j],r)=>I.forEach(([k,l],c)=>{K[r*n+c]=(j===l?A[i][k]:0)+(i===k?A[j][l]:0)+NU*(C[i][k]*C[l][j]+C[k][i]*C[j][l])+2*(1-NU)*B[i][k]*B[j][l]}));
    const[e,V]=jacobi(K,n);for(let q=0;q<n;q++){const lam=4*Math.sqrt(Math.max(0,e[q]));if(lam<1||lam>700)continue;modes.push({lam,co:I.map(([i,j],r)=>[i,j,V[r*n+q]])})}}
  modes.sort((a,b)=>a.lam-b.lam);
  for(const m of modes){const g=new Float32Array(GR*GR),M=m.co;for(let y=0;y<GR;y++){const row=new Float64Array(N);for(const[i,j,c]of M)row[i]+=c*table[y][j];for(let x=0;x<GR;x++){let s=0;const t=table[x];for(let i=0;i<N;i++)s+=row[i]*t[i];g[y*GR+x]=s}}m.g=g;m.mid=g[(GR*GR-1)/2]}
  return{modes,at:(m,x,y)=>bil(m.g,x,y)}}
const bil=(g,x,y)=>{let u=(x+1)*(GR-1)/2,v=(y+1)*(GR-1)/2;u=u<0?0:u>GR-1.001?GR-1.001:u;v=v<0?0:v>GR-1.001?GR-1.001:v;const i=u|0,j=v|0,a=u-i,b=v-j,k=j*GR+i;return(g[k]*(1-a)+g[k+1]*a)*(1-b)+(g[k+GR]*(1-a)+g[k+GR+1]*a)*b};
/* ---- round, radius 1 ---- */
const RN=201;
function round(){const[X,Wt]=gauss(48),K_=7,modes=[];
  const fun=(m,k,r)=>{const t=2*r*r-1,[p,d,s]=leg(K_,t),P=p[k],D=d[k]*4*r,S=s[k]*16*r*r+d[k]*4,rm=r**m,r1=m?m*r**(m-1):0,r2=m>1?m*(m-1)*r**(m-2):0;return[rm*P,r1*P+rm*D,r2*P+2*r1*D+rm*S]};
  for(let m=0;m<=16;m++){const n=K_,K=new Float64Array(n*n),Mm=new Float64Array(n*n);
    X.forEach((x,q)=>{const r=(x+1)/2,w=Wt[q]/2*r,F=Array.from({length:n},(_,k)=>{const[f,d,s]=fun(m,k,r);return{f,s,h:d/r-m*m*f/(r*r),t:d/r-f/(r*r)}});
      for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=F[i],b=F[j];Mm[i*n+j]+=w*a.f*b.f;K[i*n+j]+=w*((a.s+a.h)*(b.s+b.h)-(1-NU)*(a.s*b.h+b.s*a.h)+2*(1-NU)*m*m*a.t*b.t)}});
    const sc=Array.from({length:n},(_,i)=>1/Math.sqrt(Mm[i*n+i]));for(let i=0;i<n;i++)for(let j=0;j<n;j++){K[i*n+j]*=sc[i]*sc[j];Mm[i*n+j]*=sc[i]*sc[j]}
    const L=new Float64Array(n*n);for(let i=0;i<n;i++)for(let j=0;j<=i;j++){let s=Mm[i*n+j];for(let k=0;k<j;k++)s-=L[i*n+k]*L[j*n+k];L[i*n+j]=i===j?Math.sqrt(s):s/L[j*n+j]}
    const inv=new Float64Array(n*n);for(let c=0;c<n;c++)for(let i=c;i<n;i++){let s=i===c?1:0;for(let k=c;k<i;k++)s-=L[i*n+k]*inv[k*n+c];inv[i*n+c]=s/L[i*n+i]}
    const T=new Float64Array(n*n);for(let i=0;i<n;i++)for(let j=0;j<n;j++){let s=0;for(let a=0;a<n;a++)for(let b=0;b<n;b++)s+=inv[i*n+a]*K[a*n+b]*inv[j*n+b];T[i*n+j]=s}
    const[e,V]=jacobi(T,n),ang=m?Math.PI:2*Math.PI;
    for(let q=0;q<n;q++){const lam=Math.sqrt(Math.max(0,e[q]));if(lam<1||lam>220)continue;const c=Array.from({length:n},(_,i)=>{let s=0;for(let a=0;a<n;a++)s+=inv[a*n+i]*V[a*n+q];return s*sc[i]/Math.sqrt(ang)});
      const g=new Float32Array(RN);for(let i=0;i<RN;i++){const r=i/(RN-1);let s=0;for(let k=0;k<n;k++)s+=c[k]*fun(m,k,r||1e-9)[0];g[i]=s}modes.push({lam,n:m,g,mid:m?0:g[0]})}}
  modes.sort((a,b)=>a.lam-b.lam);
  const rad=(g,r)=>{const u=Math.min(RN-1.001,r*(RN-1)),i=u|0;return g[i]+(g[i+1]-g[i])*(u-i)};
  /* seen from the touch point */
  return{modes,rad,at:(m,x,y)=>rad(m.g,Math.hypot(x,y))}}
const made={};
function get(s){return made[s]||(made[s]=s==="round"?round():square())}
/* the shape of the metal's movement for a set of tones, as a fast lookup from 0 (still) to about 1 */
function field(shape,tones,drive,mid){const P=get(shape),S=GR,out=new Float32Array(S*S),Z=.004,th=Math.atan2(drive[1],drive[0]);
  const use=P.modes.filter(m=>mid||Math.abs(m.mid)<.05),gain=use.map(m=>shape==="round"?P.rad(m.g,Math.hypot(drive[0],drive[1])):P.at(m,drive[0],drive[1]));
  for(const t of tones){const re=new Float32Array(S*S),im=new Float32Array(S*S),w=t.lam;
    use.forEach((m,q)=>{const d=m.lam*m.lam-w*w,e=2*Z*m.lam*w,k=gain[q]/(d*d+e*e),a=d*k,b=-e*k;if(Math.hypot(a,b)*w*w<.004)return;
      for(let y=0,i=0;y<S;y++){const py=y/(S-1)*2-1;for(let x=0;x<S;x++,i++){const px=x/(S-1)*2-1;let v;
        if(shape==="round"){const r=Math.min(1,Math.hypot(px,py));v=P.rad(m.g,r)*(m.n?Math.cos(m.n*(Math.atan2(py,px)-th)):1)}else v=m.g[i];re[i]+=a*v;im[i]+=b*v}}});
    const mag=new Float32Array(S*S);for(let i=0;i<mag.length;i++)mag[i]=Math.hypot(re[i],im[i]);
    const s=Array.from(mag).sort((a,b)=>a-b)[mag.length*.9|0]||1;for(let i=0;i<out.length;i++)out[i]+=(t.a*mag[i]/s)**2}
  for(let i=0;i<out.length;i++)out[i]=Math.sqrt(out[i]);
  return(x,y)=>bil(out,x,y)}
/* ---- listening: the strongest pitches in each stretch of a sound ---- */
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){const t=re[i];re[i]=re[j];re[j]=t}}for(let L=2;L<=n;L<<=1){const a=-2*Math.PI/L;for(let k=0;k<L/2;k++){const c=Math.cos(a*k),s=Math.sin(a*k);for(let p=k;p<n;p+=L){const q=p+L/2,u=re[q]*c-im[q]*s,v=re[q]*s+im[q]*c;re[q]=re[p]-u;im[q]=im[p]-v;re[p]+=u;im[p]+=v}}}}
function listen(x,sr,parts,voices){const F=8192,out=[];
  for(let p=0;p<parts;p++){const a=Math.floor(p*x.length/parts),b=Math.floor((p+1)*x.length/parts),sum=new Float64Array(F/2),count=Math.min(60,Math.max(1,Math.ceil((b-a-F)/(F/2))+1));
    for(let c=0;c<count;c++){const s=count===1?a:a+Math.floor(c*Math.max(0,b-a-F)/(count-1)),re=new Float64Array(F),im=new Float64Array(F);for(let i=0;i<F&&s+i<b;i++)re[i]=(x[s+i]||0)*(.5-.5*Math.cos(2*Math.PI*i/Math.min(F,b-s)));fft(re,im);for(let i=0;i<F/2;i++)sum[i]+=re[i]*re[i]+im[i]*im[i]}
    const peaks=[];for(let i=Math.ceil(55*F/sr);i<4000*F/sr;i++)if(sum[i]>sum[i-1]&&sum[i]>=sum[i+1]){const l=Math.log(sum[i-1]+1e-20),m=Math.log(sum[i]+1e-20),r=Math.log(sum[i+1]+1e-20),d=.5*(l-r)/(l-2*m+r||1);peaks.push({f:(i+d)*sr/F,v:Math.sqrt(sum[i])})}
    peaks.sort((u,v)=>v.v-u.v);const top=[];for(const q of peaks){if(top.length>=voices||(top.length&&q.v<top[0].v*.2))break;if(top.every(t=>Math.abs(Math.log2(t.f/q.f))>.08))top.push(q)}
    out.push(top.length?top.map(t=>({f:t.f,a:Math.sqrt(t.v/top[0].v)})):(out[p-1]?out[p-1].map(t=>({f:t.f/0.999,a:1})):[{f:220,a:1}]))}
  return out}
/* hertz for each unit of lam, on 1 mm aluminium. size is the side, or the width of a disc, in metres */
const scale=(shape,size)=>{const L=shape==="round"?size/2:size;return Math.sqrt(69e9*1e-9/(12*(1-NU*NU))/(2700*.001))/(2*Math.PI*L*L)};
G.Plate={get:s=>{const P=get(s);return{modes:P.modes,at:P.at,field:(t,d,mid)=>field(s,t,d,mid)}},ready:s=>!!made[s],scale,listen};
if(typeof module!=="undefined")module.exports=G.Plate;
})(typeof window!=="undefined"?window:globalThis);
