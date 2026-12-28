/* Jingle Bugs · input, camera, game loop, boot */
/* =========================================================
   INPUT
   ========================================================= */
const ray=new THREE.Raycaster(),mp=new THREE.Vector2(),floorPlane=new THREE.Plane(new V3(0,1,0),-.08),hit=new V3();
function tileAt(ev){const r=cv.getBoundingClientRect();mp.set((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1);ray.setFromCamera(mp,cam);if(!ray.ray.intersectPlane(floorPlane,hit))return null;return{gx:Math.floor(hit.x+W/2),gy:Math.floor(hit.z+H/2)}}
const view={z:1,x:0,y:0},ptrs=new Map();let dragging=false,pinch0=null;
function clampView(){view.z=clamp(view.z,.8,3.2);const hw=(cam.right-cam.left)/2,hh=(cam.top-cam.bottom)/2,mx=hw*(1-1/view.z)+hw*.35,my=hh*(1-1/view.z)+hh*.35;view.x=clamp(view.x,-mx,mx);view.y=clamp(view.y,-my,my)}
function zoomAt(f,cx,cy){const r=cv.getBoundingClientRect(),nx=(cx-r.left)/r.width*2-1,ny=-((cy-r.top)/r.height*2-1);const z1=view.z,z2=clamp(z1*f,.8,3.2);
 const hw=(cam.right-cam.left)/2,hh=(cam.top-cam.bottom)/2,ox=(cam.right+cam.left)/2,oy=(cam.top+cam.bottom)/2;
 view.x+=(ox+nx*hw/z1)-(ox+nx*hw/z2)+(ox/z1-ox/z2)*0;view.y+=(ny*hh/z1)-(ny*hh/z2);view.z=z2;clampView();fit()}
function panBy(dx,dy){const wpp=(cam.right-cam.left)/innerWidth/view.z;view.x-=dx*wpp;view.y+=dy*wpp;clampView();fit()}
function resetView(){view.z=1;view.x=0;view.y=0;fit()}
cv.addEventListener('wheel',ev=>{if(!inGame||overlayOpen())return;ev.preventDefault();zoomAt(Math.exp(-ev.deltaY*.0015),ev.clientX,ev.clientY)},{passive:false});
$('zIn').addEventListener('click',()=>zoomAt(1.25,innerWidth/2,innerHeight/2));
$('zOut').addEventListener('click',()=>zoomAt(.8,innerWidth/2,innerHeight/2));
$('zReset').addEventListener('click',resetView);
cv.addEventListener('pointermove',ev=>{
 if(ptrs.has(ev.pointerId)&&inGame){const p=ptrs.get(ev.pointerId),dx=ev.clientX-p.x,dy=ev.clientY-p.y;p.x=ev.clientX;p.y=ev.clientY;
  if(ptrs.size===2){const [a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
   if(pinch0){zoomAt(d/pinch0.d,mx,my);panBy(mx-pinch0.mx,my-pinch0.my)}pinch0={d,mx,my};dragging=true;downAt=null;return}
  if(downAt&&!dragging&&Math.hypot(ev.clientX-downAt[0],ev.clientY-downAt[1])>8){dragging=true;cv.classList.add('drag')}
  if(dragging){panBy(dx,dy);ghost.visible=false;return}}
 if(!shopSel){ghost.visible=false;if(!sel)hideRange();return}
 const t=tileAt(ev);if(!t||t.gx<0||t.gy<0||t.gx>=W||t.gy>=H){ghost.visible=false;hideRange();return}
 const ok=canPlace(t.gx,t.gy,shopSel);ghost.visible=true;ghost.position.set(wx(t.gx),.12,wz(t.gy));ghost.material.color.setHex(ok?0x8be04e:0xff4d5e);
 if(ok)previewSyn(shopSel,t.gx,t.gy);else clearSynPrev();
 showRange(wx(t.gx),wz(t.gy),TT[shopSel].lv[0].range*(S.m.rng[shopSel]||1),ok);
});
let downAt=null;
cv.addEventListener('pointerdown',ev=>{ptrs.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});try{cv.setPointerCapture(ev.pointerId)}catch(e){}
 if(ptrs.size===1){downAt=[ev.clientX,ev.clientY];dragging=false}else{downAt=null;pinch0=null}});
