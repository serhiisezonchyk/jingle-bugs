/* Jingle Bugs · state, progress, run modifiers, audio & music */
/* =========================================================
   STATE / PROGRESS
   ========================================================= */
let S=null,towers=[],enemies=[],projs=[],fx=[],texts=[],occ={},tasks=[],timers=[];
let sel=null,shopSel=null,taskSeq=101,muted=false,inGame=false,lvIdx=0;
const P0=()=>({cur:1,unl:1,stars:{},tut:false,seen:{},med:{},ach:{},perks:[],tot:{kills:0,heal:0,abil:[],br:[],syn:[],fix:0},best:0,daily:{},retro:null});
let P=P0();
try{const p=JSON.parse(localStorage.getItem('ytree-progress')||'null');if(p&&p.unl)P={...P0(),...p,cur:p.cur||1,tut:p.tut??(p.unl>1||Object.keys(p.stars||{}).length>0),seen:p.seen||{},tot:{...P0().tot,...(p.tot||{})}};else{const b=JSON.parse(localStorage.getItem('ytree-best')||'{}');if(b.l1)P={...P0(),cur:2,unl:2,stars:{1:b.l1>=90?3:b.l1>=50?2:1},tut:true}}}catch(e){}
/* a chapter added after the player finished the previous last one must be open */
LEVELS.forEach(l=>{if(P.stars[l.n]&&l.n<LEVELS.length)P.unl=Math.max(P.unl,l.n+1)});
function saveP(){try{localStorage.setItem('ytree-progress',JSON.stringify(P))}catch(e){}}
const hasPerk=id=>P.perks.includes(id);
const medals=()=>Object.values(P.med).reduce((a,m)=>a+m.length,0);
const starSum=()=>LEVELS.reduce((a,l)=>a+(P.stars[l.n]||0),0);
const xpTotal=()=>starSum()+medals()+Object.keys(P.ach).length;
const xpFree=()=>xpTotal()-PERKS.filter(p=>hasPerk(p.id)).reduce((a,p)=>a+p.cost,0);
/* perks are off in the release of the day, so that scores are comparable */
const perkOn=id=>!L.daily&&hasPerk(id);
/* generated levels (overtime, release of the day) share scaling and rewards */
const isGen=()=>L.endless||L.daily;
const lvLabel=l=>l.endless?_t('Овертайм'):l.daily?_t('Реліз дня'):l.n?_t('Глава ')+l.n:_t('Навчання');
/* run modifiers: perks + challenge + retro bonuses */
function buildMods(chal,retro){
 const m={dmg:{},rng:{},upg:1,hire:1,sell:.6,cd:1,wave:1,bounty:0,espd:1,reward:1,qslow:1,coffee:1,cash:0,up:0};
 const mul=(o,ks,v)=>ks.forEach(k=>o[k]=(o[k]||1)*v);
 if(perkOn('coffee'))m.coffee*=1.15;if(perkOn('sell'))m.sell=.8;if(perkOn('wave'))m.wave*=1.25;if(perkOn('uptime'))m.up+=10;
 if(perkOn('cd'))m.cd*=.8;if(perkOn('hire'))m.hire*=.9;if(perkOn('eye'))mul(m.rng,['qa','sec'],1.15);
 if(chal==='fri')m.espd*=1.35;if(chal==='cut'){m.coffee*=.5;m.reward*=.75}if(chal==='sla')m.up-=70;
 for(const r of retro||[]){
  if(r==='cash')m.cash+=120;if(r==='devdmg')mul(m.dmg,['dev','intern'],1.25);if(r==='range')mul(m.rng,Object.keys(TT),1.1);
  if(r==='upg')m.upg*=.8;if(r==='slow')m.espd*=.9;if(r==='bounty')m.bounty+=1;if(r==='up')m.up+=15;if(r==='cd')m.cd*=.7;
  if(r==='aoe')mul(m.dmg,['des','ops'],1.25);if(r==='qa'){mul(m.dmg,['qa','sec'],1.3);m.qslow*=1.2}
 }
 return m;
}
const costOf=k=>Math.max(1,Math.round(TT[k].cost*(S?S.m.hire:1)));
const statsOf=(type,lv,br)=>lv<2?TT[type].lv[lv]:TT[type].br[br||0];
const lvName=(type,lv,br)=>lv<2?(TT[type].ln||LVN)[lv]:TT[type].br[br||0].n;
const avail=()=>L.towers.filter(k=>!(S&&S.chal==='nodev'&&(k==='dev'||k==='intern'))&&!(S&&S.chal==='ai'&&!['ai','qa','lead'].includes(k)));
function freshState(chal,retro){const m=buildMods(chal,retro);return{coffee:Math.round(L.coffee*m.coffee)+m.cash,uptime:100+m.up,wave:0,state:'build',speed:S?S.speed:1,paused:false,queue:[],wt:0,freeze:0,team:0,leak:false,shake:0,
 stats:{kills:0,spent:0,tasks:0,leaks:0,upg:0,early:0,sells:0,fixed:0,saved:0},noteT:8,usedNotes:new Set(),hpMul:1,alt:0,chal,retro:[...(retro||[])],m,ab:{},hack:0,ot:0,regress:0,freeUpg:perkOn('upg'),bossMul:1,inc:null,lag:0,marks:[]}}

