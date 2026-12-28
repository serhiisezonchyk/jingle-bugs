/* Jingle Bugs · towers, enemies, waves, level flow, endless, share, achievements */
/* =========================================================
   TOWERS
   ========================================================= */
function canPlace(gx,gy,type){const k=gx+','+gy;return gx>=0&&gy>=0&&gx<W&&gy<H&&!pathSet.has(k)&&!blocked.has(k)&&!occ[k]&&!(type==='ai'&&wifiSet.has(k))}
let lastPlaced=null;
function place(type,gx,gy){
 const T=TT[type],cost=costOf(type);if(S.coffee<cost||!canPlace(gx,gy,type))return false;
 S.coffee-=cost;S.stats.spent+=cost;
 const g=towerMesh(type,0),pos=new V3(wx(gx),.08,wz(gy));g.position.copy(pos);g.rotation.y=Math.PI*.25;scene.add(g);
 const t={type,lv:0,br:0,g,pos,gx,gy,cd:0,kills:0,spent:cost,stats:T.lv[0],quote:pick(T.q),stun:0,buff:1,dm:1,rng:T.lv[0].range,tm:'first',fresh:6,vac:rnd(10,14),inc:T.lv[0].every||0,bean:coffeeSet.has(gx+','+gy)};
 towers.push(t);occ[gx+','+gy]=t;lastPlaced=t;syncSyn();if(t.bean)later(.6,()=>floatText(_t('Кавова точка: +20% урону'),'#ffcc4d',pos.clone().add(new V3(0,2.1,0)),.24,1.6));
 floatText(t.quote,'#fff',pos.clone().add(new V3(0,1.75,0)),.26,1.8);
 burst(pos.clone().add(new V3(0,.4,0)),T.color,8);beep([520,780],.06,'square',.03);
 emit('place',t);tutEv('place:'+type);
 if(S.coffee<costOf(type)){shopSel=null;ghost.visible=false;hideRange()}
 hud();return true;
}
function upgrade(t,br){
 if(S.chal==='jun')return;const T=TT[t.type];
 let n;if(t.lv===0)n=T.lv[1];else if(t.lv===1){if(br==null){floatText(_t('Обери спеціалізацію'),'#ffcc4d',t.pos.clone().add(new V3(0,1.7,0)),.24,1.2);return}n=T.br[br]}else return;
 const c=upCost(t,n);if(S.coffee<c)return;
 S.coffee-=c;S.stats.spent+=c;S.stats.upg++;t.spent+=c;
 if(S.freeUpg){S.freeUpg=false;floatText(_t('Менторська програма: безкоштовно'),'#8be04e',t.pos.clone().add(new V3(0,2.1,0)),.22,1.6)}
 lvUp(t,br);
}
function lvUp(t,br){
 const T=TT[t.type];
 t.lv++;if(t.lv===2){t.br=br||0;const k=t.type+':'+t.br;if(!P.tot.br.includes(k)){P.tot.br.push(k);if(P.tot.br.includes(t.type+':'+(1-t.br)))unlockAch('branch');saveP()}}
 t.stats=statsOf(t.type,t.lv,t.br);t.rng=t.stats.range*(S.m.rng[t.type]||1)*(t.rb||1);t.fresh=0;setPips(t.g,t.lv);t.quote=pick(T.q);t.inc=t.stats.every||0;
 floatText(t.lv===2?T.br[t.br].n+'!':t.type==='ai'?T.ln[t.lv]+'!':_t('Тепер я ')+lvName(t.type,t.lv)+'!','#ffcc4d',t.pos.clone().add(new V3(0,1.75,0)),.3,1.6);burst(t.pos.clone().add(new V3(0,.6,0)),0xffcc4d,12);beep([660,990],.07,'triangle',.05);
 emit('upgrade',t);tutEv('upgrade');
 if(towers.filter(x=>x.lv===2).length>=5)unlockAch('seniors');
 hud()}
function sell(t){const rf=refund(t),undo=t.fresh>0&&t.lv===0;S.coffee+=rf;if(undo)S.stats.spent-=rf;else S.stats.sells++;scene.remove(t.g);towers=towers.filter(x=>x!==t);delete occ[t.gx+','+t.gy];if(lastPlaced===t)lastPlaced=null;syncSyn();
 floatText(undo?_t('Найм скасовано'):pick([_t('Пішов у стартап'),_t('Пішов в AI-стартап'),_t('Тепер фрілансер'),_t('Пішов у Google… шукати роботу')]),'#ff8ae2',t.pos.clone().add(new V3(0,1.2,0)),.26,1.6);deselect();
 if(!undo){emit('sell',t);if(S.stats.sells>=10)unlockAch('churn')}hud()}

/* =========================================================
   ENEMIES
   ========================================================= */