const endPtr=ev=>{ptrs.delete(ev.pointerId);pinch0=null;if(!ptrs.size){setTimeout(()=>{dragging=false},0);cv.classList.remove('drag')}};
cv.addEventListener('pointercancel',endPtr);
cv.addEventListener('pointerup',ev=>{
 const wasDrag=dragging;endPtr(ev);
 if(wasDrag||!downAt||Math.hypot(ev.clientX-downAt[0],ev.clientY-downAt[1])>8){downAt=null;return}downAt=null;
 if(!inGame||S.state==='won'||S.state==='lost')return;
 if(clickIncident(ev))return;
 const t=tileAt(ev);if(!t)return;const k=t.gx+','+t.gy;
 if(occ[k]){shopSel=null;ghost.visible=false;sel=occ[k];$('sel').hidden=false;showRange(sel.pos.x,sel.pos.z,sel.rng);hud();return}
 if(shopSel){if(!place(shopSel,t.gx,t.gy)){const at=new V3(wx(t.gx),1,wz(t.gy));if(canPlace(t.gx,t.gy,shopSel))floatText(_t('Не вистачає кави'),'#ff4d5e',at,.26);else if(shopSel==='ai'&&wifiSet.has(k)&&canPlace(t.gx,t.gy))floatText(_t('Тут немає Wi-Fi — AI не працює'),'#ff4d5e',at,.24,1.6);else if(holeSet.has(k))floatText(_t('Тут дірка в підлозі'),'#ff4d5e',at,.24);else if(bridgeSet.has(k))floatText(_t('Тут буде міст'),'#7de3ff',at,.24)}return}
 deselect();
});
const overlayOpen=()=>!$('menu').hidden||!$('cut').hidden||!$('modal').hidden||!$('guide').hidden;
addEventListener('keydown',ev=>{
 if(!$('cut').hidden){if(ev.key===' '||ev.key==='Enter'){ev.preventDefault();$('cutNext').click()}if(ev.key==='Escape')$('cutSkip').click();return}
 if(overlayOpen()||!inGame)return;
 if((ev.ctrlKey||ev.metaKey)&&ev.code==='KeyZ'){ev.preventDefault();if(lastPlaced&&lastPlaced.fresh>0&&lastPlaced.lv===0&&towers.includes(lastPlaced))sell(lastPlaced);return}
 if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
 const t=Object.keys(TT).find(k=>TT[k].key===ev.key);if(t){pickShop(t);return}
 const ab=Object.keys(ABIL).find(k=>ABIL[k].code===ev.code);if(ab){useAbil(ab);return}
 if(ev.key===' '){ev.preventDefault();startWave()}
 if(ev.key==='Escape'){shopSel=null;ghost.visible=false;deselect();hud()}
 if(ev.code==='KeyU'&&sel)upgrade(sel);
 if(ev.code==='KeyF'&&sel)cycleTarget(sel);
 if(ev.key==='g'||ev.key==='п')openGuide();
 if(ev.key==='+'||ev.key==='=')zoomAt(1.25,innerWidth/2,innerHeight/2);
 if(ev.key==='-')zoomAt(.8,innerWidth/2,innerHeight/2);
 if(ev.key==='0')resetView();
});
$('go').addEventListener('click',startWave);
$('spd').addEventListener('click',()=>{if(!S)return;S.speed=S.speed===1?2:S.speed===2?3:1;$('spd').textContent=_t('Швидкість ×')+S.speed});
$('pause').addEventListener('click',()=>{if(!S)return;S.paused=!S.paused;$('pause').textContent=S.paused?_t('Далі'):_t('Пауза');if(S.paused)banner(_t('Пауза'),_t('GrinchGPT теж пішов по каву'))});
$('mute').addEventListener('click',()=>{muted=!muted;muteLabel();try{localStorage.setItem('ytree-mute',muted?'1':'')}catch(e){}});
try{muted=!!localStorage.getItem('ytree-mute')}catch(e){}muteLabel();

/* ---------- camera fit ---------- */
function fit(){
 const w=innerWidth,h=innerHeight;
 cam.position.set(Math.cos(camA)*CR,21,Math.sin(camA)*CR);cam.lookAt(0,0,0);cam.zoom=1;
 const corners=[];for(const x of[-W/2-1.4,W/2+1.4])for(const z of[-H/2-1.4,H/2+1.4])for(const y of[-.7,2.2])corners.push(new V3(x,y,z));
 corners.push(tree.position.clone().setY(3.4));
 const mob=w<=900,menuMode=!inGame&&!$('menu').hidden&&!$('menu').classList.contains('sel')&&!mob;
 let top=$('hud').offsetHeight+4,bot=$('dock').offsetHeight+8,left=mob?8:$('jira').offsetWidth+20,right=mob?8:(w>1300?20:10);
 if(!inGame){top=60;bot=60;left=mob?8:40;right=mob?8:40}
 if(menuMode){left=w*.44;right=30;top=70;bot=70}
 cam.updateMatrixWorld();let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const v=new V3();
 corners.forEach(c=>{v.copy(c).applyMatrix4(cam.matrixWorldInverse);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)});
 const aw=Math.max(100,w-left-right),ah=Math.max(100,h-top-bot),wpp=Math.max((x1-x0)/aw,(y1-y0)/ah);
 const cx=(x0+x1)/2,cy=(y0+y1)/2,px=left+aw/2,py=top+ah/2;
 cam.left=cx-px*wpp;cam.right=cam.left+w*wpp;cam.top=cy+py*wpp;cam.bottom=cam.top-h*wpp;
 if(inGame){cam.zoom=view.z;cam.translateX(view.x);cam.translateY(view.y)}
 cam.updateProjectionMatrix();cam.updateMatrixWorld();
}
addEventListener('resize',()=>{R.setSize(innerWidth,innerHeight,false);fit()});
R.setSize(innerWidth,innerHeight,false);

/* =========================================================
   LOOP
   ========================================================= */