/* ---------- audio ---------- */
let AC=null;
const getAC=()=>{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC};
function beep(freqs,dur=.12,type='sine',vol=.07){if(muted)return;try{getAC();const t0=AC.currentTime;freqs.forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t0+i*dur);g.gain.linearRampToValueAtTime(vol,t0+i*dur+.01);g.gain.exponentialRampToValueAtTime(.0001,t0+i*dur+dur*1.6);o.connect(g).connect(AC.destination);o.start(t0+i*dur);o.stop(t0+i*dur+dur*2)})}catch(e){}}
const ding=()=>beep([880,1320],.09,'sine',.06);
/* ---------- music: «We Wish You a Merry Christmas» (traditional English carol), chiptune ---------- */
const MUS={on:true,gain:null,next:0,i:0,timer:null,noise:null,level:.4,cur:'menu',want:'menu',swapAt:0};
try{MUS.on=localStorage.getItem('ytree-music')!=='0'}catch(e){}
const hz=n=>440*Math.pow(2,(n-69)/12);
const E8=60/168/2;
// melody in eighths, 3/4: one bar = 6 eighths; bar 0 is the pickup
const MX=seqMap([[0,4],[74,2],
 [79,2],[79,1],[81,1],[79,1],[78,1],[76,2],[76,2],[76,2],[81,2],[81,1],[83,1],[81,1],[79,1],[78,2],[74,2],[74,2],
 [83,2],[83,1],[84,1],[83,1],[81,1],[79,2],[76,2],[74,1],[74,1],[76,2],[81,2],[78,2],[79,4],[74,2],
 [79,2],[79,2],[79,2],[78,4],[78,2],[79,2],[78,2],[76,2],[74,4],[81,2],
 [83,2],[81,1],[81,1],[79,1],[79,1],[86,2],[74,2],[74,1],[74,1],[76,2],[81,2],[78,2],[79,6]]);
const SONG=MX.len;
// bass root per bar ([first half, second half] where the chord changes mid-bar)
const MXB=[38,43,48,45,38,47,40,[48,50],43,43,38,40,38,43,43,[48,50],43];
function tone(type,n,t,d,v){const a=AC,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=hz(n);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(MUS.gain);o.start(t);o.stop(t+d+.05)}
function bell(t,v){if(!v)return;const a=AC;if(!MUS.noise){const b=a.createBuffer(1,a.sampleRate*.15,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;MUS.noise=b}
 const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=MUS.noise;f.type='highpass';f.frequency.value=7500;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+.07);s.connect(f).connect(g).connect(MUS.gain);s.start(t);s.stop(t+.1)}