function spawn(type,d=0,pi=0){
 const T=ET[type],g=enemyMesh(type);scene.add(g);
 if(FOE[type]&&!P.seen[type]){P.seen[type]=1;saveP();const f=FOE[type];note('Тімлід',_t`Новий ворог: ${T.name}. ${f.d} Порада: ${f.tip}`,null,11000)}
 const hp=T.boss?Math.round(T.hp*S.bossMul):Math.round(T.hp*S.hpMul);
 const bar=new THREE.Group(),bw=T.bar;
 const bg=new THREE.Mesh(new THREE.PlaneGeometry(bw+.04,.11),new THREE.MeshBasicMaterial({color:0x160b2b,depthTest:false}));bg.renderOrder=6;bar.add(bg);
 const fg=new THREE.PlaneGeometry(bw,.07);fg.translate(bw/2,0,0);
 const fill=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({color:T.boss?0x8be04e:0xff4d5e,depthTest:false}));fill.position.x=-bw/2;fill.renderOrder=7;bar.add(fill);
 bar.visible=!!T.boss;scene.add(bar);
 const e={type,T,g,bar,fill,hp,max:hp,d,pi,slowT:0,slow:1,alive:true,ph:rnd(0,6),next:T.every||4,said:0,enraged:false,hidden:false,op:1,cloak:0,cloakT:6,abil:rnd(2,4),hpMul:S.hpMul,max0:hp,gen:0,dupT:T.dup||0,ft:rnd(.5,1.5),phased:false,armT:0,vulnT:0,vuln:1,poachT:rnd(3,5),forked:false,skT:5,spd:1};
 pathAt(pi,d,g.position);enemies.push(e);
 if(T.boss){banner(_t('БОС: ')+T.name,_t('деплоїть себе в прод'));beep([200,150,100],.18,'sawtooth',.05)}
 return e;
}
function damage(e,amt,t){if(!e.alive)return;if(e.T.boss&&(amt=bossGuard(e,amt,t))<=0)return;if(e.armT>0)amt*=.6;if(e.vulnT>0)amt*=e.vuln;e.hp-=amt;e.bar.visible=!e.hidden&&e.elite!=='blank';if(e.hp<=0)kill(e,t)}
function kill(e,t){
 if(e.T.fake){popFake(e);return}
 e.alive=false;
 let rw=(e.T.boss?e.T.reward:e.T.reward*(isGen()?Math.sqrt(e.hpMul):1+(e.hpMul-1)*.5))*S.m.reward+S.m.bounty;
 if(e.elite)rw*=ELITE_RW;
 if(towers.some(p=>p.type==='po'&&p.stats.bounty&&Math.hypot(p.pos.x-e.g.position.x,p.pos.z-e.g.position.z)<=p.rng))rw*=1.5;
 if(t&&t.stats.tip)rw+=t.stats.tip;
 rw=Math.round(rw);S.coffee+=rw;S.stats.kills++;P.tot.kills++;if(P.tot.kills===1)unlockAch('first');if(P.tot.kills>=1000)unlockAch('k1000');
 if(t){t.kills++;if(t.type==='intern'&&t.lv===0&&t.kills>=xpNeed(t)){lvUp(t);floatText(_t('Виріс у бою!'),'#84cc16',t.pos.clone().add(new V3(0,2.1,0)),.26,1.8);unlockAch('intern')}}
 sfxKill(e.type);
 const p=e.g.position.clone().add(new V3(0,.4,0));
 burst(p,{bug:0x5fbf2a,meet:0xffffff,pm:0xffd84d,halluc:0xc4b5fd,legacy:0xd8cfb4,micro:0x2496ed,review:0xd91e36,hotfix:0xff6a00,scope:0xf97316,merge:0xef4444,flaky:0x7dd3fc,debt:0x94a3b8,recruiter:0x0a66c2}[e.type]||0x8be04e,e.T.boss?40:9);
 if(e.type!=='bug'||Math.random()<.35)floatText(pick(KILLTXT[e.T.boss?'boss':e.type]),e.type==='bug'?'#8be04e':'#ffcc4d',p.clone().add(new V3(0,.5,0)),e.T.boss?.6:.26);
 floatText('+'+rw,'#ffcc4d',p,.22,.9);
 if(e.type==='pm')for(let i=0;i<3;i++)spawn('bug',Math.max(0,e.d-i*.35),e.pi);
 if(e.T.boss){
  if(S.inc&&S.inc.boss===e)clearIncident();if(e.T.skill==='fakes')dropFakes();
  note(bossWho(e),e.T.death);confetti();for(let i=0;i<5;i++)burst(e.g.position.clone().add(new V3(0,1.2,0)),GC[i].getHex(),12);
  if(e.T.split){for(let i=0;i<4;i++)spawn('micro',Math.max(0,e.d-i*.45),e.pi);banner(_t('Моноліт розпався'),_t('на 4 мікросервіси'))}
  else if(e.T.twin&&twinOf(e)){const o=twinOf(e);o.enraged=true;o.said=Math.max(o.said,2);o.hp=Math.min(o.max,o.hp+o.max*.2);banner('Failover!',o.T.who+_t(' підхопив навантаження'));pulse(o.g.position,2,0xff4d5e)}
  else banner(_t('GrinchGPT повалено!'),_t('прод живий'));
  beep([523,659,784,1046],.12,'triangle',.06);
 }
 removeEnemy(e);emit('kill',e);
}
const bossWho=e=>e.T.who||(e.type.startsWith('boss6')?_t('Форк GrinchGPT'):'GrinchGPT');
const twinOf=e=>enemies.find(o=>o!==e&&o.alive&&o.T.twin);
function removeEnemy(e){e.alive=false;scene.remove(e.g);scene.remove(e.bar);enemies=enemies.filter(x=>x!==e)}
function leak(e){
 if(e.T.fake){popFake(e);return}
 (S.ll=S.ll||[]).push(e.type+'@w'+S.wave);S.uptime-=e.T.dmg;S.leak=true;S.stats.leaks++;S.shake=.5;
 beep([220,160],.1,'square',.05);
 if(Math.random()<.4)note('DevOps',pick([_t('ПРОД ГОРИТЬ! Хто пустив баг на ялинку?'),_t('Інцидент #')+(400+S.stats.leaks)+_t(': ялинка мигає не тими кольорами.'),_t('Алерт у Slack, алерт у Telegram, алерт у мами.'),_t('Ми втратили одну з дев’яток SLA.')]));
 removeEnemy(e);
 if(S.uptime<=0)lose();
 hud();
}