const tmp=new V3(),tmp2=new V3();let last=performance.now(),T=0,blinkT=0;
function revealed(e,secOnly){if(S.regress>0)return true;for(const t of towers){const r=t.type==='qa'&&!secOnly?t.rng:t.stats.see?t.stats.see*(S.m.rng.sec||1):0;if(r&&Math.hypot(e.g.position.x-t.pos.x,e.g.position.z-t.pos.z)<=r+.2)return true}return false}
function stunNear(pos,r,dur,txt){for(const t of towers)if(Math.hypot(t.pos.x-pos.x,t.pos.z-pos.z)<=r){if(t.stun<=0)floatText(txt,'#ff8ae2',t.pos.clone().add(new V3(0,1.7,0)),.22,1.4);t.stun=Math.max(t.stun,dur)}}
function bossTick(e,dt){
 const T=e.T;
 const ud=e.g.userData,sh=T.shape||'bot';
 e.g.position.y=sh==='ghost'||sh==='core'?.35+Math.sin(e.ph*.6)*.18:Math.abs(Math.sin(e.ph*.8))*.1;ud.legs.forEach((a,i)=>a.rotation.x=Math.sin(e.ph+i*Math.PI)*.6);
 ud.rings.forEach((r,i)=>{if(sh==='core'){r.rotation.y+=dt*(1.2+i*.8);r.rotation.z+=dt*.5}else if(sh==='ghost'){const a=e.ph*.9+i*1.26;r.position.set(Math.cos(a)*1.05,1+i*.22+Math.sin(e.ph*2+i)*.1,Math.sin(a)*1.05)}else r.rotation.z=Math.sin(e.ph*3)*.6});
 ud.spinCore?.forEach(c=>{c.rotation.y+=dt*.8;c.rotation.x+=dt*.3});
 if(S.freeze>0)return;
 e.next-=dt;
 if(e.next<=0){e.next=T.every*(e.enraged?.7:1);
  const n=T.adds.length>1?2:2;
  for(let i=0;i<n;i++){const ty=pick(T.adds);if(paths.length>1&&T.rollback&&i===1)spawn(ty,0,1);else spawn(ty,Math.max(0,e.d-.4-i*.3),e.pi)}
  floatText(pick(['git push --force',_t('merge без рев’ю'),_t('npm install баги'),_t('генерую фічі…'),_t('деплою в п’ятницю')]),'#8be04e',e.g.position.clone().add(new V3(0,T.h+.6,0)),.26,1.6)}
 if(T.regen)e.hp=Math.min(e.max,e.hp+e.max*T.regen*dt);
 if(T.cloak){e.cloakT-=dt;if(e.cloakT<=0){if(e.cloak>0){e.cloak=0;e.cloakT=6}else{e.cloak=1;e.cloakT=3;floatText(_t('*зникає*'),'#c4b5fd',e.g.position.clone().add(new V3(0,T.h,0)),.3)}}}
 if(T.fork&&!e.forked&&e.hp/e.max<.5){e.forked=true;const f=spawn('boss6f',Math.max(0,e.d-.8),e.pi);f.g.position.copy(e.g.position);banner('git fork',_t('тепер їх двоє'))}
 bossSkill(e,dt);if(!e.alive)return;
 const r=e.hp/e.max;
 if(r<.75&&e.said<1){e.said=1;note(bossWho(e),T.lines[0])}
 if(r<.5&&e.said<2){e.said=2;e.enraged=true;note(bossWho(e),T.lines[1]);banner(bossWho(e)+_t(' розлютився'),_t('деплой у п’ятницю'))}
 if(r<.25&&e.said<3){e.said=3;note(bossWho(e),T.lines[2])}
 if(T.rollback){
  if(r<.66&&!e.rb1){e.rb1=1;rollback(e)}
  if(r<.33&&!e.rb2){e.rb2=1;rollback(e)}
 }
}
function rollback(e){e.d=Math.max(0,e.d-5);banner('ROLLBACK',_t('GrinchGPT відкотився на попередню версію'));pulse(e.g.position,2,0x7de3ff);for(let p=0;p<paths.length;p++)if(!paths[p].closed)for(let i=0;i<3;i++)spawn(pick(['halluc','hotfix','legacy']),i*.4,p)}
function step(dt){
 T+=dt;
 for(const t of timers){t.t-=dt;if(t.t<=0){t.done=true;t.fn()}}timers=timers.filter(t=>!t.done);
 if(S.state==='build'&&S.cd!=null&&S.wave<NW()){const before=Math.ceil(S.cd);S.cd-=dt;const now=Math.ceil(S.cd);
  if(now!==before){if(now<=3&&now>0){banner(String(now),now===1?_t('Поїхали!'):_t('Хвиля ')+(S.wave+1));beep([660],.08,'square',.04)}cdUI()}
  if(S.cd<=0){S.cd=0;startWave()}}
 if(S.state==='wave'){
 if((T*4|0)!==(S._cu||0)){S._cu=T*4|0;cdUI()}
  S.wt+=dt;
  while(S.queue.length&&S.queue[0].t<=S.wt){const q=S.queue.shift();const e=spawn(q.type,0,q.pi);if(q.el)makeElite(e,q.el)}
  S.noteT-=dt;if(S.noteT<=0&&L.n){S.noteT=rnd(10,16);randomNote()}
  if(!S.queue.length&&!enemies.length)endWave();
 }
 tickIncident(dt);
 if(S.freeze>0)S.freeze-=dt;if(S.team>0)S.team-=dt;
 if(S.hack>0)S.hack-=dt;if(S.ot>0)S.ot-=dt;if(S.regress>0)S.regress-=dt;
 {let ch=false;for(const k in S.ab)if(S.ab[k]>0){const b=Math.ceil(S.ab[k]);S.ab[k]-=dt;if(Math.ceil(S.ab[k])!==b)ch=true}if(ch||(T*2|0)!==(S._ab||0)){S._ab=T*2|0;renderAbil()}}
 // enemies
 for(const e of [...enemies]){
  if(!e.alive)continue;
  if(e.slowT>0){e.slowT-=dt;if(e.slowT<=0)e.slow=1}
  if(e.armT>0)e.armT-=dt;if(e.vulnT>0)e.vulnT-=dt;
  const sp=S.freeze>0?0:e.T.speed*e.spd*e.slow*(e.enraged?1.35:1)*S.m.espd*(S.wspd||1)*(iceSet.size&&iceSet.has(tileK(e.g.position))?1.3:1);
  const prev=tmp2.copy(e.g.position);
  e.d+=sp*dt;
  if(e.d>=paths[e.pi].len){leak(e);continue}
  pathAt(e.pi,e.d,e.g.position);
  const dx=e.g.position.x-prev.x,dz=e.g.position.z-prev.z;if(dx*dx+dz*dz>1e-7){const h=Math.atan2(dx,dz);let df=h-e.g.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));e.g.rotation.y+=df*Math.min(1,dt*10)}
  e.ph+=dt*(sp*6+1);
  const ud=e.g.userData;
  if(e.type==='bug')ud.legs.forEach((l,i)=>l.rotation.y=Math.sin(e.ph*2+i)*.5);
  if(e.type==='meet')e.g.position.y=Math.abs(Math.sin(e.ph*1.2))*.18;
  if(e.type==='pm'){e.g.position.y=.1+Math.sin(e.ph)*.08;ud.spin.rotation.y=e.ph*.8}
  if(e.type==='halluc'){e.g.position.y=.15+Math.sin(e.ph*.7)*.12;ud.spin.scale.x=1+Math.sin(e.ph*2)*.08}
  if(e.type==='legacy'){e.g.position.y=Math.abs(Math.sin(e.ph))*.05;e.hp=Math.min(e.max,e.hp+e.max*e.T.regen*dt)}
  if(e.type==='micro')e.g.position.y=Math.abs(Math.sin(e.ph*1.5))*.15;
  if(e.type==='review'){ud.spin.rotation.z=Math.sin(e.ph)*.3;e.abil-=dt;if(e.abil<=0&&S.freeze<=0){e.abil=5;stunNear(e.g.position,1.4,1.5,'Changes requested');pulse(e.g.position,1.4,0xd91e36)}}
  if(e.type==='hotfix'){ud.spin.scale.y=1+Math.sin(e.ph*4)*.2}
  if(e.type==='scope'&&S.freeze<=0){const f=1+e.T.grow*dt;if(e.max<e.max0*4){e.max*=f;e.hp*=f}e.g.scale.setScalar(Math.min(1.8,Math.cbrt(e.max/e.max0)));e.g.position.y=Math.abs(Math.sin(e.ph))*.06}
  if(e.type==='merge'){ud.spin.rotation.x=e.ph*3;if(e.gen<2&&S.freeze<=0){e.dupT-=dt;if(e.dupT<=0){e.dupT=e.T.dup;e.gen++;const c=spawn('merge',Math.max(0,e.d-.35),e.pi);c.gen=e.gen;c.max=e.max;c.hp=e.hp;c.hpMul=e.hpMul;floatText('git merge: CONFLICT','#f87171',e.g.position.clone().add(new V3(0,1,0)),.22,1.2)}}}
  if(e.type==='flaky'){ud.spin.rotation.y=e.ph*2;e.ft-=dt;if(e.ft<=0){e.phased=!e.phased;e.ft=e.phased?1.3:1.7}}
  if(e.type==='debt'){ud.spin.rotation.z=e.ph*.5;for(const o of enemies)if(o!==e&&o.alive&&!o.T.boss&&Math.hypot(o.g.position.x-e.g.position.x,o.g.position.z-e.g.position.z)<=e.T.aura)o.armT=.25}
  if(e.type==='recruiter'){e.g.position.y=Math.abs(Math.sin(e.ph*1.4))*.06;e.poachT-=dt;if(e.poachT<=0&&S.freeze<=0){e.poachT=6;let best=null,bd=2.3;for(const t of towers){const d=Math.hypot(t.pos.x-e.g.position.x,t.pos.z-e.g.position.z);if(d<bd&&t.stun<=0){bd=d;best=t}}
   if(best){best.stun=4;floatText(_t('на співбесіді'),'#7dd3fc',best.pos.clone().add(new V3(0,1.7,0)),.24,1.8);pulse(best.pos,.7,0x0a66c2)}}}
  if(e.T.boss)bossTick(e,dt);
  if(e.T.fake){tickFake(e,dt);if(!e.alive)continue}
  // stealth
  const st=e.T.stealth||(e.T.cloak&&e.cloak>0);
  e.hidden=e.phased?!revealed(e,true):st&&!revealed(e);
  e.secOnly=!!e.phased&&e.hidden===false&&S.regress<=0;
  setOpacity(e,e.hidden?.14:e.phased?.55:1);
  e.bar.visible=!e.hidden&&e.elite!=='blank'&&(e.T.boss||e.T.fake||e.hp<e.max);
  e.bar.position.copy(e.g.position).y+=e.T.h*(e.type==='scope'?e.g.scale.y:1);e.bar.quaternion.copy(cam.quaternion);
  e.fill.scale.x=Math.max(.001,e.hp/e.max);
  e.fill.material.color.setHex(e.T.boss||e.T.fake?0x8be04e:e.armT>0?0x94a3b8:e.vulnT>0?0xff8ae2:e.slow<1?0x7de3ff:e.type==='legacy'?0xd8cfb4:0xff4d5e);
 }
 // tower buffs & effective stats
 for(const t of towers){t.buff=1;t.rb=1}
 for(const l of towers)if(l.type==='lead')for(const t of towers)if(t!==l&&t.type!=='lead'&&Math.hypot(t.pos.x-l.pos.x,t.pos.z-l.pos.z)<=l.rng+.05){t.buff=Math.max(t.buff,l.stats.buff);if(l.stats.rbuff)t.rb=Math.max(t.rb,l.stats.rbuff)}
 for(const t of towers){t.dm=t.buff*(S.m.dmg[t.type]||1)*(S.ot>0?1.5:1)*(t.bean?1.2:1)*(hasSyn(t,'pixel')?1.15:1);t.rng=t.stats.range*(S.m.rng[t.type]||1)*t.rb;if(t.fresh>0)t.fresh-=dt}
 if(sel&&rangeRing.visible&&!shopSel)showRange(sel.pos.x,sel.pos.z,sel.rng);
 // towers
 for(const t of towers){
  t.cd-=dt;if(t.stun>0)t.stun-=dt;if(t.lim>0)t.lim-=dt;
  const Lv=t.stats;
  if(t.type==='lead'){t.g.rotation.y+=dt*.6;continue}
  if(t.type==='po'){t.g.rotation.y+=dt*.4;if(S.state==='wave'&&t.stun<=0){t.inc-=dt;if(t.inc<=0){t.inc=Lv.every;S.coffee+=Lv.inc;floatText('+'+Lv.inc+_t(' кави'),'#ffcc4d',t.pos.clone().add(new V3(0,1.5,0)),.24,1.2);hud()}}continue}
  if(Lv.vac&&t.stun<=0){t.vac-=dt;if(t.vac<=0){t.vac=rnd(11,14);t.stun=2.5;floatText(pick([_t('у відпустці'),_t('вигорів на 5 хв'),_t('пішов на каву'),_t('в Буковелі')]),'#ffcc4d',t.pos.clone().add(new V3(0,1.7,0)),.24,1.8)}}
  const tg=targets(t,Lv.multi||1);const best=tg[0];
  if(best){const a=Math.atan2(best.g.position.x-t.pos.x,best.g.position.z-t.pos.z);let df=a-t.g.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));t.g.rotation.y+=df*Math.min(1,dt*12)}
  if(best&&t.cd<=0&&S.team<=0&&t.stun<=0){t.cd=Lv.rate*(S.hack>0&&(t.type==='dev'||t.type==='intern')?.5:1)*(hasSyn(t,'devsec')?.8:1)*(S.lag>0?1.4:1)*(t.lim>0?1.6:1);sfxFire(t.type);if(t.type==='ops')fire(t,best);else tg.forEach(e=>fire(t,e))}
 }
 // projectiles
 for(const p of [...projs]){
  if(p.e.alive&&p.outcome!=='miss')p.dest.copy(p.e.g.position).y+=.35;
  if(p.kind==='des'){p.prog+=dt*p.speed/Math.max(1,p.dist);p.m.position.copy(p.from).lerp(p.dest,Math.min(1,p.prog));p.m.position.y+=Math.sin(Math.min(1,p.prog)*Math.PI)*1.3;if(p.prog>=1)impact(p)}
  else{tmp.copy(p.dest).sub(p.m.position);const d=tmp.length(),s=p.speed*dt;if(d<=s+.05){p.m.position.copy(p.dest);impact(p)}else{p.m.position.addScaledVector(tmp,s/d);p.m.rotation.x+=dt*10;p.m.rotation.y+=dt*8}}
 }
 // fx
 for(const f of fx){f.life-=dt;if(f.ring){const k=1-f.life/f.max;f.m.scale.setScalar(.2+k*f.ring);f.m.material.opacity=.8*(1-k);continue}f.v.y-=9*dt;f.m.position.addScaledVector(f.v,dt);f.m.rotation.x+=dt*8;if(f.m.position.y<.05){f.m.position.y=.05;f.v.multiplyScalar(.5)}}
 fx=fx.filter(f=>{if(f.life<=0){scene.remove(f.m);if(f.ring)f.m.material.dispose();return false}return true});
}
const canHit=(t,e)=>e.alive&&!e.hidden&&(!e.secOnly||t.type==='sec');
function targets(t,n){
 const r=t.rng,c=[];
 for(const e of enemies){if(!canHit(t,e))continue;const d=Math.hypot(e.g.position.x-t.pos.x,e.g.position.z-t.pos.z);if(d<=r){e._td=d;c.push(e)}}
 if(c.length<=1)return c;
 const m=t.tm;c.sort(m==='last'?(a,b)=>a.d-b.d:m==='strong'?(a,b)=>b.hp-a.hp||b.d-a.d:m==='close'?(a,b)=>a._td-b._td:(a,b)=>b.d-a.d);
 return c.slice(0,n);
}
function fire(t,e){
 if(t.type==='ops'){pulse(t.pos,t.rng,0xf97316);for(const x of [...enemies])if(x.alive&&!(x.phased&&x.hidden)&&Math.hypot(x.g.position.x-t.pos.x,x.g.position.z-t.pos.z)<=t.rng){if(t.stats.stop){x.slow=Math.min(x.slow,x.T.boss?.6:.12);x.slowT=Math.max(x.slowT,t.stats.stop)}damage(x,t.stats.dmg*t.dm,t)}if(Math.random()<.15)floatText(pick(['kubectl delete pod','restart','rollout undo']),'#fdba74',t.pos.clone().add(new V3(0,1.6,0)),.22);return}
 const from=t.pos.clone().add(new V3(0,.9,0)),m=new THREE.Mesh(projGeo[t.type],projMat[t.type]);m.position.copy(from);scene.add(m);
 let outcome='hit';if(t.type==='ai'){const r=Math.random(),ec=hasSyn(t,'echo'),hit=t.stats.hit-(ec?.15:0),heal=t.stats.heal+(ec?.08:0);outcome=r<hit?'hit':r<hit+heal?'heal':'miss'}
 const dest=e.g.position.clone();dest.y+=.35;
 if(outcome==='miss')dest.add(new V3(rnd(-1.4,1.4),0,rnd(-1.4,1.4))).setY(.1);
 projs.push({m,kind:t.type,t,e,from,dest,outcome,prog:0,dist:from.distanceTo(dest),crit:hasSyn(t,'review')&&Math.random()<.2,speed:{dev:11,qa:8,des:5.5,ai:9,sec:16,intern:9}[t.type],buff:t.dm});
}
function impact(p){
 scene.remove(p.m);projs=projs.filter(x=>x!==p);const Lv=p.t.stats,dmg=(Lv.dmg||0)*p.buff*(p.crit?2:1);
 if(p.kind==='des'){burst(p.dest,0xff5fb8,10);sfxImpact('des');for(const e of [...enemies])if(e.alive&&!(e.phased&&e.hidden)&&Math.hypot(e.g.position.x-p.dest.x,e.g.position.z-p.dest.z)<=Lv.splash*(hasSyn(p.t,'pixel')?1.2:1)){if(Lv.pslow){e.slow=Math.min(e.slow,e.T.boss?.8:Lv.pslow);e.slowT=Math.max(e.slowT,1.5)}damage(e,dmg,p.t)}return}
 if(p.outcome==='miss'){burst(p.dest,0xc4b5fd,5);if(Math.random()<.5)floatText(pick([_t('Галюцинація'),_t('Я впевнений, тут був баг'),_t('Вибачте за плутанину')]),'#c4b5fd',p.dest.clone().add(new V3(0,.6,0)),.24);return}
 if(!p.e.alive)return;
 if(p.outcome==='heal'){p.e.hp=Math.min(p.e.max,p.e.hp+dmg*.5);P.tot.heal++;if(P.tot.heal>=50)unlockAch('heal');floatText(_t('Ви абсолютно праві!'),'#c4b5fd',p.e.g.position.clone().add(new V3(0,1,0)),.24);burst(p.dest,0x8be04e,4);return}
 if(p.kind==='qa'){const sl=1-(1-Lv.slow)*S.m.qslow;p.e.slow=Math.min(p.e.slow,Math.max(.1,sl));p.e.slowT=Math.max(p.e.slowT,Lv.st)}
 if(Lv.vuln){p.e.vuln=Math.max(p.e.vulnT>0?p.e.vuln:1,Lv.vuln);p.e.vulnT=3}
 burst(p.dest,p.crit?0xffcc4d:TT[p.kind].color,p.crit?8:4);if(p.crit&&Math.random()<.35)floatText(_t('крит!'),'#ffcc4d',p.dest.clone().add(new V3(0,.5,0)),.22,.8);
 const hitE=p.e,pos=hitE.g.position.clone();
 damage(hitE,dmg*(p.kind==='sec'&&SNEAKY.has(hitE.type)?2:1),p.t);
 if(Lv.chain){let n=Lv.chain;for(const o of enemies){if(n<=0)break;if(o===hitE||!canHit(p.t,o))continue;if(Math.hypot(o.g.position.x-pos.x,o.g.position.z-pos.z)<=1.6){n--;burst(o.g.position.clone().add(new V3(0,.35,0)),0x60a5fa,3);damage(o,dmg*.5,p.t)}}}
}
/* ---------- sfx ---------- */
const sfxT={};
function sfxGate(k,gap){const now=performance.now();if(muted||now-(sfxT[k]||0)<gap)return false;sfxT[k]=now;return true}
function sfxFire(type){if(!sfxGate('f'+type,90))return;
 ({dev:()=>beep([1400],.025,'square',.01),qa:()=>beep([900,1200],.025,'triangle',.014),des:()=>beep([420,620],.04,'sine',.02),ai:()=>beep([700,520,900],.02,'sawtooth',.008),
  ops:()=>beep([110,70],.07,'sine',.07),sec:()=>beep([2200,320],.035,'square',.014),intern:()=>beep([1100],.025,'triangle',.01)}[type]||(()=>{}))()}