function musStep(i,t){
 const bar=Math.floor(i/6),pos=i%6,b=MXB[bar%MXB.length],root=Array.isArray(b)?b[pos<3?0:1]:b,n=MX.m[i];
 if(n){tone('square',n[0],t,E8*n[1]*.9,.05);tone('sine',n[0]+12,t,E8*n[1]*.6,.012)}
 if(pos===0||(Array.isArray(b)&&pos===3))tone('triangle',root,t,E8*2.6,.16);
 if(pos===2||pos===4)[root+12,root+16,root+19].forEach(x=>tone('square',x,t,E8*.8,.012));
 bell(t,pos===0?.05:pos%2?0:.022);
 if(bar>=9&&pos===0)tone('sine',root+24,t,E8*5,.02);
}
function kick(t,v){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+.18);o.connect(g).connect(MUS.gain);o.start(t);o.stop(t+.2)}
function snare(t,v){if(!MUS.noise)bell(t,0.0001);const s_=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s_.buffer=MUS.noise;f.type='bandpass';f.frequency.value=1800;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+.12);s_.connect(f).connect(g).connect(MUS.gain);s_.start(t);s_.stop(t+.15)}
// melody helper: [[midi|0, eighths],...] -> index map
function seqMap(seq){const m={};let i=0;for(const [n,d] of seq){if(n)m[i]=[n,d];i+=d}return{m,len:i}}
// «Jingle Bells» (J. Pierpont, 1857) — public domain
const JB=seqMap([[76,2],[76,2],[76,4],[76,2],[76,2],[76,4],[76,2],[79,2],[72,3],[74,1],[76,8],[77,2],[77,2],[77,3],[77,1],[77,2],[76,2],[76,2],[76,1],[76,1],[76,2],[74,2],[74,2],[76,2],[74,4],[79,4],
 [76,2],[76,2],[76,4],[76,2],[76,2],[76,4],[76,2],[79,2],[72,3],[74,1],[76,8],[77,2],[77,2],[77,3],[77,1],[77,2],[76,2],[76,2],[76,1],[76,1],[79,2],[79,2],[77,2],[74,2],[72,8]]);
const JBCH=[48,48,48,48,53,48,50,43,48,48,48,48,53,48,43,48];
function gameStep(i,t){
 const e=MUS.song.e8,bar=Math.floor(i/8),pos=i%8,root=JBCH[bar%16];
 const n=JB.m[i];if(n)tone('square',n[0],t,e*n[1]*.9,.045);
 if(pos===0||pos===4)tone('triangle',root,t,e*1.8,.15);
 if(pos===2||pos===6)tone('triangle',root+7,t,e*1.6,.09);
 if(pos===2||pos===6)[root+24,root+28,root+31].forEach(x=>tone('square',x,t,e*.8,.012));
 bell(t,pos%2?.018:.03);if(pos===2||pos===6)snare(t,.05);if(pos===0||pos===4)kick(t,.12);
}
// «In the Hall of the Mountain King» (E. Grieg, 1875) — public domain
const HK=seqMap([[59,1],[61,1],[62,1],[64,1],[66,1],[62,1],[66,2],[65,1],[61,1],[65,2],[64,1],[60,1],[64,2],
 [59,1],[61,1],[62,1],[64,1],[66,1],[62,1],[66,1],[71,1],[69,1],[66,1],[62,1],[66,1],[69,4]]);
function bossStep(i,t){
 const e=MUS.song.e8,pass=Math.floor(i/HK.len)%2,j=i%HK.len,n=HK.m[j];
 if(n){tone('sawtooth',n[0]+12+(pass?12:0),t,e*n[1]*.85,.035);tone('square',n[0]+(pass?12:0),t,e*n[1]*.85,.03)}
 tone('triangle',(j%16<8?47:42),t,e*.7,.14);
 if(i%4===0)kick(t,.16);if(i%4===2)snare(t,.06);bell(t,.02);
 if(pass&&i%8===0)tone('sawtooth',35,t,e*7.5,.05);
}
const SONGS={menu:{e8:E8,len:SONG,f:(i,t)=>musStep(i,t)},game:{e8:60/152/2,len:JB.len,f:gameStep},boss:{e8:60/200/2,len:HK.len*2,f:bossStep}};
/* every song plays through its own gain node: on a swap the old one is unplugged, so its long notes cannot ring over the new song */
function musSched(){if(!AC)return;
 if(MUS.want!==MUS.cur&&!MUS.swapAt){MUS.swapAt=AC.currentTime+.35;const g=MUS.gain.gain;g.cancelScheduledValues(AC.currentTime);g.setValueAtTime(g.value,AC.currentTime);g.linearRampToValueAtTime(0,MUS.swapAt)}
 if(MUS.swapAt&&AC.currentTime>=MUS.swapAt-.05){MUS.cur=MUS.want;MUS.swapAt=0;MUS.i=0;MUS.next=AC.currentTime+.05;MUS.gain.disconnect();MUS.gain=AC.createGain();MUS.gain.connect(AC.destination);const g=MUS.gain.gain;g.setValueAtTime(0,AC.currentTime);g.linearRampToValueAtTime(MUS.level,AC.currentTime+.6)}
 if(MUS.swapAt)return;
 MUS.song=SONGS[MUS.cur];
 while(MUS.next<AC.currentTime+.25){MUS.song.f(MUS.i,MUS.next);MUS.next+=MUS.song.e8;MUS.i=(MUS.i+1)%MUS.song.len}}