/* =========================================================
   WAVES / LEVEL FLOW
   ========================================================= */
/* ---------- map features & random maps ---------- */
const FEAT=[
 ['beans',()=>coffeeSet.size,_t('Кавові точки (клітинки з чашкою): герой на них б’є на 20% сильніше.')],
 ['nowifi',()=>wifiSet.size,_t('Мертві зони без Wi-Fi (перекреслена антена): AI-асистента туди не поставиш.')],
 ['ice',()=>iceSet.size,_t('Крижаний відрізок доріжки: вороги на ньому ковзають на 30% швидше.')],
 ['holes',()=>holeSet.size,_t('Дірки в підлозі: туди нікого не поставиш.')],
 ['bridge',()=>bridgeSet.size,_t('Міст будується: з певної хвилі відкриється ще один шлях до ялинки.')]
];
function mapTips(){
 if(L.n===0)return;const th=themeOf(L),fresh=FEAT.filter(([id,has])=>has()&&!P.seen['f:'+id]);
 if(isGen()){const all=FEAT.filter(([,has])=>has()).map(f=>f[2].split(':')[0].toLowerCase());later(2.5,()=>note('Тімлід',_t`Карта: ${th.name}, ${W}×${H}.${all.length?_t(' Особливості: ')+all.join(', ')+'.':''}`,null,9000))}
 fresh.forEach(([id,,txt],i)=>{P.seen['f:'+id]=1;later(3+i*2.5,()=>note('Тімлід',_t('Особливість карти. ')+txt,null,11000))});saveP();
}
const THEME_DECOR={office:['desk','plant','coffee','printer','bean'],lab:['server','antenna','board','server'],basement:['mainframe','pipe','crt'],roof:['chimney','reindeer','antenna'],launch:['beacon','sleigh','gifts','beacon'],dc:['server','antenna','crt','server'],post:['plant','gifts','xmas','board']};
function genEndlessMap(target=ENDLESS){
 for(let tries=0;tries<200;tries++){
  const w=pick([16,16,17,18]),h=pick([9,10,10]),ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const tr=ri(1,h-2),endX=w-3;let x=0,y=ri(0,h-1);const gp=[[0,y]];
  while(true){const dx=ri(2,4);if(x+dx>endX-2)break;x+=dx;gp.push([x,y]);let y2;do{y2=ri(0,h-1)}while(Math.abs(y2-y)<3);gp.push([x,y2]);y=y2}
  if(y!==tr){x=Math.min(endX-1,x+ri(2,3));if(x<=gp[gp.length-1][0])continue;gp.push([x,y]);gp.push([x,tr])}
  gp.push([endX,tr]);
  const clean=gp.filter((p,i)=>i===0||p[0]!==gp[i-1][0]||p[1]!==gp[i-1][1]);
  const tiles=new Set(tilesOf(clean));if(tiles.size<34||tiles.size>52)continue;
  const tb=new Set();for(const xx of[w-2,w-1])for(const yy of[tr-1,tr,tr+1])tb.add(xx+','+yy);
  const free=[];for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const k=xx+','+yy;if(!tiles.has(k)&&!tb.has(k))free.push([xx,yy])}
  const near=([a,b])=>[...tiles].some(k=>{const[c,d]=k.split(',').map(Number);return Math.abs(c-a)<=1&&Math.abs(d-b)<=1});
  const used=new Set(),take=(arr,n)=>{const o=[];for(const p of shuffle(arr)){if(o.length>=n)break;const k=p+'';if(used.has(k))continue;used.add(k);o.push(p)}return o};
  const theme=pick(Object.keys(THEMES));
  const beans=take(free.filter(near),2);
  let nowifi=[];if(Math.random()<.55){const c=pick(free.filter(near));if(c){nowifi=[[c[0],c[1]],[c[0]+1,c[1]],[c[0],c[1]+1],[c[0]+1,c[1]+1]].filter(p=>free.some(f=>f[0]===p[0]&&f[1]===p[1])&&!used.has(p+''));nowifi.forEach(p=>used.add(p+''))}}
  let ice=[];if(Math.random()<.5){const i=ri(1,clean.length-2);ice=[[clean[i],clean[i+1]]]}
  const holes=Math.random()<.5?take(free.filter(p=>!near(p)),ri(2,5)):[];
  const decor=take(free.filter(p=>!near(p)),ri(5,8)).map(([a,b])=>[a,b,pick(THEME_DECOR[theme])]);
  Object.assign(target,{w,h,paths:[clean],treeRow:tr,tree:undefined,theme,beans,nowifi,ice,holes,decor});
  return;
 }
}
/* endless wave generator */
const EPOOL=[['bug',0,4,.32],['hotfix',1,4,.3],['meet',1,15,1.1],['pm',2,9,.9],['halluc',3,7,.6],['legacy',4,22,1.4],['review',5,12,1.1],['scope',6,12,1],['merge',7,10,.9],['flaky',8,9,.6],['debt',10,28,2],['recruiter',11,15,1.3]];
const EBOSS=['boss1','boss2','boss3','boss4','boss6','boss5'];
function genWave(i){
 const pool=EPOOL.filter(p=>p[1]<=i),budget=55+i*26+i*i*1.6,groups=Math.min(pool.length,2+(i>6)+(i>14));
 const picks=shuffle(pool).slice(0,groups),wave=[];
 picks.forEach(([t,,c,gap],gi)=>{const n=Math.max(2,Math.round(budget/groups/c));wave.push([t,n,Math.max(.15,gap*(1-Math.min(.5,i*.015)))])});
 if(i%10===9){wave.splice(1,0,[EBOSS[Math.floor(i/10)%EBOSS.length],1,1])}
 return wave;
}
function ensureWave(i){if(L.endless)while(L.waves.length<=i)L.waves.push(genWave(L.waves.length))}
function startWave(){
 if(!S||S.state!=='build'||S.wave>=NW())return;
 if(L.n===0&&!(tut&&TSTEPS[tut.i].wait==='wave'))return;
 const eb=earlyBonus();if(eb>0){S.coffee+=eb;S.stats.early++;S.stats.saved+=eb/2;if(S.stats.early>=5&&L.n>0)unlockAch('early');floatText(_t`Ранній старт · +${eb} кави`,'#ffcc4d',tree.position.clone().add(new V3(0,3.8,0)),.32,1.8)}S.cd=null;
 ensureWave(S.wave);
 const WV=L.waves[S.wave],w=S.wave;
 if(isGen()){S.hpMul=(1+.17*w+.02*w*w)*(L.hard||1);S.bossMul=(1+.6*Math.floor(w/10))*(L.hard||1);S.wspd=1+Math.min(.6,w*.012)}else S.hpMul=L.mul*(1+L.step*w);
 S.wave++;S.state='wave';S.wt=0;S.leak=false;S.noteT=rnd(9,13);
 const act=paths.map((p,i)=>i).filter(i=>!paths[i].closed);
 let t=0;S.queue=[];
 WV.forEach(([type,n,gap,side])=>{for(let i=0;i<n;i++){const pi=side!=null?side:act.length>1?(ET[type].boss?0:act[(S.alt++)%act.length]):act[0];S.queue.push({t,type,pi});t+=gap}t+=1.5});markElites(S.queue);
 banner(S.wave===NW()?_t('Фінальна хвиля'):_t`Хвиля ${S.wave}`,`${dateOf(S.wave-1)} · ${clockOf(S.wave-1)}`);
 tutEv('wave');planIncident();
 (L.script[S.wave]||[]).forEach(([d,ev])=>d?later(d,EV[ev]):EV[ev]());
 if(L.endless&&S.wave>1&&S.wave%5===1)addTask(pick(['meets','halluc','hotfixK','legacyK','abilK','debtK','bossK'].filter(k=>!tasks.some(x=>x.id===k))));
 hud();
}
function endWave(){
 S.state='build';clearIncident();S.marks.push(S.leak?'y':'g');const bonus=Math.round((isGen()?40+S.wave*3:20+S.wave*4+(L.n-1)*10)*S.m.wave);S.coffee+=bonus;
 const sre=towers.filter(t=>t.stats.sre).reduce((a,t)=>a+t.stats.sre,0);
 if(sre&&S.uptime<100){const u=Math.min(100,S.uptime+sre);floatText(`SRE: +${Math.round(u-S.uptime)}% uptime`,'#8be04e',tree.position.clone().add(new V3(0,4.3,0)),.3,2);S.uptime=u}
 emit('waveEnd',{leak:S.leak});
 if(L.bridge&&S.wave===L.bridge.open-1){openBridge();if(L.bridge.bonus){S.coffee+=L.bridge.bonus;later(1.2,()=>floatText(_t`Ельфи скинулись · +${L.bridge.bonus} кави`,'#8be04e',tree.position.clone().add(new V3(0,4.6,0)),.3,2.2))}}
 floatText(_t`Хвиля закрита · +${bonus} кави`,'#ffcc4d',tree.position.clone().add(new V3(0,3.8,0)),.34,2);
 if(L.n===0){S.cd=null;tutEv('waveEnd');if(S.wave>=NW())S.state='won';hud();return}
 if(L.endless){
  if(S.wave>P.best){P.best=S.wave}
  if(S.wave>=12)unlockAch('midnight');if(S.wave>=25)unlockAch('e25');saveP();
  if(S.wave===12)later(.5,()=>{banner(_t('З Новим роком!'),_t('00:00 · 1 січня · овертайм триває'));confetti()});
  S.cd=12;if(S.wave%5===0)later(.8,()=>retroPick(true));
 }
 else if(S.wave>=NW())win();else S.cd=12;
 saveP();hud();
}
function clearLevel(){
 clearIncident();synG.clear();clearSynPrev();
 towers.forEach(t=>scene.remove(t.g));enemies.forEach(e=>{scene.remove(e.g);scene.remove(e.bar)});projs.forEach(p=>scene.remove(p.m));fx.forEach(f=>scene.remove(f.m));texts.forEach(t=>scene.remove(t.sp));
 towers=[];enemies=[];projs=[];fx=[];texts=[];occ={};tasks=[];timers=[];taskSeq=L.n*100+1;sel=null;shopSel=null;lastPlaced=null;abilKey='#';
}
const lvOf=n=>n===0?TUT:n===-1?ENDLESS:n===-2?DAILY:LEVELS[n-1];
let runChal=null;
function startLevel(n,chal=null){
 clearLevel();lvIdx=n-1;L=lvOf(n);taskSeq=L.endless?901:L.daily?1201:L.n*100+1;if(L.daily)chal=L.chal;if(L.endless){L.waves=[];if(!L._gen)genEndlessMap();L._gen=false}runChal=chal;
 let retro=L.daily?L.mods:[];if(!chal&&n>0&&P.retro&&P.retro.n===n){retro=[P.retro.id];P.retro=null}
 buildWorld(L);S=freshState(chal,retro);
 $('sel').hidden=true;$('toasts').innerHTML='';$('banner').classList.remove('show');bannerT=0;$('upk').textContent='Uptime';document.body.classList.remove('comic');
 const ch=chal?CHAL.find(c=>c.id===chal):null;
 $('lvname').textContent=(L.endless?_t('Овертайм 31.12 · рекорд ')+P.best:L.daily?_t('Реліз дня · ')+L.date:L.n?_t`Глава ${L.n} · ${L.title}`:_t('Навчання · Перший робочий день'))+(ch?' · '+ch.name:'');$('date').textContent=L.date;
 $('jira').querySelector('h3').firstChild.textContent=`Jira · ${L.rel} `;
 renderShop();L.tasks.forEach(addTask);hideRange();ghost.visible=false;
 S.paused=false;$('pause').textContent=_t('Пауза');$('spd').textContent=_t('Швидкість ×')+S.speed;S.cd=n===0?null:20;
 view.z=1;view.x=0;view.y=0;inGame=true;document.body.classList.remove('off');if(n>0)P.cur=n;saveP();hud();fit();
 if(n===0)tutStart();else tutStop();
 if(ch&&!L.daily)later(1,()=>note('Тімлід',_t`Випробування «${ch.name}»: ${ch.d} Нагорода — медаль.`,null,9000));
 mapTips();
 if(retro.length&&!L.daily){const r=RETRO.find(x=>x.id===retro[0]);later(1.5,()=>note('Тімлід',_t`Ретро-бонус: ${r.name}. ${r.d}`,null,9000))}
}
function stars(){return S.uptime>=90?3:S.uptime>=50?2:1}
function applyRetro(id){S.retro.push(id);S.m=buildMods(S.chal,S.retro);if(id==='cash')S.coffee+=120;if(id==='up')S.uptime+=15;renderShop();abilKey='#';hud()}
function retroChoices(){return [...RETRO].sort(()=>Math.random()-.5).slice(0,3)}
let retroSel=null,retroOpts=[];
function retroPick(endless){
 retroOpts=retroChoices();retroSel=null;
 modal(_t`<h1>Ретро <span>спринту</span></h1><p class="sub">Хвиля ${S.wave} закрита · обери один бонус до кінця овертайму</p>
 <div class="picks" id="picks">${retroOpts.map(r=>`<button data-r="${r.id}"><b>${esc(r.name)}</b>${esc(r.d)}</button>`).join('')}</div>
 <p class="keys">Уже взято: ${S.retro.length?S.retro.map(id=>RETRO.find(r=>r.id===id).name).join(', '):_t('нічого')}</p>`);
}
function shareBtn(){return _t('<button id="share">Поділитися</button>')}
let lastRes=null;
function statsHTML(){return _t`<div class="stats"><div><b>${Math.round(S.uptime)}%</b><small>uptime</small></div><div><b>${S.stats.kills}</b><small>закрито тікетів</small></div><div><b>${S.stats.tasks}</b><small>Jira-задач Done</small></div><div><b>${S.stats.spent}</b><small>кави випито</small></div></div>`}
function winAchievements(n){
 if(!S.stats.upg)unlockAch('noupg');if(!S.stats.leaks)unlockAch('flawless');if(document.body.classList.contains('comic'))unlockAch('comic');if(S.replaced)unlockAch('aifirst');
 if(n===5)unlockAch('ny');if(n===6)unlockAch('pm');if(n===7)unlockAch('front');if(LEVELS.every(l=>(P.stars[l.n]||0)>=3))unlockAch('stars');
 if(medals()>=1)unlockAch('chal1');if(medals()>=10)unlockAch('chal10');
}
function win(){
 S.state='won';hud();if(L.daily){dailyEnd(true);return}const st=stars(),n=L.n,chal=S.chal,last=LEVELS.length;
 let medal='';
 if(chal){P.med[n]=P.med[n]||[];if(!P.med[n].includes(chal)){P.med[n].push(chal);medal=_t`<p class="quote">Медаль за випробування «${esc(CHAL.find(c=>c.id===chal).name)}» отримано! +1 бал досвіду для перків.</p>`}}
 else P.stars[n]=Math.max(P.stars[n]||0,st);
 P.unl=Math.max(P.unl,Math.min(last,n+1));P.cur=Math.min(last,n+1);saveP();
 winAchievements(n);
 const starStr=chal?_t('випробування пройдено'):'★'.repeat(st)+'☆'.repeat(3-st);
 lastRes={title:L.n+'. '+L.title,line:chal?_t('Випробування: ')+CHAL.find(c=>c.id===chal).name:starStr,big:Math.round(S.uptime)+'% uptime',stats:[[S.stats.kills,_t('тікетів закрито')],[S.stats.tasks,_t('Jira-задач')],[S.stats.spent,_t('кави випито')]]};
 if(L.ending&&!chal){retroOpts=[];later(2.5,()=>{inGame=false;cutscene(L,true,()=>{
  const nx=LEVELS[n];
  if(n===5)modal(_t`<h1>З Новим <span>роком!</span></h1><p class="sub">Усі 5 релізів задеплоєно · ${starStr}</p>
  <p>Північний Полюс оцифровано, подарунки летять, а GrinchGPT тепер працює AI-асистентом. З code review. Без доступу до продакшну.</p>${statsHTML()}
  <p><b>Відкрито:</b> бонусна Глава 6 «Постмортем» і нескінченний режим «Овертайм 31.12». А ще випробування для пройдених глав і перки в меню.</p>
  <div class="btns"><button class="hot" id="next">Глава 6: Постмортем</button><button id="toEndless">Овертайм</button>${shareBtn()}<button id="toMenu2">Меню</button></div>`);
  else if(n===6)modal(_t`<h1>Постмортем <span>закрито</span></h1><p class="sub">Реліз 6.0 · ${starStr}</p>
  <p>Форк GrinchGPT помирився з оригіналом, тех. борг перенесено в беклог, стажера взяли в штат. Тепер точно свята.</p>${statsHTML()}
  <p><b>Відкрито:</b> бонусна Глава 7 «${esc(nx.title)}». ${esc(nx.desc)}</p>
  <div class="btns"><button class="hot" id="next">Глава 7: ${esc(nx.title)}</button><button id="toEndless">Овертайм</button>${shareBtn()}<button id="toMenu2">Меню</button></div>`);
  else modal(_t`<h1>Два фронти <span>закрито</span></h1><p class="sub">${L.rel} · ${starStr}</p>
  <p>Frontend і Backend отримали одну Jira на двох і тепер сперечаються лише про формат дат. Прод витримав обидва фланги.</p>${statsHTML()}
  <p class="keys">Зірки за всі глави: ${starSum()} з ${LEVELS.length*3}. Медалей: ${medals()} з ${LEVELS.length*CHAL.length}. Спробуй випробування і «Овертайм».</p>
  <div class="btns"><button class="hot" id="toEndless">Овертайм</button><button id="toSelect">Обрати рівень</button>${shareBtn()}<button id="toMenu2">Меню</button></div>`)})});return}
 const nx=LEVELS[n];
 later(2.5,()=>{
  retroOpts=nx&&!chal?retroChoices():[];retroSel=null;
  modal(_t`<h1>${L.rel} <span>${chal?_t('витримано'):_t('задеплоєно')}</span></h1><p class="sub">${L.date} · 23:59 · Глава ${n} пройдена · ${starStr}</p>
 ${L.win?`<p class="quote">GrinchGPT: ${quo(esc(L.win))}</p>`:''}${medal}${statsHTML()}
 ${retroOpts.length?_t`<p><b>Ретро:</b> обери бонус на наступну главу.</p><div class="picks" id="picks">${retroOpts.map(r=>`<button data-r="${r.id}"><b>${esc(r.name)}</b>${esc(r.d)}</button>`).join('')}</div>`:''}
 ${nx&&!chal?_t`<p><b>Далі, глава ${nx.n}: ${nx.title}.</b> ${esc(nx.desc)}</p>`:''}
 <div class="btns">${nx&&!chal?_t`<button class="hot" id="next">Далі: глава ${nx.n}</button>`:_t`<button class="hot" id="toSelect">Обрати рівень</button>`}<button id="again">Ще раз</button>${shareBtn()}<button id="toMenu2">Меню</button></div>`)});
}
function lose(){
 if(S.state==='lost')return;S.state='lost';clearIncident();S.marks.push('r');hud();
 if(L.daily){dailyEnd(false);return}
 if(L.endless){
  const done=S.wave-1,rec=done>=P.best;if(done>P.best)P.best=done;saveP();
  lastRes={title:_t('Овертайм 31.12'),line:_t`протримались до ${clockOf(Math.max(0,S.wave-1))} · ${dateOf(Math.max(0,S.wave-1))}`,big:done+_t(' хвиль'),stats:[[S.stats.kills,_t('тікетів закрито')],[P.best,_t('рекорд')],[S.retro.length,_t('ретро-бонусів')]]};
  later(1.2,()=>modal(_t`<h1>Овертайм <span>${rec&&done?_t('рекорд!'):_t('закінчено')}</span></h1><p class="sub">${dateOf(S.wave-1)} · ${clockOf(S.wave-1)} · пережито хвиль: ${done} · рекорд: ${P.best}</p>
  <p class="quote">GrinchGPT-бот: «Ви протрималися ${done} ${pl(done,[_t('хвилю'),_t('хвилі'),_t('хвиль')])}. Я — нескінченний. Ну, поки не вимкнуть світло.»</p>
  <div class="stats"><div><b>${done}</b><small>хвиль</small></div><div><b>${S.stats.kills}</b><small>закрито тікетів</small></div><div><b>${S.stats.tasks}</b><small>Jira-задач Done</small></div><div><b>${S.retro.length}</b><small>ретро-бонусів</small></div></div>
  <div class="btns"><button class="hot" id="again">Ще один овертайм</button>${shareBtn()}<button id="toMenu2">Меню</button></div>`));return}
 lastRes={title:(L.n?L.n+'. ':'')+L.title,line:_t('прод лежить · хвиля ')+S.wave+_t(' з ')+NW(),big:'0% uptime',stats:[[S.stats.kills,_t('тікетів закрито')],[S.stats.leaks,_t('інцидентів')],[S.stats.tasks,_t('Jira-задач')]]};
 later(1.2,()=>modal(_t`<h1>Прод <span style="color:var(--red)">лежить</span></h1><p class="sub">${L.n?_t('Глава ')+L.n:_t('Навчання')} · ${L.date} · ${clockOf(S.wave-1)} · хвиля ${S.wave} з ${NW()}</p>
 <p class="quote">GrinchGPT: «Хто деплоїть перед святами? Правильно, ніхто. Тепер і ви.»</p>
 <div class="stats"><div><b>${S.stats.kills}</b><small>закрито тікетів</small></div><div><b>${S.stats.tasks}</b><small>Jira-задач Done</small></div><div><b>${S.stats.leaks}</b><small>інцидентів</small></div></div>
 <p>Порада з постмортему: ${pick([_t('QA сповільнюють і бачать галюцинації, дизайнер б’є по площі, а AI-асистента краще не ставити останнім рубежем.'),_t('качайте кількох героїв до Senior, а не наймайте десятки джунів.'),_t('тімлід поруч з трьома розробниками — це +30–60% урону.'),_t('DevOps на повороті доріжки чистить натовпи хотфіксів.'),_t('не забувайте про здібності над командою: Регрес і Rollback рятують у критичний момент.'),_t('спробуй інший пріоритет цілі: «Найсильніший» для Senior-ів проти товстих ворогів.')])}</p>
 <div class="btns"><button class="hot" id="again">Відкотитись і спробувати ще</button>${shareBtn()}<button id="toMenu2">Меню</button></div>`));
}
function modal(html){$('mc').innerHTML=html;$('modal').hidden=false;$('modal').querySelector('button')?.focus()}
$('modal').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const id=b.id;
 if(b.dataset.r){
  if(S&&L.endless&&S.state!=='lost'){$('modal').hidden=true;applyRetro(b.dataset.r);const r=RETRO.find(x=>x.id===b.dataset.r);floatText(_t('Ретро: ')+r.name,'#8be04e',tree.position.clone().add(new V3(0,4.2,0)),.32,2.2);return}
  retroSel=b.dataset.r;document.querySelectorAll('#picks button').forEach(x=>x.classList.toggle('on',x===b));return}
 if(b.dataset.chal!=null){$('modal').hidden=true;playChapter(+b.dataset.n,b.dataset.chal||null);return}
 if(id==='again'){$('modal').hidden=true;startLevel(L.n,runChal)}
 if(id==='next'){$('modal').hidden=true;const nn=L.n+1;if(retroOpts.length)P.retro={n:nn,id:retroSel||retroOpts[0].id};saveP();playChapter(nn)}
 if(id==='toMenu2'||id==='mcClose'){$('modal').hidden=true;if(id==='toMenu2'){inGame=false;showMenu()}}
 if(id==='toSelect'){$('modal').hidden=true;inGame=false;showMenu(true)}
 if(id==='toEndless'){$('modal').hidden=true;playChapter(-1)}
 if(id==='share')shareResult(b);
 if(id==='copyDay')copyDaily(b);
});

