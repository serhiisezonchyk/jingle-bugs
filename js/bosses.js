/* Jingle Bugs · elite enemies and boss skills */
/* =========================================================
   ELITES: a rare, mild twist on a regular enemy
   ========================================================= */
const ELITE={
 crit:{name:_t('Критичний'),color:0xff4d5e,css:'#ff8a94',hp:1.5,d:_t('на 50% більше здоров’я')},
 urgent:{name:_t('Терміновий'),color:0xffcc4d,css:'#ffcc4d',spd:1.25,d:_t('на 25% швидший')},
 blank:{name:_t('Без опису'),color:0xb8acd8,css:'#d8d0f0',d:_t('не видно, скільки здоров’я лишилось')}
};
const ELITE_RW=1.75;
/* 0–2 per wave from wave 2 on; the release of the day takes them from its seed */
function markElites(q){
 if(L.n===0||S.wave<2)return;
 const roll=()=>{const r=Math.random(),n=r<.35?0:r<.85?1:2,pool=q.filter(x=>!ET[x.type].boss);shuffle(pool).slice(0,n).forEach(x=>x.el=pick(Object.keys(ELITE)))};
 L.daily?withSeed(`elite-${L.key}-${S.wave}`,roll):roll();
}
function makeElite(e,id){
 const X=ELITE[id];e.elite=id;e.hp=e.max=e.max0=Math.round(e.max*(X.hp||1));e.spd=X.spd||1;
 const r=new THREE.Mesh(new THREE.RingGeometry(.4,.5,28),new THREE.MeshBasicMaterial({color:X.color,transparent:true,depthWrite:false,side:THREE.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.y=.06;e.g.add(r);
 const l=label(X.name,X.css,.2);l.position.y=e.T.h+.45;e.g.add(l);
 if(!P.seen['x:elite']){P.seen['x:elite']=1;saveP();note('Тімлід',_t('Бачиш ворога з кольоровим колом і підписом? Це особливий тікет: трохи міцніший, швидший або без опису. Зате кави за нього майже вдвічі більше.'),null,10000)}
}

/* =========================================================
   BOSS SKILLS: every boss has its own, and each one can be answered
   ========================================================= */
/* cd: seconds between uses, cast: wind-up, tip: shown the first time */
const SKILL={
 purge:{name:'sudo rm -rf',cd:12,tip:_t('GrinchGPT v0.1 видаляє героїв. Клікни по герою з червоною міткою, поки не вийшов час, — і він лишиться в репозиторії.')},
 fakes:{name:_t('Галюцинація'),cd:13,tip:_t('Два з трьох — фейки. Шкоди від них немає, але герої витрачають на них постріли. Поруч із QA фейки розсипаються.')},
 shield:{name:_t('Легасі-броня'),cd:14,tip:_t('Броня Моноліта ламається від кількості влучань, а не від урону. Допомагають швидкі: Dev, стажер, «Хакатон».')},
 standup:{name:_t('Стендап'),cd:10,cast:3,tip:_t('Скрам-майстер збирає стендап. Завдай йому багато урону за 3 секунди — і стендап скасують. Інакше герої поруч заснуть.')},
 adapt:{name:_t('Донавчання'),cd:9,tip:_t('AGI вчиться на ваших атаках: герої того типу, що б’є найсильніше, завдають йому менше урону. Рятує різноманітна команда.')},
 offer:{name:_t('Офер'),cd:13,tip:_t('Форк надсилає героям офери. Клікни по обох, поки вони не пішли на співбесіду.')},
 swap:{name:_t('Балансувальник'),cd:14,cast:2,tip:_t('Frontend і Backend міняються місцями. Тримайте обидва фланги однаково міцними.')},
 limit:{name:'Rate limit',cd:12,cast:1.8,tip:_t('Backend обмежує запити: герої поруч із ним 4 секунди стріляють повільніше. Бийте його здалеку.')}
};
/* click-to-answer skills reuse the incident bar and markers */
const BINC={
 purge:{name:'sudo rm -rf',hint:_t('клікни по герою, щоб його врятувати'),n:1,sec:5,ok:_t('Героя відновлено з бекапу'),
  miss:t=>{t.stun=Math.max(t.stun,7);floatText(_t('видалено'),'#ff4d5e',t.pos.clone().add(new V3(0,1.7,0)),.28,2)}},
 offer:{name:_t('Офер від Форка'),hint:_t('клікни по героях, щоб лишились'),n:2,sec:6,ok:_t('Команда лишається'),
  miss:t=>{t.stun=Math.max(t.stun,5);floatText(_t('на співбесіді'),'#7dd3fc',t.pos.clone().add(new V3(0,1.7,0)),.26,2)}}
};
const incDef=k=>INC[k]||BINC[k];
function startBossMarks(kind,e){
 if(S.inc)return false;const D=BINC[kind],seen=towers.filter(t=>t.stun<=0&&clickable([t.gx,t.gy]));
 const vs=(kind==='purge'?seen.sort((a,b)=>b.spent-a.spent).slice(0,3):seen),pickd=shuffle(vs).slice(0,D.n);if(!pickd.length)return false;
 S.inc={kind,boss:e,left:D.sec,sec:D.sec,marks:pickd.map(t=>{
  const g=new THREE.Group(),r=new THREE.Mesh(new THREE.RingGeometry(.5,.64,32),new THREE.MeshBasicMaterial({color:0xff4d5e,transparent:true,depthTest:false}));r.rotation.x=-Math.PI/2;r.position.y=.06;r.renderOrder=6;g.add(r);g.userData.ring=r;
  const l=label(kind==='purge'?'rm -rf':_t('офер'),'#ff8a94',.28);l.position.y=1.8;g.add(l);g.position.copy(t.pos);world.add(g);return{g,gx:t.gx,gy:t.gy,hits:1,t}})};
 beep([330,262,330,262],.1,'square',.045);incUI();return true;
}
/* a status label over the boss: what it is doing right now */
function setTag(e,text,color='#ffcc4d'){
 if(e.tagT===text)return;e.tagT=text;if(e.tag){e.g.remove(e.tag);e.tag.material.dispose();e.tag=null}
 if(text){e.tag=label(text,color,.3);e.tag.position.y=(e.T.h+1.15)/(e.T.scale||1);e.g.add(e.tag)}
}
function spawnFakes(e){
 const at=[e.d,Math.max(0,e.d-1.6),Math.min(paths[e.pi].len-3,e.d+1.6)],ord=shuffle([0,1,2]);
 e.d=Math.max(0,at[ord[0]]);
 for(const i of ord.slice(1)){const f=spawn('fake',Math.max(0,at[i]),e.pi);f.fadeT=1.4}
 pulse(e.g.position,2,0xc4b5fd);
}
const dropFakes=()=>[...enemies].filter(x=>x.T.fake).forEach(popFake);
function popFake(f){if(!f.alive)return;burst(f.g.position.clone().add(new V3(0,1,0)),0xc4b5fd,12);floatText(_t('фейк'),'#c4b5fd',f.g.position.clone().add(new V3(0,1.6,0)),.28,1.2);removeEnemy(f)}
function tickFake(e,dt){e.g.position.y=.35+Math.sin(e.ph*.6)*.18;if(revealed(e)&&(e.fadeT-=dt)<=0)popFake(e)}
function bossSkill(e,dt){
 const id=e.T.skill;if(!id)return;const K=SKILL[id];
 if(e.castT>0){
  e.castT-=dt;
  if(id==='standup'){
   if(e.castDmg>=e.max*.035){e.castT=0;setTag(e,'');banner(_t('Стендап скасовано'),_t('можна було листом'));floatText(_t('Блокер!'),'#8be04e',e.g.position.clone().add(new V3(0,e.T.h+.4,0)),.34,1.6);beep([660,880],.08,'triangle',.05);return}
   if(e.castT<=0){setTag(e,'');stunNear(e.g.position,2.6,2.5,_t('на стендапі'));pulse(e.g.position,2.6,0xffcc4d)}
  }
  if(id==='swap'&&e.castT<=0){const o=twinOf(e);setTag(e,'');if(o){setTag(o,'');[e.pi,o.pi]=[o.pi,e.pi];[e.d,o.d]=[o.d,e.d];for(const x of[e,o]){pathAt(x.pi,x.d,x.g.position);pulse(x.g.position,1.8,0x7de3ff)}beep([900,500,900],.07,'sine',.05)}}
  if(id==='limit'&&e.castT<=0){setTag(e,'');pulse(e.g.position,2.8,0x7dd3fc);for(const t of towers)if(Math.hypot(t.pos.x-e.g.position.x,t.pos.z-e.g.position.z)<=2.8){t.lim=4;floatText('429','#7dd3fc',t.pos.clone().add(new V3(0,1.7,0)),.26,1.4)}}
  return;
 }
 if(e.shield>0){e.shT-=dt;if(e.shT<=0)e.shield=0;setTag(e,e.shield>0?_t('броня ')+e.shield:'','#d8cfb4');if(!e.shield)e.skT=Math.max(e.skT,6);return}
 e.skT-=dt*(e.enraged?1.2:1);if(e.skT>0)return;e.skT=K.cd;
 let used=true;
 if(BINC[id])used=startBossMarks(id,e);
 if(id==='fakes')spawnFakes(e);
 if(id==='shield'){e.shield=12+towers.length*2;e.shT=7;setTag(e,_t('броня ')+e.shield,'#d8cfb4')}
 if(id==='standup'){e.castT=K.cast;e.castDmg=0;setTag(e,_t('збирає стендап…'));pulse(e.g.position,2.6,0xffcc4d)}
 if(id==='adapt'){const m=e.dmgBy||{},top=Object.keys(m).sort((a,b)=>m[b]-m[a])[0];e.dmgBy={};used=!!top;e.adapt=top||null;if(top){setTag(e,_t('стійкий до: ')+TT[top].name,'#7de3ff');pulse(e.g.position,1.6,0x7de3ff)}}
 if(id==='swap'){used=!!twinOf(e);if(used){e.castT=K.cast;setTag(e,_t('міняється…'),'#7de3ff');setTag(twinOf(e),_t('міняється…'),'#7de3ff')}}
 if(id==='limit'){e.castT=K.cast;setTag(e,'rate limit…','#7dd3fc');pulse(e.g.position,2.8,0x7dd3fc)}
 if(!used){e.skT=3;return}
 if(!BINC[id]&&id!=='adapt')banner(K.name,'');
 if(!P.seen['b:'+id]){P.seen['b:'+id]=1;saveP();note('Тімлід',K.tip,null,11000)}
}
/* damage filter: returns what is left after the boss's current defence */
function bossGuard(e,amt,t){
 if(e.shield>0){e.shield--;if(e.shield<=0){setTag(e,'');banner(_t('Броню зламано'),_t('бийте, поки відкритий'));beep([200,400,700],.06,'square',.04);e.skT=Math.max(e.skT,9)}return 0}
 if(t&&e.T.skill==='adapt'){e.dmgBy=e.dmgBy||{};e.dmgBy[t.type]=(e.dmgBy[t.type]||0)+amt;if(e.adapt===t.type)amt*=.45}
 if(e.castT>0)e.castDmg=(e.castDmg||0)+amt;
 return amt;
}