function musWant(w){MUS.want=w;if(!MUS.timer)MUS.cur=w}
function musStart(){if(!MUS.on||MUS.timer)return;try{getAC();MUS.gain=AC.createGain();MUS.gain.gain.setValueAtTime(0,AC.currentTime);MUS.gain.gain.linearRampToValueAtTime(MUS.level,AC.currentTime+1.2);MUS.gain.connect(AC.destination);MUS.next=AC.currentTime+.1;MUS.i=0;MUS.cur=MUS.want;MUS.swapAt=0;MUS.timer=setInterval(musSched,60);musSched()}catch(e){}}
function musStop(){if(!MUS.timer)return;clearInterval(MUS.timer);MUS.timer=null;const g=MUS.gain;try{g.gain.cancelScheduledValues(AC.currentTime);g.gain.setValueAtTime(g.gain.value,AC.currentTime);g.gain.linearRampToValueAtTime(0,AC.currentTime+.4);setTimeout(()=>g.disconnect(),600)}catch(e){}}
function musLevel(v){MUS.level=v;if(MUS.timer&&AC&&!MUS.swapAt&&MUS.want===MUS.cur){MUS.gain.gain.cancelScheduledValues(AC.currentTime);MUS.gain.gain.setValueAtTime(MUS.gain.gain.value,AC.currentTime);MUS.gain.gain.linearRampToValueAtTime(v,AC.currentTime+.8)}}
const spk=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="${d}"/></svg>`;
const SPK_ON=spk('M15 9.200a4 4 0 0 1 0 5.600M17.600 6.500a7.800 7.800 0 0 1 0 11'),SPK_OFF=spk('M4 3.500l16.500 17');
const note8=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.500V6l10-2v11.500"/><g fill="currentColor"><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="16.500" cy="15.500" r="2.500"/></g>${d}</svg>`;
const NOTE_ON=note8(''),NOTE_OFF=note8('<path d="M4 3.500l16.500 17"/>');
function icoBtn(id,svg,t){const b=$(id);b.innerHTML=svg;b.title=t;b.setAttribute('aria-label',t)}
function musLabel(){const t=_t('Музика: ')+(MUS.on?_t('так'):_t('ні'));icoBtn('mus',MUS.on?NOTE_ON:NOTE_OFF,t);icoBtn('mMus',MUS.on?SPK_ON:SPK_OFF,t)}
function muteLabel(){icoBtn('mute',muted?SPK_OFF:SPK_ON,_t('Звук: ')+(muted?_t('ні'):_t('так')))}
function musToggle(){MUS.on=!MUS.on;try{localStorage.setItem('ytree-music',MUS.on?'1':'0')}catch(e){}MUS.on?(musStart(),musClaim()):musStop();musLabel()}
$('mus').addEventListener('click',musToggle);$('mMus').addEventListener('click',e=>{e.stopPropagation();musToggle()});
for(const ev of['pointerdown','keydown'])addEventListener(ev,e=>{if(e.target.closest?.('#mMus,#mus'))return;if(MUS.on&&!MUS.timer){musStart();musClaim()}},true);
// only one tab plays music; hidden tabs go quiet
const musBC=('BroadcastChannel' in window)?new BroadcastChannel('ytree-music'):null,musId=Math.random().toString(36).slice(2);
function musClaim(){musBC?.postMessage(musId)}
if(musBC)musBC.onmessage=e=>{if(e.data!==musId)musStop()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)musStop();else if(MUS.on&&AC){musStart();musClaim()}});
musLabel();