/* ---------- share card ---------- */
function shareResult(btn){
 if(!lastRes)return;const c=document.createElement('canvas');c.width=1200;c.height=630;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,1200,630);g.addColorStop(0,getComputedStyle(document.body).getPropertyValue('--sky1')||'#3a1f63');g.addColorStop(1,'#0c0718');x.fillStyle=g;x.fillRect(0,0,1200,630);
 for(let i=0;i<90;i++){x.fillStyle=`rgba(255,255,255,${Math.random()*.6})`;x.beginPath();x.arc(Math.random()*1200,Math.random()*630,Math.random()*3+1,0,7);x.fill()}
 x.fillStyle='#fff';x.font='900 64px Unbounded';x.fillText('Jingle',70,120);x.fillStyle='#8be04e';x.fillText('Bugs',70+x.measureText('Jingle ').width,120);
 x.fillStyle='#ffcc4d';x.font='700 36px Rubik';x.fillText(lastRes.title,70,200);
 x.fillStyle='#b8acd8';x.font='500 30px Rubik';x.fillText(lastRes.line,70,248);
 x.fillStyle='#fff';x.font='900 110px Unbounded';x.fillText(lastRes.big,70,390);
 lastRes.stats.forEach(([v,l],i)=>{const X=70+i*360;x.fillStyle='rgba(255,255,255,.08)';x.fillRect(X,450,330,120);x.fillStyle='#fff';x.font='800 48px Rubik';x.fillText(String(v),X+24,510);x.fillStyle='#b8acd8';x.font='500 24px Rubik';x.fillText(l,X+24,550)});
 x.fillStyle='#8be04e';x.font='800 26px Rubik';x.textAlign='right';x.fillText(_t('Тримаємо прод від GrinchGPT'),1130,120);
 c.toBlob(async blob=>{
  const f=new File([blob],'jingle-bugs.png',{type:'image/png'}),text=`Jingle Bugs · ${lastRes.title} · ${lastRes.big}`;
  try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f],text});return}}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='jingle-bugs.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  if(btn)btn.textContent=_t('Картинку збережено');
 },'image/png');
}

/* ---------- achievements ---------- */
function unlockAch(id){if(P.ach[id])return;const a=ACH.find(x=>x.id===id);if(!a)return;P.ach[id]=Date.now();saveP();
 if(inGame)note('Досягнення',_t`${a.name} — ${a.d} +1 бал досвіду.`,null,8000);beep([784,988,1319],.08,'triangle',.05)}

