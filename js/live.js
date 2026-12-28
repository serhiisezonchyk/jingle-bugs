/* Jingle Bugs · neighbour synergies and mid-wave incidents */
/* =========================================================
   SYNERGIES: heroes on adjacent tiles (diagonals count)
   ========================================================= */
/* who: the hero that receives the effect, by: the neighbour that triggers it */
const SYN={
 review:{name:_t('Код-рев’ю'),who:'dev',by:'qa',d:_t('Dev поруч із QA: 20% шанс критичного удару ×2.')},
 pixel:{name:_t('Піксель-перфект'),who:'des',by:'dev',d:_t('Designer поруч із Dev: +15% урону і +20% зони вибуху.')},
 devsec:{name:'DevSecOps',who:'ops',by:'sec',d:_t('DevOps поруч із Security: б’є на 20% частіше.')},
 pair:{name:_t('Парне програмування'),who:'intern',by:'dev',d:_t('Стажер поруч із Dev: росте вдвічі швидше.')},
 echo:{name:_t('Ехо-камера'),who:'ai',by:'ai',bad:1,d:_t('Два AI поруч підтакують один одному: −15% влучності, частіше лікують ворогів.')}
};
const adjacent=(a,b)=>a!==b&&Math.abs(a.gx-b.gx)<=1&&Math.abs(a.gy-b.gy)<=1;
const hasSyn=(t,id)=>!!t.syn&&t.syn.includes(id);
const xpNeed=t=>Math.ceil(t.stats.xp/(hasSyn(t,'pair')?2:1));
const synG=new THREE.Group(),synPrev=new THREE.Group();scene.add(synG);scene.add(synPrev);
const synMat=bad=>new THREE.MeshBasicMaterial({color:bad?0xff4d5e:0x7de3ff,transparent:true,opacity:.75,depthTest:false,depthWrite:false});
const SYN_M=[synMat(0),synMat(1)],synGeo=new THREE.BoxGeometry(1,.03,.09);
function synLink(a,b,bad,to){
 const m=new THREE.Mesh(synGeo,SYN_M[bad?1:0]),dx=b.x-a.x,dz=b.z-a.z;
 m.position.set((a.x+b.x)/2,.13,(a.z+b.z)/2);m.scale.x=Math.hypot(dx,dz);m.rotation.y=-Math.atan2(dz,dx);m.renderOrder=5;to.add(m);
}
/* all synergies that would connect two heroes, in either direction */
const synBetween=(a,b)=>Object.keys(SYN).filter(id=>(SYN[id].who===a&&SYN[id].by===b)||(SYN[id].who===b&&SYN[id].by===a));
function syncSyn(){
 synG.clear();
 for(const t of towers){
  const was=t.syn||[];
  t.syn=Object.keys(SYN).filter(id=>SYN[id].who===t.type&&towers.some(o=>o.type===SYN[id].by&&adjacent(t,o)));
  t.syn.filter(id=>!was.includes(id)).forEach((id,i)=>{floatText(SYN[id].name,SYN[id].bad?'#ff8a94':'#7de3ff',t.pos.clone().add(new V3(0,2.1+i*.4,0)),.26,2);
   if(!SYN[id].bad&&L.n!==0){const s=P.tot.syn;if(!s.includes(id)){s.push(id);saveP();if(s.length>=4)unlockAch('syn')}}});
 }
 towers.forEach((a,i)=>towers.slice(i+1).forEach(b=>{if(adjacent(a,b))synBetween(a.type,b.type).forEach(id=>synLink(a.pos,b.pos,SYN[id].bad,synG))}));
}
/* links and names shown while a hero is being placed */
let synKey='';
function previewSyn(type,gx,gy){
 const key=type+gx+','+gy+':'+towers.length;if(key===synKey)return;clearSynPrev();synKey=key;
 const me={gx,gy},at=new V3(wx(gx),0,wz(gy)),ids=new Set();
 for(const o of towers)if(adjacent(me,o))synBetween(type,o.type).forEach(id=>{ids.add(id);synLink(at,o.pos,SYN[id].bad,synPrev)});
 [...ids].forEach((id,i)=>{const l=label(SYN[id].name,SYN[id].bad?'#ff8a94':'#7de3ff',.24);l.position.set(at.x,1+i*.42,at.z);synPrev.add(l)});
}
function clearSynPrev(){synPrev.children.forEach(c=>{if(c.isSprite)c.material.dispose()});synPrev.clear();synKey=''}