function sfxImpact(k){if(sfxGate('i'+k,110))beep([180,120],.05,'sine',.04)}
function sfxKill(type){if(!sfxGate('k'+type,70))return;
 ({bug:()=>beep([520,780],.03,'square',.012),meet:()=>beep([392,330,262],.06,'triangle',.03),pm:()=>beep([880,660,880],.03,'triangle',.02),halluc:()=>beep([1200,900,600],.04,'sine',.03),
  legacy:()=>beep([150,110,80],.07,'square',.02),review:()=>beep([660,880],.05,'triangle',.03),hotfix:()=>beep([1000,1500],.03,'sawtooth',.01),micro:()=>beep([500,700],.04,'square',.015),
  scope:()=>beep([600,400,300],.04,'triangle',.025),merge:()=>beep([700,700],.035,'square',.012),flaky:()=>beep([1300,1700],.03,'sine',.025),debt:()=>beep([200,150,100,80],.06,'square',.02),recruiter:()=>beep([520,660,780],.04,'triangle',.025)}[type]||(()=>{}))()}
function randomNote(){
 const pool=L.daily?[]:INTER.filter(([id])=>!S.usedNotes.has(id));
 if(pool.length&&Math.random()<.4){const [id,fn]=pick(pool);S.usedNotes.add(id);fn();return}
 const j=JOKES.filter((_,i)=>!S.usedNotes.has('j'+i));if(!j.length)return;const k=pick(j);S.usedNotes.add('j'+JOKES.indexOf(k));note(k[0],k[1]);
}
function anim(dt){
 if(!ghost.visible&&synKey)clearSynPrev();
 tree.userData.star.rotation.y+=dt*1.5;
 blinkT+=dt;if(blinkT>.45){blinkT=0;const off=Math.floor(T*2);for(let i=0;i<gN;i++)gl.setColorAt(i,GC[(i+off)%5]);gl.instanceColor.needsUpdate=true;
  tree.userData.leds.forEach(l=>l.visible=Math.random()>.3)}
 const baseX=treeBase.x;
 if(S&&S.shake>0){S.shake-=dt;tree.position.x=baseX+Math.sin(T*60)*S.shake*.25;treeLight.color.setHex(0xff3344)}else{tree.position.x=baseX;treeLight.color.setHex(0xffb34d)}
 treeLight.intensity=1.2+Math.sin(T*3)*.2;
 portals.forEach(p=>{p.ring.rotation.x+=dt*2;p.light.intensity=1.4+Math.sin(T*5)*.4});
 const a=snowGeo.attributes.position.array;for(let i=0;i<SN;i++){a[i*3+1]-=dt*(.6+(i%5)*.12);a[i*3]+=Math.sin(T+i)*dt*.15;if(a[i*3+1]<-.2)a[i*3+1]=14}snowGeo.attributes.position.needsUpdate=true;
 for(const t of texts){t.life-=dt;t.sp.position.y+=dt*.55;t.sp.material.opacity=Math.min(1,t.life/t.max*2)}
 texts=texts.filter(t=>{if(t.life<=0){scene.remove(t.sp);t.sp.material.dispose();return false}return true});
 if(bannerT>0){bannerT-=dt;if(bannerT<=0)$('banner').classList.remove('show')}
}
let wasGame=null;
const show=new THREE.Group();scene.add(show);let showBoss=null;const showBugs=[];
function buildShow(){showBoss=bossMesh(ET.boss1);show.add(showBoss);for(let i=0;i<7;i++){const b=enemyMesh(i%3===2?'pm':'bug');show.add(b);showBugs.push(b)}}
function animShow(dt){
 if(!showBoss)return;const t=T;
 showBoss.position.set(0,.08+Math.abs(Math.sin(t*3.2))*.25,0);showBoss.rotation.y=Math.sin(t*1.6)*.7;showBoss.rotation.z=Math.sin(t*3.2)*.08;
 showBoss.userData.legs.forEach((a,i)=>{a.rotation.x=Math.sin(t*6.4+i*Math.PI)*1.2;a.rotation.z=(i?-1:1)*(.3+Math.sin(t*3.2)*.3)});
 showBugs.forEach((b,i)=>{const a=t*.9+i/showBugs.length*Math.PI*2,r=2.1+Math.sin(t*2+i)*.2;b.position.set(Math.cos(a)*r,.08+Math.abs(Math.sin(t*8+i))*.08,Math.sin(a)*r);b.rotation.y=-a;
  b.userData.legs?.forEach((l,j)=>l.rotation.y=Math.sin(t*14+j)*.5);if(b.userData.spin)b.userData.spin.rotation.y=t*2})}
