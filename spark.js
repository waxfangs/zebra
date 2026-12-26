/* Need a spark? Each sentence draws all its pieces from one little world, so it hangs together. */
(()=>{const WORLDS=[
 {a:["the tide","a lighthouse","salt","the harbor","a drowned bell","the moon"],v:["hums","returns","forgets","unfolds","breathes","waits"],o:["your name","an old song","the long night","a slow letter","the shape of home"],p:["under the water","past the breakwater","where the fog begins","at low tide"]},
 {a:["a moth","the orchard","moss","a fox","the oldest root","rain"],v:["remembers","gathers","listens for","dreams of","carries","follows"],o:["a lost language","the small light","tomorrow's green","every footstep","a seed of thunder"],p:["inside the hollow tree","below the leaves","after the storm","where no path goes"]},
 {a:["a tape loop","the radio","static","an old machine","a single wire","the needle"],v:["whispers","repeats","dissolves","collects","mistakes","sings"],o:["a voice from before","the same three notes","someone's goodbye","a beautiful error","the sound of dust"],p:["between stations","in the empty room","at the edge of the reel","behind the hiss"]},
 {a:["a comet","the observatory","a tiny planet","gravity","the dark","a paper star"],v:["circles","invents","keeps","traces","unwinds","answers"],o:["a map of silence","the first question","a ring of light","what we almost said","an impossible number"],p:["beyond the last orbit","inside a drop of ink","before the clocks","under another sun"]},
 {a:["the letter","a blank page","ink","a folded map","the alphabet","my handwriting"],v:["melts into","refuses","becomes","hides","translates","waits for"],o:["a river of marks","the word for stillness","a secret door","something unreadable","a quieter meaning"],p:["between the lines","in the margins","on the other side of paper","where reading ends"]}];
const SHAPES=["{a} {v} {o} {p}.","{p}, {a} {v} {o}.","{a} {v} {o}.","what if {a} {v} {o}?","{p}, only {a} {v} {o}.","{a} {v} {o}, and {b} {w} {q}.","listen: {a} {v} {o}."];
const any=l=>l[Math.random()*l.length|0];
function sentence(){for(;;){const W=any(WORLDS),a=any(W.a),p={a,b:any(W.a.filter(x=>x!==a)),v:any(W.v),w:any(W.v),o:any(W.o),q:any(W.o),p:any(W.p)},s=any(SHAPES).replace(/\{(\w)\}/g,(_,k)=>p[k]),out=s[0].toUpperCase()+s.slice(1);if(out.length<=110&&p.o!==p.q&&p.v!==p.w)return out}}
const t=document.getElementById("text"),box=document.createElement("div");box.className="spark";
box.style.cssText="margin:12px 0 0;padding:12px 14px;border:1.5px dashed currentColor;border-radius:10px";
box.innerHTML='<strong>Need a spark?</strong><p id="sparkline" aria-live="polite" style="margin:6px 0 10px;font-style:italic"></p><div class="row" style="margin:0"><button id="sparknew">Another</button><button id="sparkuse">Use these words</button></div>';
t.after(box);
const line=document.getElementById("sparkline"),roll=()=>line.textContent=sentence();
document.getElementById("sparknew").onclick=roll;
document.getElementById("sparkuse").onclick=()=>{t.value=line.textContent;t.dispatchEvent(new Event("input"))};
roll()})();