/* =========================================================
   INCIDENTS: something breaks mid-wave, click the markers to fix it
   ========================================================= */
const INC_SEC=10;
const INC={
 wifi:{name:_t('Упав Wi-Fi'),hint:_t('перезапусти 3 роутери'),n:3,hits:1,from:'DevOps',lab:_t('роутер'),
  fail:()=>{S.lag=10;towers.forEach(t=>{if(t.type==='ai')t.stun=Math.max(t.stun,8)});return _t('Офіс без Wi-Fi: команда 10 с працює повільніше, AI — офлайн.')}},
 coffee:{name:_t('Кофемашина зламалась'),hint:_t('стукни по ній 5 разів'),n:1,hits:5,from:'Бухгалтерія',lab:_t('кофемашина'),
  fail:()=>{const c=Math.min(90,Math.floor(S.coffee*.2));S.coffee-=c;return _t`Довелося замовити каву з доставкою: −${c} кави.`}},
 ceo:{name:_t('CEO привів інвесторів'),hint:_t('випровадь трьох гостей'),n:3,hits:1,from:'CEO',lab:_t('інвестор'),
  fail:()=>{[...towers].sort(()=>Math.random()-.5).slice(0,3).forEach(t=>{t.stun=Math.max(t.stun,6);floatText(_t('показує демо'),'#ff8ae2',t.pos.clone().add(new V3(0,1.7,0)),.24,2)});return _t('Інвестори хочуть демо. Троє героїв 6 с показують слайди.')}}
};
function incMesh(kind){
 const g=new THREE.Group();
 if(kind==='wifi'){box(.6,.16,.4,M(0x1f2937),0,.3,0,g);[-.2,.2].forEach(x=>box(.04,.45,.04,M(0x9ca3af),x,.58,-.12,g));for(let i=0;i<3;i++)box(.07,.05,.02,E(0xff4d5e,2),-.15+i*.15,.3,.21,g)}
 if(kind==='coffee'){box(.55,.75,.5,M(0x2b2b33),0,.4,0,g);box(.4,.18,.06,E(0xff4d5e,1.4),0,.6,.26,g);box(.16,.14,.14,whiteM,0,.14,.2,g);for(let i=0;i<3;i++)mesh(new THREE.SphereGeometry(.1+i*.03,8,6),M(0xd1d5db,{transparent:true,opacity:.6}),i*.06-.05,.95+i*.18,0,g)}
 if(kind==='ceo'){box(.34,.5,.24,M(0x1e293b),0,.55,0,g);box(.05,.24,.02,M(0xc81e3a),0,.62,.125,g);box(.12,.32,.12,M(0x111827),-.09,.16,0,g);box(.12,.32,.12,M(0x111827),.09,.16,0,g);box(.26,.26,.26,skin,0,.95,0,g);box(.3,.08,.3,M(0x4b5563),0,1.1,0,g);box(.22,.18,.08,M(0x7a5233),.3,.35,0,g)}
 const r=new THREE.Mesh(new THREE.RingGeometry(.42,.52,32),new THREE.MeshBasicMaterial({color:0xff4d5e,transparent:true,depthTest:false}));r.rotation.x=-Math.PI/2;r.position.y=.05;r.renderOrder=5;g.add(r);g.userData.ring=r;
 const l=label(INC[kind].lab,'#ff8a94',.24);l.position.y=1.5;g.add(l);
 return g;
}
/* called once per wave: every second wave, never the final one */
function planIncident(){
 if(L.n===0||S.wave%2||S.wave>=NW()||L.waves[S.wave-1].some(g=>ET[g[0]].boss))return;const w=S.wave,kind=L.incs?L.incs[w-1]:null;
 later(rnd(4,7),()=>{if(S.state==='wave'&&S.wave===w)startIncident(kind)});
}
/* screen position of a marker, in page pixels */
function markXY(pos){const r=cv.getBoundingClientRect(),v=pos.clone();v.y+=.5;v.project(cam);return[(v.x+1)/2*r.width+r.left,(1-v.y)/2*r.height+r.top]}
/* a marker must be on screen and not under the HUD, the incident bar or the column where messages appear */
function clickable([gx,gy]){
 const [x,y]=markXY(new V3(wx(gx),.08,wz(gy)));
 if(y<$('hud').offsetHeight+100||(innerWidth>900&&x>innerWidth-370))return false;
 return document.elementFromPoint(x,y)===cv;
}
function startIncident(kind){
 if(S.inc)return;kind=kind||pick(Object.keys(INC).filter(k=>k!==S.lastInc));const I=INC[kind];
 const free=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(canPlace(x,y))free.push([x,y]);
 const seen=free.filter(clickable),spots=[];for(const p of shuffle(seen.length>=I.n*3?seen:free)){if(spots.length>=I.n)break;if(spots.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>=2))spots.push(p)}
 if(!spots.length)return;
 S.lastInc=kind;
 S.inc={kind,left:INC_SEC,marks:spots.map(([gx,gy])=>{const g=incMesh(kind);g.position.set(wx(gx),.08,wz(gy));world.add(g);return{g,gx,gy,hits:I.hits}})};
 beep([440,330,440,330],.12,'square',.045);
 if(!P.seen['x:inc']){P.seen['x:inc']=1;saveP();note('Тімлід',_t('Аварія посеред хвилі! Клікай по червоних мітках на карті, поки не вийшов час. Встигнеш — буде премія кавою.'),null,10000)}
 incUI();
}
function incUI(){
 const b=$('inc'),I=S&&S.inc;b.hidden=!I;if(!I)return;const D=incDef(I.kind),todo=I.marks.reduce((a,m)=>a+m.hits,0);
 b.querySelector('b').textContent=D.name;b.querySelector('span').textContent=_t`${D.hint} · залишилось ${todo}`;
 b.querySelector('u').style.width=clamp(I.left/(I.sec||INC_SEC),0,1)*100+'%';
}
function clearIncident(){if(S&&S.inc){S.inc.marks.forEach(m=>world.remove(m.g));S.inc=null}$('inc').hidden=true}
/* the countdown is in real seconds, so ×3 speed does not make it unfair */
function tickIncident(dt){
 if(S.lag>0)S.lag-=dt;const I=S.inc;if(!I)return;
 I.left-=dt/S.speed;
 I.marks.forEach((m,i)=>{const k=1+Math.sin(I.left*7+i)*.15;m.g.userData.ring.scale.setScalar(k);m.g.position.y=.08+Math.abs(Math.sin(I.left*5+i))*.08});
 if(I.left<=0&&I.boss){const D=BINC[I.kind];clearIncident();I.marks.forEach(m=>{if(towers.includes(m.t))D.miss(m.t)});beep([300,220,150],.14,'sawtooth',.04);return}
 if(I.left<=0){const D=INC[I.kind];clearIncident();const msg=D.fail();note(D.from,msg);banner(_t('Не встигли'),D.name);beep([300,220,150],.14,'sawtooth',.04);hud();return}
 incUI();
}
function clickIncident(ev){
 if(!S||!S.inc)return false;let best=null,bd=34;
 for(const m of S.inc.marks){const [x,y]=markXY(m.g.position),d=Math.hypot(x-ev.clientX,y-ev.clientY);if(d<bd){bd=d;best=m}}
 if(!best){const t=tileAt(ev);best=t&&S.inc.marks.find(m=>m.gx===t.gx&&m.gy===t.gy)}
 if(!best)return false;
 if(S.paused){floatText(_t('Спершу зніми паузу'),'#ffcc4d',best.g.position.clone().add(new V3(0,1.4,0)),.24,1.4);return true}
 best.hits--;burst(best.g.position.clone().add(new V3(0,.6,0)),0x7de3ff,5);beep([600+best.hits*90],.05,'square',.03);
 if(best.hits<=0){world.remove(best.g);S.inc.marks=S.inc.marks.filter(m=>m!==best)}
 if(!S.inc.marks.length&&S.inc.boss){floatText(BINC[S.inc.kind].ok,'#8be04e',best.g.position.clone().add(new V3(0,1.8,0)),.32,2);clearIncident();beep([660,880,1100],.08,'triangle',.05)}
 else if(!S.inc.marks.length){
  const rw=20+S.wave*4,at=best.g.position.clone().add(new V3(0,1.4,0));clearIncident();S.coffee+=rw;S.stats.fixed++;P.tot.fix++;saveP();if(P.tot.fix>=10)unlockAch('fix10');
  floatText(_t`Полагоджено · +${rw} кави`,'#8be04e',at,.34,2);beep([660,880,1100],.08,'triangle',.05);hud();
 }else incUI();
 return true;
}
