/* 첫 화면 · 책: 판 3 (Claude 2026-12-04, 결정 대장 12-04 07:11 · 08:49)
   첫 화면은 책상 위 닫힌 호적 책(1판 B). 「태어나기」를 누르면 책으로 다가가며 책이 펼쳐지고, 그 두 쪽 안에서
   시대 뽑기(해 숫자가 2026부터 거꾸로, 시대 경계마다 쪽 결 · 테두리 · 색이 그 시대 부품으로) → 오른쪽 쪽 돌림판(판4)
   → 책장 넘김 → 호적(왼쪽 세 줄 · 오른쪽 이름판과 도장)이 이어진다. 이어 살기는 책갈피 쪽이 펼쳐진다.
   자리 img/title/spots.js(SPOTS) · 시대 색 img/ui/themes.js(THEMES) · 돌림판 img/wheel/wheels.js(WHEELS).
   게임 엔진이 먼저 태어날 자리(S)를 정하고, 돌림판은 그 값에 멈춘다. */
(function(){
'use strict';
const SP=globalThis.SPOTS,TH=globalThis.THEMES||{},WH=globalThis.WHEELS||{};
const ORDER=['seonsa','gojoseon','samguk','nambuk','goryeo','joseon1','joseon2','modern'];
const $=id=>document.getElementById(id);
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const IMG={},OK={};
/* 미리 받은 그림은 미리 풀어 둔다(13절: 해 거꾸로 돌 때 그림 풀기가 한 장면을 길게 만들지 않게). 캔버스에 그리는 책 쪽 · 종이는 풀어 둔 비트맵으로 둔다 */
const BM=/img\/title\/(spread|pages|page-)|\/paper\.webp$/;
function img(src){return IMG[src]||(IMG[src]=new Promise(r=>{const i=new Image();i.onload=()=>{const done=x=>{OK[src]=x;r(i)};if(BM.test(src)&&window.createImageBitmap)createImageBitmap(i).then(done,()=>done(i));else(i.decode?i.decode():Promise.resolve()).catch(()=>{}).then(()=>done(i))};i.onerror=()=>r(null);i.src=src}))}

/* ---------- 시대 부품 입히기: 색 변수와 부품 그림 주소 (삶 화면도 같은 함수를 쓴다) ---------- */
const PARTS=[['frame','frame'],['btn','btn'],['btnm','btn-main'],['tag','nameplate'],['pap','paper'],['rod','rod'],['cord','rod-cord'],['rodv','rod-v']];
function themeVars(el,era,sm){const t=TH[era]||TH.joseon2||{},u='img/ui/'+(TH[era]?era:'joseon2')+'/',s=el.style;
  for(const k in t)s.setProperty('--'+k,t[k]);const readable={seonsa:'#624020',gojoseon:'#464a36',samguk:'#813b1f',goryeo:'#42543a',joseon2:'#834416',modern:'#842b13'};if(readable[era])s.setProperty('--ord',readable[era]);for(const [k,f] of PARTS)s.setProperty('--'+k,`url(${u}${f}${sm&&k==='frame'?'-cd':''}.webp)`);
  if(sm)s.setProperty('--fsl','75');else s.removeProperty('--fsl');el.dataset.era=era}/* sm: 해 거꾸로 돌 때 잠깐 스치는 시대는 절반 크기 테두리(자르기 값도 절반) */
const cdv=s=>s.replace(/\.webp$/,'-cd.webp');/* 절반 크기 그림 이름(refs/_check/cd-variants.py가 만든다) */

/* ---------- 그림 좌표(1536 × 1024) 상자를 화면에 맞추기 ----------
   cover처럼 화면을 채우되, 꼭 보여야 할 네모(focus)는 화면 안에 둔다. 그림이 화면보다 좁으면 가운데 */
function fit(el,focus,ox,oy){const vw=innerWidth,vh=innerHeight,W=1536,H=1024;
  let s=Math.max(vw/W,vh/H);if(focus)s=Math.min(s,.94*vw/focus[2],.9*vh/focus[3]);
  let x=(vw-W*s)*ox,y=(vh-H*s)*oy;
  if(focus){const fx=focus[0]*s+x,fy=focus[1]*s+y,fw=focus[2]*s,fh=focus[3]*s;
    if(fx<8)x+=8-fx;else if(fx+fw>vw-8)x-=fx+fw-vw+8;if(fy<8)y+=8-fy;else if(fy+fh>vh-8)y-=fy+fh-vh+8}
  if(W*s<=vw)x=(vw-W*s)/2;else x=Math.min(0,Math.max(vw-W*s,x));
  if(H*s<=vh)y=(vh-H*s)/2;else y=Math.min(0,Math.max(vh-H*s,y));
  el.style.transform=`translate(${x}px,${y}px) scale(${s})`;el.style.setProperty('--s',s);el._f={s,x,y};return el._f}

/* ---------- 소리: 게임과 같은 저장 키, 판4 돌림판 소리 ---------- */
let AC=null,NB=null;
const sndOn=()=>{try{return localStorage.getItem('onelife:snd')!=='0'}catch(_){return true}};
function ac(){try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(_){AC=null}return AC}
document.addEventListener('visibilitychange',()=>{try{if(AC)Promise.resolve(document.hidden?AC.suspend():AC.resume()).catch(()=>{})}catch(_){}});
function nbuf(a){if(!NB){NB=a.createBuffer(1,a.sampleRate,a.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return NB}
function click(f,dur,vol,when=0){if(!sndOn())return;const a=ac();if(!a)return;const t=a.currentTime+when,s=a.createBufferSource(),bp=a.createBiquadFilter(),g=a.createGain();s.buffer=nbuf(a);bp.type='bandpass';bp.frequency.value=f;bp.Q.value=5;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(bp).connect(g).connect(a.destination);s.start(t,Math.random()*.5);s.stop(t+dur+.02)}
function tone(f,dur,vol,type='sine',when=0,f2){if(!sndOn())return;const a=ac();if(!a)return;const t=a.currentTime+when,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur+.02)}
function whoosh(dur,vol,f0,f1,when=0){if(!sndOn())return;const a=ac();if(!a)return;const t=a.currentTime+when,s=a.createBufferSource(),bp=a.createBiquadFilter(),g=a.createGain();s.buffer=nbuf(a);bp.type='bandpass';bp.Q.value=1.2;bp.frequency.setValueAtTime(f0,t);bp.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+dur*.4);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(bp).connect(g).connect(a.destination);s.start(t);s.stop(t+dur+.02)}
/* 녹음 효과음(고르기판 4, 12-05 대표 고름: 21자리 모두 a). 첫 화면이 뜬 뒤 snd/sfx.js(만든 대본 refs/_check/sfx-bundle.cjs)를 받아 풀어 둔다.
   smp(자리)는 소리를 냈거나 소리가 꺼져 있으면 true, 아직 못 풀었으면 false라서 그때는 뒤의 합성 소리가 난다 */
const SB={};let SL=0;
function smpLoad(){if(SL)return;SL=1;const s=document.createElement('script');s.src='snd/sfx.js';s.onload=()=>{const D=globalThis.SFXDATA;if(!D)return;let x;try{x=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,48000)}catch(_){return}
  for(const k in D){try{const b=atob(D[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const p=x.decodeAudioData(u.buffer,a=>{SB[k]=a},()=>{});if(p&&p.catch)p.catch(()=>{})}catch(_){}}delete globalThis.SFXDATA};document.head.appendChild(s)}
function smp(k,vol=1,when=0,rate=1){if(!sndOn())return true;const b=SB[k],a=b&&ac();if(!a)return false;const s=a.createBufferSource(),g=a.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=vol;s.connect(g).connect(a.destination);s.start(a.currentTime+when);return true}
addEventListener('load',()=>setTimeout(smpLoad,600));
/* 누를 때마다 소리 판을 깨운다: 아이패드는 누름 안에서만 소리를 켤 수 있고, 저장한 삶을 이어 하면 첫 소리가 시계에서 난다 */
['click','touchend','keydown'].forEach(e=>addEventListener(e,()=>{smpLoad();if(sndOn())ac()},{capture:true,passive:true}));
const sfx={tick:(p=1)=>smp('wheel',1,0,p)||click(2300*p,.022,.28),thump:()=>smp('landing')||(tone(110,.3,.55,'sine',0,55),click(320,.09,.4)),flip:()=>smp('era-flip')||(click(1500,.025,.22),whoosh(.16,.05,900,2600)),
  chime:()=>smp('fate')||[587.3,740,880].forEach((f,i)=>{tone(f,1.3,.12,'triangle',i*.14);tone(f*2,.6,.03,'sine',i*.14)}),
  page:()=>smp('page')||(whoosh(.55,.09,500,1800),click(900,.05,.15,.42)),open:()=>smp('open')||(whoosh(.7,.07,300,1200),click(600,.06,.18,.55)),
  stamp:()=>smp('stamp')||(tone(90,.25,.6,'sine',0,50),click(260,.08,.5))};
const ESND={seonsa:()=>{click(420,.07,.6);click(260,.12,.45,.05)},gojoseon:()=>{tone(1240,1.1,.1);tone(1240*2.32,.6,.045);tone(1240*3.71,.4,.03)},
  samguk:()=>{tone(92,.42,.65,'sine',0,58);click(190,.1,.4)},nambuk:()=>{tone(146.8,1.8,.2);tone(150.2,1.8,.08);tone(146.8*2.76,1.1,.06);tone(146.8*5.4,.7,.03)},
  goryeo:()=>{tone(1567,.9,.1);tone(2093,.6,.05,'sine',.02)},joseon1:()=>{tone(1046.5,1,.13,'triangle');tone(1046.5*2.93,.4,.04)},
  joseon2:()=>{tone(392,.9,.16,'triangle',0,389);tone(784,.35,.05);click(2000,.02,.12)},modern:()=>{tone(1318.5,.3,.07,'square');tone(1318.5,.3,.06,'square',.17);click(3000,.25,.05)}};
const esnd=e=>{const k=ESND[e]?e:'joseon2';smp('era-'+k)||ESND[k]()};
let lastTick=0;function tickOnce(fn,gap=32){const n=performance.now();if(n-lastTick<gap)return;lastTick=n;fn()}

/* ---------- 펼친 책 그리기: 바탕 그림 위 두 쪽에만 시대 종이 결을 곱하기로 ---------- */
const PAPER_A=.6;/* 시대 종이를 얼마나 먹일지. 1이면 근대 쪽이 많이 어두워진다(title4 검사) */
function off(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const TMP={};function tmp(w,h){const k=w+'x'+h;return TMP[k]||(TMP[k]=off(w,h))}
function tint(c,shape,era,w,h){const pap=OK['img/ui/'+era+'/paper.webp'];if(!pap||!shape)return;const o=tmp(w,h),oc=o.getContext('2d');
  oc.globalCompositeOperation='source-over';oc.clearRect(0,0,w,h);oc.fillStyle=oc.createPattern(pap,'repeat');oc.fillRect(0,0,w,h);
  oc.globalCompositeOperation='destination-in';oc.drawImage(shape,0,0);oc.globalCompositeOperation='source-over';
  c.globalAlpha=PAPER_A;c.globalCompositeOperation='multiply';c.drawImage(o,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
function paintSpread(cv,era,ribbon){const base=OK['img/title/'+(ribbon?'spread-ribbon':'spread-plain')+'.webp'],c=cv.getContext('2d');
  c.clearRect(0,0,1536,1024);if(base)c.drawImage(base,0,0);if(era)tint(c,OK['img/title/pages-alpha.png'],era,1536,1024)}
function paintLeaf(cv,src,era){const pg=OK[src],c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);if(!pg)return;const bb=BAKE[src+'|'+era];if(bb){c.drawImage(bb,0,0);return}c.drawImage(pg,0,0);tint(c,pg,era,cv.width,cv.height)}
/* 책 쪽 색 입히기(바탕 그림 위에 종이 결 채우기 · 쪽 모양으로 자르기 · 곱하기, 1536×1024에 여러 번 겹쳐 그림)를 장면을 나눠 미리 해 둔다.
   해 거꾸로 돌 때 시대마다 한 장면에 몰려 느린 기기에서 100ms 넘게 멈추던 것(13절 프레임). 첫 화면에서는 근대 펼친 쪽만, 「태어나기」 뒤에는 지나갈 시대와 태어날 시대의 넘길 쪽 둘을 만든다.
   한 번에 하나씩 차례로 만든다(만드는 캔버스 하나를 같이 쓴다) */
const BAKE={},nextFrame=()=>new Promise(r=>requestAnimationFrame(()=>r()));let bakeQ=Promise.resolve(),BT=null;
const spreadJob=e=>['img/title/spread-plain.webp','img/title/pages-alpha.png',e],leafJobs=e=>[['img/title/page-right.webp','img/title/page-right.webp',e],['img/title/page-left.webp','img/title/page-left.webp',e]];
function bake(jobs){return bakeQ=bakeQ.then(async()=>{for(const [src,shapeSrc,era] of jobs){const k=src+'|'+era,base=OK[src],shape=OK[shapeSrc],pap=OK['img/ui/'+era+'/paper.webp'];if(BAKE[k]||!base)continue;
    const w=base.width,h=base.height,cv=off(w,h),c=cv.getContext('2d');c.drawImage(base,0,0);
    if(pap&&shape){const o=BT&&BT.width===w&&BT.height===h?BT:(BT=off(w,h)),oc=o.getContext('2d');oc.globalCompositeOperation='source-over';oc.clearRect(0,0,w,h);oc.fillStyle=oc.createPattern(pap,'repeat');oc.fillRect(0,0,w,h);await nextFrame();
      oc.globalCompositeOperation='destination-in';oc.drawImage(shape,0,0);oc.globalCompositeOperation='source-over';await nextFrame();
      c.globalAlpha=PAPER_A;c.globalCompositeOperation='multiply';c.drawImage(o,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
    BAKE[k]=cv;await nextFrame()}}).catch(()=>{})}
/* 다 쓴 것은 버린다. 근대 펼친 쪽은 다음 「태어나기」에도 처음 보이니 둔다 */
function unbake(leaves){const keep='img/title/spread-plain.webp|modern';for(const k in BAKE)if(k!==keep&&(leaves||k.startsWith('img/title/spread-plain')))delete BAKE[k];if(leaves)BT=null}
function putSpread(era){const bb=BAKE['img/title/spread-plain.webp|'+era];if(!bb)return false;const c=$('bCv').getContext('2d');c.clearRect(0,0,1536,1024);c.drawImage(bb,0,0);return true}
/* cd: 해 거꾸로 돌 때 보이는 부품(테두리 · 작은 단추 · 책 쪽 색을 입힐 종이 · 돌림판 · 바늘)만 받는다. 이름판 · 큰 단추는 태어날 시대 것만 받는다 */
function pre(eras,ribbon,cd,small){/* small: 잠깐 스치는 시대(근대와 태어날 시대 사이)는 돌림판 · 바늘 · 테두리를 절반 크기로 받는다(13절 무게) */const a=['img/title/'+(ribbon?'spread-ribbon':'spread-plain')+'.webp','img/title/pages-alpha.png','img/title/page-left.webp','img/title/page-right.webp'];
  for(const e of eras){const sm=small&&small.has(e);a.push('img/ui/'+e+(sm?'/frame-cd.webp':'/frame.webp'),'img/ui/'+e+'/btn.webp','img/ui/'+e+'/paper.webp');if(!cd)a.push('img/ui/'+e+'/nameplate.webp','img/ui/'+e+'/btn-main.webp');const w=WH[e];if(w){a.push(sm?cdv(w.src):w.src,sm?cdv(w.hand.src):w.hand.src)}}
  return Promise.all(a.map(img))}

/* ---------- 돌림판 (판4 돌림판.html에서 옮김) ---------- */
const yt=y=>y<0?'기원전 '+(-y)+'년':y+'년';
const spanTxt=D=>{const f=n=>n>=1e4?n.toLocaleString('ko-KR'):n;/* 1만이 넘는 수만 쉼표(선사 「기원전 33,000」), 해에는 안 붙인다 */return D.by[0]<0?(D.by[1]<0?`기원전 ${f(-D.by[0])} ~ ${f(-D.by[1])}년`:`기원전 ${f(-D.by[0])}년 ~ ${D.by[1]}년`):`${D.by[0]} ~ ${D.by[1]}년`};
const KGX={gojoseon:[['위만',-194]]};
const kgs=D=>D.KG||KGX[D.id]||null;
function kingOf(D,y){const K=kgs(D);if(!K)return null;let k=null;for(const g of K)if(g[1]<y)k=g;return k?{n:k[0],yr:y-k[1]}:null}
const short=s=>s.replace(/^지금의 /,'').replace(/ 둘레$/,'').split(' ').pop();
const epOf=st=>st==='gu'?'gu':st==='sin'?'sin':'bz';
const SHORT={seonsa:{gu:'구석기 무리',sin:'신석기 마을',cj:'청동기 지배자',cm:'청동기 마을'},gojoseon:{gj:'지배층'}};
/* 게임 시대 묶음에서 돌림판에 쓸 값만: 신분 비율은 pickSt를 고르게 불러 잰다 */
const LITE={};
function lite(id){if(LITE[id])return LITE[id];const LT=globalThis.ERA_LITE;if(LT&&LT.eras[id])return LITE[id]=LT.eras[id];/* 지나갈 시대는 대본을 받지 않고 era/lite.js에서 */
  const e=globalThis.ERAS[id],w={};for(let i=0;i<400;i++){const st=e.pickSt(()=>(i+.5)/400);w[st]=(w[st]||0)+1}
  return LITE[id]={id,name:e.name,by:e.by,noYear:!!e.noYear,KG:e.KG&&e.KG.length?e.KG:null,STN:e.STN,STW:Object.keys(e.STN).filter(k=>w[k]).map(k=>[k,w[k]/4]),REG:e.REG}}
function segs(D,i){
  const [a,b]=D.by,N=b-a+1,ang=y=>(y-a)/N*360;
  if(i===0){
    if(D.noYear){const w={gu:0,sin:0,bz:0};D.STW.forEach(([k,v])=>w[epOf(k)]+=v);let s=0;return [['gu','구석기'],['sin','신석기'],['bz','청동기']].map(([k,l])=>{const o={lab:l,key:k,a0:s,a1:s+w[k]*3.6};s=o.a1;return o})}
    const K=kgs(D);
    if(K){const out=[];let cur=null;for(let y=a;y<=b;y++){const k=kingOf(D,y),n=k?k.n:K[0][0]+' 전';if(!cur||cur.lab!==n){cur={lab:n,y0:y,y1:y};out.push(cur)}else cur.y1=y}return out.map(s=>({lab:s.lab,a0:ang(s.y0),a1:ang(s.y1+1)}))}
    const out=[];for(let y=a;y<=b;){const c=Math.floor(y/100),end=Math.min(b,c*100+99);out.push({lab:c*100+'년대',a0:ang(y),a1:ang(end+1)});y=end+1}return out}
  if(i===1){
    if(D.id==='seonsa'){const n=D.REG.length;return D.REG.map((r,k)=>({lab:short(r[1][0]),key:k,a0:k*360/n,a1:(k+1)*360/n}))}
    const g=[];D.REG.forEach(r=>{let o=g.find(x=>x.key===r[0]);if(!o){o={key:r[0],n:0};g.push(o)}o.n++});let s=0;
    return g.map(o=>{const x={lab:o.key.replace(/ 권역$/,'').replace(/(도|부)$/,''),key:o.key,a0:s,a1:s+o.n/D.REG.length*360};s=x.a1;return x})}
  if(i===2){let s=0;const sh=SHORT[D.id]||{};return D.STW.map(([k,w])=>{const o={lab:sh[k]||D.STN[k],key:k,a0:s,a1:s+w*3.6};s=o.a1;return o})}
  return [{lab:'남자아이',key:'m',a0:0,a1:180},{lab:'여자아이',key:'f',a0:180,a1:360}]}
function rOf(D,S){const r={y:S.by,do:S.do,gun:S.gun,st:S.bst||S.st,sex:S.sex};if(D.id==='seonsa'){r.ep=epOf(r.st);r.ri=Math.max(0,D.REG.findIndex(x=>x[1].includes(S.gun)))}return r}
const cl=x=>x<0?0:x>1?1:x,eOut3=x=>1-Math.pow(1-cl(x),3),mod=(a,n)=>((a%n)+n)%n;
let RND=Math.random;const rnd=(a,b)=>a+RND()*(b-a);
function spinPlan(from,to,dir,w,T){const Dm=w*T/3,d=mod(dir*(to-from)-Dm,360);return {from,D:dir*(Dm+d),T,dir}}
function spinAt(p,t){if(t<p.T)return p.from+p.D*eOut3(t/p.T);const x=t-p.T;return p.from+p.D+(x<.6?p.dir*2.4*Math.exp(-7*x)*Math.sin(26*x):0)}
const spinVel=(p,t)=>t<p.T?Math.abs(p.D)*3*Math.pow(1-t/p.T,2)/p.T:0;
const pol=(cx,cy,r,a)=>{const t=(a-90)*Math.PI/180;return [cx+r*Math.cos(t),cy+r*Math.sin(t)]};
function sector(cx,cy,r0,r1,a0,a1){const L=(a1-a0)>180?1:0,[x0,y0]=pol(cx,cy,r1,a0),[x1,y1]=pol(cx,cy,r1,a1),[x2,y2]=pol(cx,cy,r0,a1),[x3,y3]=pol(cx,cy,r0,a0);
  return `M${x0.toFixed(1)},${y0.toFixed(1)}A${r1},${r1} 0 ${L} 1 ${x1.toFixed(1)},${y1.toFixed(1)}L${x2.toFixed(1)},${y2.toFixed(1)}A${r0},${r0} 0 ${L} 0 ${x3.toFixed(1)},${y3.toFixed(1)}Z`}
/* 돌림판 칸 색(판4 시대 테마의 칸 · 글 색) */
const WV={seonsa:{tx:'#3b2414',ln:'rgba(90,50,25,.55)',hit:'#f0b07a',hs:'#8a4a22',sg0:'rgba(255,240,215,.06)',sg1:'rgba(110,60,25,.1)'},
 gojoseon:{tx:'#1e3328',ln:'rgba(40,72,56,.6)',hit:'#e8b07a',hs:'#8a5a2a',sg0:'rgba(240,250,235,.06)',sg1:'rgba(40,80,60,.1)'},
 samguk:{tx:'#2b221c',ln:'rgba(150,56,34,.55)',hit:'#eba487',hs:'#a5402a',sg0:'rgba(255,255,250,.08)',sg1:'rgba(150,60,40,.07)'},
 nambuk:{tx:'#3a2810',ln:'rgba(122,82,22,.6)',hit:'#f2c98a',hs:'#6b3b7a',sg0:'rgba(255,248,225,.08)',sg1:'rgba(140,100,30,.08)'},
 goryeo:{tx:'#1d3a2f',ln:'rgba(40,90,70,.45)',hit:'#f1d79a',hs:'#3a6a56',sg0:'rgba(255,255,255,.08)',sg1:'rgba(60,120,95,.08)'},
 joseon1:{tx:'#1e2c4a',ln:'rgba(44,74,142,.5)',hit:'#cfdcf2',hs:'#2f4a8a',sg0:'rgba(255,255,255,.1)',sg1:'rgba(44,74,142,.06)'},
 joseon2:{tx:'#35281e',ln:'rgba(70,48,28,.55)',hit:'#f3c095',hs:'#b5612c',sg0:'rgba(255,250,235,.08)',sg1:'rgba(90,60,30,.09)'},
 modern:{tx:'#f3e8d2',ln:'rgba(255,255,255,.22)',hit:'#c9573a',hs:'#f3e8d2',sg0:'rgba(255,255,255,.03)',sg1:'rgba(255,255,255,.07)'}};
const W={D:400,locks:[2.4,3.4,4.4,5.3],end:5.9,
  base(id,sm){const D=this.D,k=D/1024,w=WH[id],g=w.disc,cx=g.cx*k,cy=g.cy*k,rs=g.rings.slice().sort((a,b)=>a[0]-b[0]),wv=WV[id]||WV.joseon2,el=$('wheel');
    for(const n in wv)el.style.setProperty('--w'+n,wv[n]);
    this.c=[cx,cy];this.rr=rs.slice(-4).reverse().map(([a,b])=>[a*k,b*k]);this.img=w.src;$('wbase').innerHTML=`<img src="${sm?cdv(w.src):w.src}" alt="">`;
    const L0=this.rr[0][1]+8,nd=$('needle'),h=w.hand,pv=h.pivot,tp=h.tip,s=L0/Math.abs(pv[1]-tp[1]);nd.style.transformOrigin=`${cx}px ${cy}px`;
    nd.innerHTML=`<img src="${sm?cdv(h.src):h.src}" alt="" style="width:${h.nw*s}px;height:${h.nh*s}px;left:${cx-pv[0]*s}px;top:${cy-pv[1]*s}px">`},
  rings(D){const Dm=this.D,[cx,cy]=this.c;this.S=[0,1,2,3].map(i=>segs(D,i));
    $('rings').innerHTML=this.rr.map(([r0,r1],i)=>{const S=this.S[i],fs=Math.min(19,(r1-r0)*.52),rm=(r0+r1)/2;
      const mask=`radial-gradient(circle at ${cx}px ${cy}px,transparent ${r0}px,#000 ${r0+.5}px,#000 ${r1-.5}px,transparent ${r1}px)`;
      return `<div class="ring" id="ring${i}" style="background-image:url('${this.img}');background-size:100% 100%;-webkit-mask-image:${mask};mask-image:${mask};transform-origin:${cx}px ${cy}px"><svg viewBox="0 0 ${Dm} ${Dm}" width="${Dm}" height="${Dm}">
        ${S.map((s,j)=>`<path class="sg${j%2}" d="${sector(cx,cy,r0,r1,s.a0,s.a1)}"/>`).join('')}
        ${S.map((s,j)=>`<path class="hit" data-j="${j}" d="${sector(cx,cy,r0+1,r1-1,s.a0,s.a1)}"/>`).join('')}
        <g class="ln">${S.map(s=>{const p=pol(cx,cy,r0,s.a0),q=pol(cx,cy,r1,s.a0);return `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}"/>`}).join('')}</g>
        <g class="lb">${S.map(s=>(s.a1-s.a0)*Math.PI/180*rm>=s.lab.length*fs*.92+10?`<text transform="rotate(${((s.a0+s.a1)/2).toFixed(2)} ${cx} ${cy})" x="${cx}" y="${(cy-rm).toFixed(1)}" font-size="${fs.toFixed(1)}">${esc(s.lab)}</text>`:'').join('')}</g></svg></div>`}).join('');
    this.el=[0,1,2,3].map(i=>$('ring'+i));this.ang=[0,0,0,0];this.el.forEach(e=>e.style.transform='rotate(0deg)')},
  raise(i){const s=this.S[i][this.sel[i]];if(!s)return;const [r0,r1]=this.rr[i],rm=(r0+r1)/2,fs=Math.min(19,(r1-r0)*.52),[cx,cy]=this.c,Dm=this.D;
    if((s.a1-s.a0)*Math.PI/180*rm<s.lab.length*fs*.92+10)return;const d=document.createElement('div');d.className='ring';d.style.cssText=`transform-origin:${cx}px ${cy}px;transform:${this.el[i].style.transform}`;
    d.innerHTML=`<svg viewBox="0 0 ${Dm} ${Dm}" width="${Dm}" height="${Dm}"><g class="lb"><text transform="rotate(${((s.a0+s.a1)/2).toFixed(2)} ${cx} ${cy})" x="${cx}" y="${(cy-rm).toFixed(1)}" font-size="${fs.toFixed(1)}">${esc(s.lab)}</text></g></svg>`;$('tops').appendChild(d)},
  yAng(D,y){return (y-D.by[0]+.5)/(D.by[1]-D.by[0]+1)*360},
  target(D,i,r){const S=this.S[i];if(i===0&&!D.noYear)return this.yAng(D,r.y);
    const j=i===0?S.findIndex(s=>s.key===r.ep):i===1?S.findIndex(s=>s.key===(D.id==='seonsa'?r.ri:r.do)):i===2?S.findIndex(s=>s.key===r.st):(r.sex==='m'?0:1);this.sel[i]=Math.max(0,j);
    const s=S[Math.max(0,j)],[r0,r1]=this.rr[i],rm=(r0+r1)/2,fs=Math.min(19,(r1-r0)*.52),c=(s.a0+s.a1)/2,dg=180/Math.PI;
    const lo=(s.lab.length*fs/2+14)/rm*dg+1.5,hi=Math.min((s.a1-s.a0)/2-(14/rm*dg+3),lo+12);
    if(hi>=lo)return c+(RND()<.5?-1:1)*rnd(lo,hi);return s.a0+(s.a1-s.a0)*rnd(.4,.6)},
  setup(D,r){this.sel=[];$('tops').innerHTML='';if(!D.noYear){const a=this.yAng(D,r.y);this.sel[0]=Math.max(0,this.S[0].findIndex(s=>a<s.a1))}
    const T=this.locks,V=[430,380,330,290];this.P=[0,1,2,3].map(i=>spinPlan(this.ang[i],-this.target(D,i,r),i%2?-1:1,V[i],T[i]));this.tn=null},
  update(t,silent){for(let i=0;i<4;i++){const a=spinAt(this.P[i],t);this.ang[i]=a;this.el[i].style.transform=`rotate(${a}deg)`;this.el[i].classList.toggle('fast',spinVel(this.P[i],t)>330)}
    const i=this.P.findIndex(p=>t<p.T);if(i>=0&&!silent){const n=Math.floor(this.ang[i]/12);if(n!==this.tn){if(this.tn!==null)tickOnce(()=>sfx.tick(1-i*.12));this.tn=n}}},
  onLock(i,quiet,era){const h=this.el[i].querySelector(`.hit[data-j="${this.sel[i]}"]`);if(h)h.classList.add('on');this.raise(i);if(quiet)return;click(650,.05,.3);esnd(era);const n=$('needle');n.classList.remove('bump');void n.offsetWidth;n.classList.add('bump')}};

/* ---------- 화면 뼈대 ---------- */
let mode='',raf=0,onResize=null;
function on(id,v){$(id).classList.toggle('on',v)}
function refit(){if(mode==='title')fitTitle();else if(mode==='book')fitBook()}
addEventListener('resize',refit);
function fitTitle(){const st=$('tStg'),b=SP.book,f=fit(st,[b[0]-20,b[1]-10,b[2]+40,b[3]+20],.85,.45),vw=innerWidth,vh=innerHeight;
  const right=(b[0]+b[2])*f.s+f.x,side=$('tSide'),room=vw-right;
  /* 태어나기 판은 그림에 비워 둔 자리(SP.btnMain, 책 오른쪽 아래)에 둔다. 첫 화면 B안 「「태어나기」 금빛 판은 책 오른쪽 아래」(12-05 대표 지적 1 「위치 이상함」: 넓은 화면에서 인주 함 위에 떠 있었다). 그 자리가 화면 안에 다 들어오지 않으면 전처럼 */
  const m=SP.btnMain,mx=m[0]*f.s+f.x,my=m[1]*f.s+f.y,mw=m[2]*f.s,mh=m[3]*f.s,lh0=Math.max(0,$('tLine').offsetHeight-20);
  if(mw>=220&&mx>=right-4&&mx+mw<=vw-8&&my>=8&&my+mh<=vh-lh0){const w=Math.round(Math.min(360,mw-16));side.classList.remove('low');side.style.right='';side.style.transform='none';side.style.width=w+'px';side.style.left=Math.round(mx+(mw-w)/2)+'px';side.style.top=Math.round(Math.max(8,Math.min(my+Math.max(0,(mh-side.offsetHeight)/2),vh-lh0-side.offsetHeight-8)))+'px'}
  else if(room>=230){side.style.left=Math.round(right+Math.max(18,(room-Math.min(360,room-36))/2))+'px';side.style.width=Math.round(Math.min(360,room-36))+'px';side.style.right='';side.classList.remove('low');
    /* 아래 한 줄 글 위 남은 높이의 가운데에 (이어 살기가 있으면 단추 묶음이 길어진다) */
    const lh=Math.max(0,$('tLine').offsetHeight-20);side.style.transform='none';side.style.top=Math.round(Math.max(8,(vh-lh-side.offsetHeight)/2))+'px'}
  else{side.style.left='';side.style.right='16px';side.style.width='min(320px,46vw)';side.style.top='';side.style.transform='';side.classList.add('low')}
  /* 도감 · 소리 단추 묶음이 태어나기 단추 묶음과 겹치면 왼쪽 위로 */
  const sn=$('tTop');sn.classList.remove('l');const a=sn.getBoundingClientRect(),q=side.getBoundingClientRect();
  if(a.left<q.right&&a.right>q.left&&a.top<q.bottom&&a.bottom>q.top)sn.classList.add('l');
  /* 책 이름표가 화면 아래 글 띠에 걸리면 숨긴다(낮은 폰 가로) */
  const tg=$('tTag');tg.style.visibility='';if(!tg.hidden){const r=tg.getBoundingClientRect();if(r.bottom>vh-Math.max(0,$('tLine').offsetHeight-20))tg.style.visibility='hidden'}}
/* 펼친 책 맞추기: 큰 화면은 책 전체를 가운데에 두고 단추는 아래. 폰 가로처럼 낮고 넓은 화면은 두 쪽을 왼쪽에 크게 두고 단추를 오른쪽 세로 줄로 */
const BOOKF=[196,130,1144,755],PAGEF=[226,170,1085,655];
function fitBook(){const vw=innerWidth,vh=innerHeight,bk=$('book'),st=$('bStg'),a=$('bAct'),side=vh<560&&vw/vh>=1.5;bk.classList.toggle('side',side);
  if(!side){fit(st,BOOKF,.5,.5);a.style.left=a.style.right='';fitPages();return}
  const f=PAGEF,s=Math.min(.96*vh/f[3],(vw-36-200)/f[2]),x=12-f[0]*s,y=(vh-f[3]*s)/2-f[1]*s;
  st.style.transform=`translate(${x}px,${y}px) scale(${s})`;st.style.setProperty('--s',s);st._f={s,x,y};
  a.style.left=Math.round(12+f[2]*s+12)+'px';a.style.right='12px';fitPages()}
/* 쪽 글이 쪽보다 길면 .opt 표시가 붙은 줄을 뒤에서부터 접는다 (「이 집은」 칸 · 오래된 기록) */
function pageOver(p){const r=p.getBoundingClientRect(),s=+$("bStg").style.getPropertyValue("--s")||1,cs=getComputedStyle(p),bottom=r.bottom-parseFloat(cs.paddingBottom)*s,left=r.left+parseFloat(cs.paddingLeft)*s,right=r.right-parseFloat(cs.paddingRight)*s,walk=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let t;while(t=walk.nextNode()){if(!t.textContent.trim()||!t.parentElement.getClientRects().length)continue;const rg=document.createRange();rg.selectNodeContents(t);if([...rg.getClientRects()].some(r=>r.bottom>bottom+1||r.left<left-1||r.right>right+1))return true}return false}
function fitPages(){const intro=$('bL').querySelector('.intro');if(intro){const extra=intro.querySelector('.introExtra'),descs=[...$('bR').querySelectorAll('.introDesc')];extra.hidden=false;descs.forEach(e=>e.hidden=false);
  const title=intro.querySelector('h2'),floor=($('book').classList.contains('side')?14:20)/(+$('bStg').style.getPropertyValue('--s')||1);title.style.fontSize='';let fs=parseFloat(getComputedStyle(title).fontSize);while(fs>floor&&[...title.children].some(e=>e.scrollWidth>e.clientWidth+1))title.style.fontSize=(fs=Math.max(floor,fs-1))+'px';
  const over=()=>['bL','bR'].some(id=>pageOver($(id)));
  if($('book').classList.contains('side')&&over()){extra.hidden=true;if(over())descs.forEach(e=>e.hidden=true)}return}
  for(const id of ['bL','bR']){const p=$(id),o=[...p.querySelectorAll('.opt')].sort((a,b)=>(+a.dataset.fold||9)-(+b.dataset.fold||9));o.forEach(e=>e.hidden=false);const parent=p.querySelector('.parentValue'),side=$('book').classList.contains('side');if(parent){parent.classList.remove('stacked');if(!side&&parent.getBoundingClientRect().right>parent.closest('dd').getBoundingClientRect().right+1)parent.classList.add('stacked')}
  for(const e of o){if(!pageOver(p))break;if(!side&&e.dataset.fold&&e.dataset.fold!=='1')continue;e.hidden=true}}fitVals()}
/* 뽑기 왼쪽 쪽(시대 이름 · 네 줄)이 넘치면 줄 사이부터 줄이고(tight), 그래도 넘치면 시대 이름 글자를 줄인다(tight2).
   줄이 하나씩 채워질 때 쪽이 움직이지 않게 다 채운 글로 미리 잰다 */
function fitVals(){const L=$('bL'),dds=[...L.querySelectorAll('.vals dd')];L.classList.remove('tight','tight2','tight3');if(!dds.length||!L._rows)return;
  const keep=dds.map(d=>d.textContent);dds.forEach((d,k)=>{d.parentNode.classList.remove('stk');if(L._rows[k])d.textContent=L._rows[k][1]});
  dds.filter(d=>d.offsetHeight>parseFloat(getComputedStyle(d).lineHeight)*2.5||d.getBoundingClientRect().right>d.parentNode.getBoundingClientRect().right+1).forEach(d=>d.parentNode.classList.add('stk'));/* 다 잰 뒤에 바꾼다(레이아웃 한 번). 줄을 안 바꾸는 값(선사 「약 7,000년 전 무렵」)이 칸 오른쪽을 넘어도 쌓는다(m5r4) */
  for(const c of ['tight','tight2','tight3'])if(L.scrollHeight>L.clientHeight+2)L.classList.add(c);dds.forEach((d,k)=>d.textContent=keep[k])}
function sideButtons(c){$('bCont').hidden=$('contNote').hidden=!c;$('bBorn').textContent=c?'새로 태어나기':'태어나기';$('bBorn').classList.toggle('sub',!!c);
  if(c)$('contNote').textContent=c.note;$('tTag').textContent=c?c.name:'';$('tTag').hidden=!c}

/* 그림 좌표 네모에 글 상자 얹기 (책 표지 제목 · 이름표 · 책갈피 이름표) */
function put(id,b){const s=$(id).style;s.left=b[0]+'px';s.top=b[1]+'px';s.width=b[2]+'px';s.height=b[3]+'px'}
/* 이름이 길면 세로 글자를 줄인다: 도장 칸 110px · 이름판 칸 약 300px. min이 있으면 화면 배율 하한도 같은 비로 줄인다 */
const nameFs=(t,big,step)=>t.length<=3?big:Math.max(14,Math.floor(big*3/t.length*step));
const plateFs=(t,step)=>{if(t.length<=3)return '';const r=Math.min(1,3/t.length*step);return ` style="font-size:max(${Math.round(52*r)}px,calc(${(22*r).toFixed(1)}px / var(--s)))"`};

/* 첫 화면. c: 이어 살 생이 있으면 {name, note} */
let warm=false;
function title(c){cancelAnimationFrame(raf);mode='title';const st=$('tStg');st.style.transition='none';st.classList.remove('zoom');
  $('tDesk').src='img/title/'+(c?'desk-cont':'desk')+'.webp';$('tBack').style.backgroundImage=`url(img/title/${c?'desk-cont':'desk'}.webp)`;
  put('tTitle',SP.slip);put('tTag',SP.tag);
  sideButtons(c);document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id==='start'));$('start').classList.remove('out');fitTitle();
  if(!warm){warm=true;setTimeout(()=>pre(['modern'],false,true).then(()=>bake([spreadJob('modern')])),500);setTimeout(ac,1500)}/* 소리 장치는 첫 화면에서 미리 만든다(처음 만들 때 느린 기기에서 한 장면이 200ms 넘게 멈춘다). 소리는 「태어나기」를 누를 때 깨운다 *//* 첫 화면에서는 해 거꾸로 돌 때 맨 처음 보일 근대 부품만 미리 받고 근대 펼친 쪽 색을 입혀 둔다. 다른 시대 부품은 「태어나기」를 누른 뒤 지나갈 시대 것만 받는다(13절 무게: 반 30명이 한꺼번에 받는다) */}

/* 첫 화면에서 책으로: 책 가운데로 다가가며 펼친 책이 떠오른다 */
async function zoomToBook(era,ribbon,cd){const st=$('tStg'),b=SP.book,f=st._f||fit(st,null,.5,.5),vw=innerWidth,vh=innerHeight;ac();
  const P=pre([era],ribbon,cd);mode='book';const bk=$('book');themeVars(bk,era);$('bL').innerHTML=$('bR').innerHTML='';fitBook();
  await P;if(ribbon||!putSpread(era))paintSpread($('bCv'),era,ribbon);
  if(RM()){bk.classList.add('on');$('start').classList.remove('on');return}
  /* 닫힌 책 가운데가 펼친 책이 놓일 자리(가운데 실 자리)로 가도록 다가간다 */
  const g=$('bStg')._f,tx=SP.gutterX*g.s+g.x,ty=(181+633/2)*g.s+g.y;
  const s2=f.s*1.55,cx=b[0]+b[2]/2,cy=b[1]+b[3]/2;st.style.transition='transform .9s cubic-bezier(.55,0,.25,1)';
  st.style.transform=`translate(${tx-cx*s2}px,${ty-cy*s2}px) scale(${s2})`;$('start').classList.add('out');sfx.open();
  bk.classList.add('rise');bk.classList.add('on');await sleep(950);bk.classList.remove('rise');$('start').classList.remove('on','out');st.style.transition='none'}

/* 쪽 비우기 · 테두리 */
function frames(show){$('bFrL').hidden=$('bFrR').hidden=!show}
function act(go,skip){const g=$('bGo'),k=$('bSkip');g.hidden=!go;k.hidden=!skip;if(go){g.textContent=go.t;g.onclick=go.f;g.classList.toggle('main',go.main!==false)}if(skip){k.textContent=skip.t;k.onclick=skip.f}}
function fitText(el,max,min){let s=max;el.style.fontSize=s+'px';while(s>min&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)){s-=2;el.style.fontSize=s+'px'}}

/* ---------- 뽑기: 시대 먼저(해가 2026부터 거꾸로) → 돌림판 ----------
   o: {S, era, rows:[[이름,값],...] 네 줄, seed} → 돌림판이 다 서면 끝난다(Promise) */
function draw(o){return new Promise(async(done,fail)=>{
  const era=o.era,i0=ORDER.indexOf(era),steps=ORDER.slice(Math.max(0,i0)).reverse(),n=steps.length;
  let sd=(o.seed>>>0)||1;RND=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const small=new Set(steps.filter(s=>s!==era&&s!=='modern')),PS=pre(steps,false,true,small);/* 지나갈 시대(근대부터 태어날 시대까지) 부품만 받는다. 책에 다가가는 동안 받기 시작한다 */
  await zoomToBook('modern',false,true);pre([era],false);/* 태어날 시대의 이름판 · 큰 단추는 돌림판이 도는 동안 받는다 */
  const bk=$('book'),L=$('bL'),R=$('bR');frames(true);$('bTag').hidden=true;
  const left=`<div class="cd"><b id="cdY">2026년</b><span id="cdE">태어날 때를 정하는 중</span></div>`,right=`<div id="wheel"><div id="wbase"></div><div id="rings" class="off"></div><div id="needle"></div><div id="tops"></div></div>`;
  if(o.intro){
    L.innerHTML=`<div class="intro"><h3>게임 방법</h3><h2><span>옛사람으로 태어나</span><span>한 생을 살아 봅니다</span></h2><p>선사 시대부터 근대까지, 어느 시대 어느 집에 태어날지는 뽑기로 정해집니다.</p><p class="introExtra">양반집 아들로 태어날 수도, 노비의 딸로 태어날 수도 있습니다.</p></div>`;
    R.innerHTML=`<ol class="introSteps"><li><span class="introNum">1</span><div><h4>세월은 저절로 흐릅니다</h4><p class="introDesc">고를 일이 생기면 멈춥니다. 사정과 알아 두기를 읽고 하나를 고르세요.</p></div></li><li><span class="introNum">2</span><div><h4>고른 것에 따라 삶이 달라집니다</h4><p class="introDesc">살림이 늘기도 하고 빚을 지기도 합니다. 오래 살 수도, 일찍 죽을 수도 있습니다.</p></div></li><li><span class="introNum">3</span><div><h4>다 살면 병풍에 남습니다</h4><p class="introDesc">무엇을 먹고 무슨 일을 하며 살았는지 정리되고, 도감에 이 사람이 실립니다.</p></div></li></ol>`;
    fitPages();document.fonts.ready.then(()=>{if(L.querySelector('.intro'))fitPages()});
    const shown=performance.now();if(o.introShown)o.introShown();
    await new Promise(next=>act({t:'뽑기 시작',f:()=>{act(null,null);o.intro(Math.round(performance.now()-shown));next()}},null));
    await turnTo('modern',left,right);
  }else{L.innerHTML=left;R.innerHTML=right}
  await PS;if(!RM())await bake([...steps.map(spreadJob),...leafJobs(era)]);/* 받는 동안 · 색을 입히는 동안에는 「태어날 때를 정하는 중」이 보인다 */
  try{Object.assign(o,await o.ready)}catch(e){fail(e);return}/* o.ready: 태어날 시대 대본을 받고 엔진이 정한 S · rows */
  const D=lite(era),r=rOf(D,o.S);
  /* 보이지 않는 돌림판 칸은 해 거꾸로가 시작되기 전에 만든다. 칸을 만든 뒤 한 장면을 넘겨,
     land의 쪽 글 높이 재기가 돌림판 전체의 레이아웃까지 한꺼번에 계산하지 않게 한다. */
  W.base(era,false);W.rings(D);W.setup(D,r);W.base('modern',false);if(!RM())await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));
  /* 해가 거꾸로 가는 동안 보일 글은 그대로 두고, 그 뒤의 값 줄 높이를 미리 잰다. */
  L.insertAdjacentHTML('beforeend',`<div class="era" style="visibility:hidden"><b>${esc(D.name)}</b><span>${D.noYear?'태어나는 때':'태어나는 해'} ${esc(spanTxt(D))}</span></div><dl class="vals" style="visibility:hidden">${o.rows.map((x,k)=>`<div id="v${k}" class="q"><dt>${esc(x[0])}</dt><dd>?</dd></div>`).join('')}</dl>`);
  L._rows=o.rows;fitVals();
  const dur=steps.map((_,k)=>n<2?.7:.17+.33*Math.pow(k/(n-1),1.7)),FT=dur.reduce((a,b)=>a+b,0)+.5;
  let cur=-1,landed=false,locked=[false,false,false,false],t0=0,fin=false;
  function setEra(id){const sm=small.has(id);themeVars(bk,id,sm);if(!putSpread(id))paintSpread($('bCv'),id,false);W.base(id,sm);const w=$('wheel');const f=w.classList.contains('flip');w.classList.toggle('flip',!f);w.classList.toggle('flip2',f)}
  function land(silent){landed=true;setEra(era);unbake(false);$('rings').classList.remove('off');
    L.querySelector('.cd')?.remove();const eh=L.querySelector('.era');eh.style.removeProperty('visibility');eh.classList.add('stamp');L.querySelector('.vals').style.removeProperty('visibility');
    if(!silent){esnd(era);sfx.thump()}}
  function lockRow(k,quiet){locked[k]=true;const d=$('v'+k);if(d){d.classList.remove('q');d.classList.add('lock');d.querySelector('dd').textContent=o.rows[k][1]}W.onLock(k,quiet,era)}
  function at(t,silent){if(t<FT){let s=0,k=0;for(;k<n-1;k++){if(t<s+dur[k])break;s+=dur[k]}
      const f=Math.min(1,(t-s)/dur[k]),id=steps[k],E=lite(id);if(k!==cur){cur=k;setEra(id);$('cdE').textContent=E.name;if(!silent)sfx.flip()}
      const top=k===0?2026:E.by[1],y=Math.round(top+(E.by[0]-top)*eOut3(f)),yel=$('cdY');if(yel){yel.textContent=yt(y);yel.classList.toggle('long',yel.textContent.length>7)}return}
    if(!landed)land(silent);const tw=t-FT;W.update(Math.min(tw,W.end),silent);W.locks.forEach((lt,k)=>{if(!locked[k]&&tw>=lt)lockRow(k,silent)})}
  function finish(){if(fin)return;fin=true;cancelAnimationFrame(raf);if(!landed)land(true);W.update(W.end,true);for(let k=0;k<4;k++)if(!locked[k])lockRow(k,true);
    sfx.chime();act(null,null);setTimeout(done,RM()?300:1500)}
  act(null,{t:'건너뛰기',f:finish});
  if(RM()){finish();return}
  const frame=now=>{if(!t0)t0=now;const t=(now-t0)/1000;at(t,false);if(t>=FT+W.end){finish();return}raf=requestAnimationFrame(frame)};raf=requestAnimationFrame(frame)})}

/* ---------- 책장 넘기기 → 호적 ----------
   o: {era, name, left: 왼쪽 쪽 HTML, person: 옷차림 그림 주소, cap, label: 단추 글, onMore, onStart} */
async function turnTo(era,leftHtml,rightHtml){const L=$('bL'),R=$('bR'),lf=$('leaf');
  paintLeaf($('lfF'),'img/title/page-right.webp',era);paintLeaf($('lfB'),'img/title/page-left.webp',era);unbake(true);
  R.classList.add('fade');await sleep(RM()?0:220);R.innerHTML=rightHtml;R.classList.remove('fade');
  if(RM()){L.innerHTML=leftHtml;return}
  lf.hidden=false;lf.classList.remove('turn');void lf.offsetWidth;sfx.page();lf.classList.add('turn');
  await sleep(450);L.classList.add('fade');await sleep(480);L.innerHTML=leftHtml;lf.hidden=true;lf.classList.remove('turn');L.classList.remove('fade')}
function paper(o){return new Promise(async done=>{
  const plate=`<div class="plate" data-line-break-ok="세로쓰기 이름판"><b${plateFs(o.name,1)}>${esc(o.name)}</b></div>`;
  const right=`<div class="who">${o.person?`<figure><img src="${o.person}" alt=""><figcaption>${esc(o.cap||'')}</figcaption></figure>`:''}<div class="plateGroup">${plate}<div class="seal" id="seal"><i></i></div></div></div>`;
  await turnTo(o.era,o.left,right);fitPages();
  act({t:o.label||'삶을 시작하기',f:async()=>{act(null,null);const s=$('seal'),t=o.sealText||o.name;s.innerHTML=`<i class="on"${t.length>3?` style="font-size:${nameFs(t,34,1)}px"`:''}>${esc(t)}</i>`;sfx.stamp();await sleep(RM()?100:900);done()}},
    o.onMore?{t:'자세히 보기',f:o.onMore}:null)})}

/* ---------- 이어 살기: 책갈피 쪽 ----------
   o: {era, name, left: 왼쪽 쪽 HTML, onBack} → 「이어 살기」를 누르면 끝난다 */
function cont(o){return new Promise(async done=>{await zoomToBook(o.era,true);frames(false);
  $('bL').innerHTML=o.left;$('bR').innerHTML=`<div class="plateGroup"><div class="plate rib" data-line-break-ok="세로쓰기 이름판"><b${plateFs(o.name,.9)}>${esc(o.name)}</b></div><div class="seal"><i></i></div></div>`;
  const tg=$('bTag');put('bTag',SP.ribbonTag);tg.hidden=false;tg.textContent=o.name;fitPages();
  act({t:'이어 살기',f:()=>{act(null,null);tg.hidden=true;done()}},{t:'돌아가기',f:()=>{tg.hidden=true;o.onBack()}})})}

globalThis.BOOK={themeVars,title,draw,paper,cont,fit,fitText,sfx,ORDER,esnd,smp,tone,whoosh};
})();