function frame(now){
 const raw=Math.min(.05,(now-last)/1000);last=now;
 musWant(!inGame||S&&S.state==='won'?'menu':enemies.some(e=>e.T.boss)?'boss':'game');
 if(wasGame!==inGame){wasGame=inGame;show.visible=!inGame;musLevel(inGame?.24:.4);if(inGame){camA=CA0;fit()}}
 if(!inGame){camA+=raw*.09;fit();animShow(raw)}
 if(inGame&&S&&!S.paused&&!overlayOpen()){for(let i=0;i<S.speed;i++)step(raw);anim(raw*S.speed)}
 else{if(!inGame)T+=raw;anim(raw)}
 if(document.body.classList.contains('off')===inGame)document.body.classList.toggle('off',!inGame);
 {const mo=!$('menu').hidden;if(document.body.classList.contains('mopen')!==mo){document.body.classList.toggle('mopen',mo);if(!mo&&inGame)fit()}}
 R.render(scene,cam);requestAnimationFrame(frame);
}

/* =========================================================
   BOOT
   ========================================================= */
if(/debug/.test(location.search))window.G={get S(){return S},place,startWave,upgrade,startLevel,get towers(){return towers},get enemies(){return enemies},get P(){return P},get MUS(){return MUS},canPlace,spawn,confetti,get pathSet(){return pathSet},get paths(){return paths},get L(){return L},select:t=>{sel=t;$('sel').hidden=false;showRange(t.pos.x,t.pos.z,t.rng);hud()},get thumbs(){if(!thumbs)makeThumbs();return thumbs},useAbil,lvUp,startIncident,makeElite,genDaily,dailyEnd,get DAILY(){return DAILY},dailyText,incPos:()=>S.inc.marks.map(m=>m.g.position.clone().setY(.58).project(cam)),playChapter,showMenu,showExtra,chooseMode,unlockAch,shareResult,lose:()=>lose(),win:()=>win(),sim:sec=>{for(let i=0;i<sec*30;i++){if(!$('modal').hidden||!$('cut').hidden)break;step(1/30)}}};
{let i=0;const wrap=w=>[...w].map(c=>`<span class="l" style="--i:${i++}">${c}</span>`).join('');
 $('logo').innerHTML=`<svg class="hat" viewBox="0 0 60 52" aria-hidden="true"><path d="M6 42 Q18 6 50 10 Q42 24 46 42Z" fill="#e0303f"/><rect x="0" y="38" width="54" height="13" rx="6.5" fill="#fff"/><circle cx="51" cy="10" r="7" fill="#fff"/></svg>${wrap('Jingle')}<span class="g">${wrap('Bugs')}</span>`;
 const T_=['<b>✔ build #1024 passed</b>','<i>✖ GrinchGPT detected in prod</i>',_t('<u>⚠ 47 нових тікетів у беклозі</u>'),_t('<b>✔ ялинка: всі гірлянди online</b>'),_t('<i>✖ test «Санта існує» — flaky</i>'),_t('<b>✔ deploy: сайт Санти → PROD</b>'),_t('<u>⚠ кава: залишилось 3 капсули</u>'),_t('<i>✖ code review: «вайб не той»</i>'),_t('<b>✔ олені: 9/9 healthy</b>'),_t('<u>⚠ мітинг «на 5 хв» триває 2 год</u>'),_t('<b>✔ ельфи: регрес пройдено</b>'),_t('<i>✖ GrinchGPT: sudo rm -rf /свята — permission denied</i>')];
 $('tick').innerHTML=[...T_,...T_].join(' &nbsp;·&nbsp; ')}
setInterval(()=>{if($('menu').hidden||$('menu').classList.contains('sel')||document.hidden)return;const bx=$('mToasts'),[from,text]=pick(JOKES);
 const el=document.createElement('div');el.className='ts';el.innerHTML=_t`<span class="av" style="background:${WHO[from]||'#555'}">${esc(ini(_t(from)))}</span><span class="who">${esc(_t(from))}<small>щойно</small></span><p>${esc(text)}</p>`;
 bx.prepend(el);while(bx.children.length>3)bx.lastChild.remove();setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),300)},6500)},3400);
const fontsReady=Promise.race([Promise.all([document.fonts.load('800 44px Rubik'),document.fonts.load('900 64px Unbounded')]),new Promise(r=>setTimeout(r,2500))]);
fontsReady.then(()=>{
 redraws.forEach(f=>f());scene.traverse(o=>{if(o.isSprite&&o.userData.lab)o.scale.x=o.userData.lab.a*o.scale.y});
 L=LEVELS[P.cur-1];buildWorld(L);renderShop();
 $('lvname').textContent=_t`Глава ${L.n} · ${L.title}`;$('date').textContent=L.date;
 buildShow();
 fit();requestAnimationFrame(t=>{last=t;frame(t)});
 showMenu(false);
});
