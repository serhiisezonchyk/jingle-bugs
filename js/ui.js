/* Jingle Bugs · HUD, shop, selection, abilities, toasts, Jira tasks, notifications, fx */
/* =========================================================
   HUD / SHOP / SELECTION
   ========================================================= */
const NW=()=>L.endless?Infinity:L.waves.length;
const clockOf=i=>{if(!L.endless)return L.clock[Math.max(0,Math.min(i,L.clock.length-1))];const m=23*60+i*5,h=Math.floor(m/60)%24;return String(h).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const dateOf=i=>L.endless&&23*60+i*5>=24*60?'01.01':L.date;
function hud(){
 if(!S)return;
 $('wave').textContent=L.endless?String(S.wave):`${S.wave}/${NW()}`;
 $('clock').textContent=S.state==='won'?'23:59':clockOf(Math.max(0,S.wave-1));$('date').textContent=dateOf(Math.max(0,S.wave-1));
 $('coffee').textContent=Math.floor(S.coffee);
 $('up').textContent=Math.max(0,Math.round(S.uptime))+'%';
 const u=$('upbar');u.style.width=clamp(S.uptime,0,100)+'%';u.style.background=S.uptime>60?'var(--gr)':S.uptime>30?'var(--gold)':'var(--red)';
 cdUI();
 document.querySelectorAll('.tw').forEach(b=>{b.disabled=S.coffee<costOf(b.dataset.t);b.classList.toggle('on',shopSel===b.dataset.t);const em=b.querySelector('em');if(em)em.textContent=costOf(b.dataset.t)});
 renderAbil();
 if(sel)renderSel();
}
function cdUI(){
 const go=$('go'),k=$('nxK'),v=$('nxV'),box=v.parentNode,counting=S.state==='build'&&S.cd!=null&&S.wave<NW();
 go.hidden=!counting;box.classList.toggle('soon',counting&&S.cd<=3);
 if(counting){const c=Math.max(0,Math.ceil(S.cd));k.textContent=(S.wave===NW()-1?_t('Фінальна хвиля'):_t('Хвиля ')+(S.wave+1))+_t(' через');v.textContent='0:'+String(c).padStart(2,'0');go.textContent=_t`Зараз +${earlyBonus()}`;box.title=_t('Далі: ')+preview(S.wave)}
 else if(S.state==='wave'){k.textContent=_t('Ворогів на карті');v.textContent=enemies.length+S.queue.length}
 else{k.textContent=_t('Хвилі');v.textContent='—'}
 const key=counting?'w'+S.wave:'';if($('nxp').dataset.k!==key){$('nxp').dataset.k=key;$('nxp').innerHTML=counting?previewChips(S.wave):''}
}
const earlyBonus=()=>Math.max(0,Math.floor(S.cd||0))*2;
function waveCount(i){ensureWave(i);const c={};L.waves[i].forEach(([t,n])=>c[t]=(c[t]||0)+n);return c}
function preview(i){return Object.entries(waveCount(i)).map(([t,n])=>ET[t].boss?_t('БОС ')+ET[t].name:`${n} ${pl(n,PLURAL[t])}`).join(', ')}
function previewChips(i){if(!thumbs)makeThumbs();return Object.entries(waveCount(i)).map(([t,n])=>`<span title="${esc(ET[t].boss?_t('БОС ')+ET[t].name:n+' '+pl(n,PLURAL[t]))}"${ET[t].boss?' class="bs"':''}><img src="${thumbs[t]||''}" alt="">${ET[t].boss?_t('БОС'):'×'+n}</span>`).join('')}
function renderShop(){const a=avail();$('shop').innerHTML=a.map(k=>{const t=TT[k];return`<button class="tw${a.length>6?' many':''}" data-t="${k}" title="${esc(t.desc)}"><span class="sw" data-k="${t.key}" style="background:${t.css}"></span><b>${t.name}<em>${costOf(k)}</em>${L.newT?.includes(k)?_t('<span class="nw">нове</span>'):''}</b><small>${t.desc}</small></button>`}).join('');shopEdges()}
/* fade the edges that still have cards behind them; a plain mouse wheel scrolls the row sideways */
function shopEdges(){const s=$('shop'),m=s.scrollWidth-s.clientWidth;s.classList.toggle('fl',s.scrollLeft>2);s.classList.toggle('fr',m-s.scrollLeft>2)}
$('shop').addEventListener('scroll',shopEdges,{passive:true});
$('shop').addEventListener('wheel',e=>{const s=$('shop');if(s.scrollWidth<=s.clientWidth||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;e.preventDefault();s.scrollLeft+=e.deltaY},{passive:false});
new ResizeObserver(()=>{document.documentElement.style.setProperty('--dock',$('dock').offsetHeight+'px');shopEdges();if(inGame)fit()}).observe($('dock'));
new ResizeObserver(()=>document.documentElement.style.setProperty('--hud',$('hud').offsetHeight+'px')).observe($('hud'));
$('shop').addEventListener('click',e=>{const b=e.target.closest('.tw');if(!b)return;pickShop(b.dataset.t)});
function pickShop(t){if(!S||S.state==='won'||S.state==='lost'||!avail().includes(t))return;shopSel=shopSel===t?null:t;if(shopSel)tutEv('pick:'+t);sel=null;$('sel').hidden=true;if(!shopSel){ghost.visible=false;hideRange()}hud()}
const upCost=(t,n)=>S.freeUpg?0:Math.round(n.cost*S.m.upg);
const refund=t=>t.fresh>0&&t.lv===0?t.spent:Math.floor(t.spent*S.m.sell);
const shoots=type=>!['lead','ops','po'].includes(type);
function renderSel(){
 const t=sel,T=TT[t.type],Lv=t.stats,ln=lvName(t.type,t.lv,t.br);
 let st;
 if(t.type==='lead')st=[_t`Бафф +${Math.round((Lv.buff-1)*100)}% до урону`,_t`Радіус ${Lv.range}`];
 else if(t.type==='po')st=[_t`+${Lv.inc} кави кожні ${Lv.every} с під час хвилі`];
 else{st=[_t`Урон ${Lv.dmg}`,_t`Радіус ${+t.rng.toFixed(2)}`,_t`Темп ${(1/Lv.rate).toFixed(1)}/с`];
  if(Lv.slow)st.push(_t`Сповільнення ${Math.round((1-Lv.slow)*100)}%`);if(Lv.splash)st.push(_t`Площа ${Lv.splash}`);if(Lv.hit)st.push(_t`Влучність ${Math.round(Lv.hit*100)}%`);if(t.type==='qa')st.push(_t('Бачить галюцинації'));if(Lv.see)st.push(_t('Бачить невидимих'));
  if(t.dm>1.001)st.push(_t`Бонуси +${Math.round((t.dm-1)*100)}%`);if(t.bean)st.push(_t('Кавова точка'))}
 if(t.type==='intern'&&t.lv===0)st.push(_t`Досвід ${t.kills}/${xpNeed(t)}`);
 const nx=t.lv<1?T.lv[t.lv+1]:null,brs=t.lv===1?T.br:null,noUp=S.chal==='jun';
 let up;
 if(noUp)up=_t('<button disabled>Апгрейди заборонені</button>');
 else if(nx){const c=upCost(t,nx);up=_t`<button id="upg" class="hot" ${S.coffee<c?'disabled':''}>До ${lvName(t.type,t.lv+1)} · ${c?c+_t(' кави'):_t('безкоштовно')}</button>`}
 else if(brs)up=_t('<button disabled>Обери спеціалізацію ↓</button>');
 else up=_t('<button disabled>Максимальний рівень</button>');
 const rf=refund(t);
 $('sel').innerHTML=_t`<h4>${T.name}<span>${esc(ln)} · ${t.type==='lead'?_t('менеджить'):t.type==='po'?_t('пріоритизує'):t.kills+_t(' закритих')}</span></h4>${t.lv===2?`<div class="br">${esc(T.br[t.br].d)}</div>`:''}<div class="st">${st.join(' · ')}</div>${(t.syn||[]).map(id=>`<div class="sy${SYN[id].bad?' bad':''}"><b>${esc(SYN[id].name)}.</b> ${esc(SYN[id].d)}</div>`).join('')}<q>«${esc(t.quote)}»</q>
 ${shoots(t.type)?_t`<button class="tm" id="tmode">Ціль: ${TM[t.tm]} <kbd>F</kbd></button>`:''}
 <div class="row">${up}<button id="sell">${t.fresh>0&&t.lv===0?_t('Скасувати найм'):_t('Звільнити')} +${rf}</button><button id="cls" aria-label="Закрити">✕</button></div>
 ${brs&&!noUp?`<div class="row2">${brs.map((b,i)=>{const c=upCost(t,b);return`<button data-br="${i}" ${S.coffee<c?'disabled':''}><b>${esc(b.n)} · ${c||'free'}</b>${esc(b.d)}</button>`}).join('')}</div>`:''}`;
}
$('sel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!sel)return;const id=b.id;if(id==='upg')upgrade(sel);if(id==='sell')sell(sel);if(id==='cls')deselect();if(id==='tmode')cycleTarget(sel);if(b.dataset.br!=null)upgrade(sel,+b.dataset.br)});
function cycleTarget(t){if(!shoots(t.type))return;t.tm=TMK[(TMK.indexOf(t.tm)+1)%TMK.length];floatText(_t('Ціль: ')+TM[t.tm].split(' (')[0],'#ffcc4d',t.pos.clone().add(new V3(0,1.6,0)),.24,1.2);renderSel()}
function deselect(){sel=null;$('sel').hidden=true;hideRange()}

/* ---------- abilities ---------- */
const abilTypes=()=>L.n===0?[]:avail().filter(k=>ABIL[k]&&towers.some(t=>t.type===k));
let abilKey='#';
function renderAbil(){
 if(!S)return;const ks=abilTypes(),key=ks.map(k=>k+(towers.some(t=>t.type===k)?1:0)+(Math.ceil(S.ab[k]||0)>0?'c':'')).join();
 if(key!==abilKey){abilKey=key;$('abil').innerHTML=ks.map(k=>{const A=ABIL[k];return`<button data-a="${k}" title="${esc(A.d)}"><b>${A.name}<kbd>${A.k}</kbd></b><small>${TT[k].name}</small><i></i></button>`}).join('')}
 $('abil').querySelectorAll('button').forEach(b=>{const k=b.dataset.a,cd=S.ab[k]||0,has=towers.some(t=>t.type===k);b.disabled=!has||cd>0||S.state==='won'||S.state==='lost';b.classList.toggle('rdy',has&&cd<=0);
  b.querySelector('i').style.width=cd>0?(100-cd/(ABIL[k].cd*S.m.cd)*100)+'%':'0';b.querySelector('small').textContent=!has?_t('немає ')+TT[k].name:cd>0?Math.ceil(cd)+_t(' с'):TT[k].name})
}
$('abil').addEventListener('click',e=>{const b=e.target.closest('button');if(b)useAbil(b.dataset.a)});
function abilPow(k){return 1+.4*Math.max(0,...towers.filter(t=>t.type===k).map(t=>t.lv))}
function useAbil(k){
 if(!S||!ABIL[k]||!abilTypes().includes(k)||(S.ab[k]||0)>0||S.state==='won'||S.state==='lost')return;
 const own=towers.filter(t=>t.type===k);if(!own.length)return;
 const A=ABIL[k],p=abilPow(k),live=enemies.filter(e=>e.alive);
 S.ab[k]=A.cd*S.m.cd;
 if(k==='dev'){S.hack=6;own.concat(towers.filter(t=>t.type==='intern')).forEach(t=>floatText(_t('хакатон!'),'#60a5fa',t.pos.clone().add(new V3(0,1.7,0)),.24,1.4));beep([523,659,784,1046],.05,'square',.03)}
 if(k==='qa'){S.regress=4;live.forEach(e=>{if(!e.T.boss){e.slow=Math.min(e.slow,.3);e.slowT=Math.max(e.slowT,4)}});banner(_t('Регрес'),_t('усі вороги під мікроскопом'));beep([900,700,900,700],.06,'triangle',.04)}
 if(k==='des'){live.forEach(e=>{if(!e.hidden){burst(e.g.position.clone().add(new V3(0,.4,0)),0xff5fb8,4);damage(e,60*p,null)}});banner(_t('Редизайн'),_t('тепер усе рожеве'));beep([300,500,800],.07,'sine',.05)}
 if(k==='ai'){const ok=Math.random()<.78,tg=[...live].sort(()=>Math.random()-.5).slice(0,6);tg.forEach(e=>{const pos=e.g.position.clone().add(new V3(0,1,0));if(ok){burst(pos,0xc4b5fd,6);damage(e,130*p,null)}else{e.hp=Math.min(e.max,e.hp+60);floatText(_t('Ви абсолютно праві!'),'#c4b5fd',pos,.24)}});
  banner(ok?_t('Фікс згенеровано'):_t('Ой'),'AI '+(ok?_t('влучив'):_t('згалюцинував')));beep(ok?[700,900,1200]:[700,500,300],.06,'sawtooth',.03)}
 if(k==='lead'){S.ot=8;banner(_t('Овертайм!'),_t('+50% урону всій команді'));beep([440,554,659],.08,'triangle',.05)}
 if(k==='ops'){live.forEach(e=>{e.d=Math.max(0,e.d-(e.T.boss?1:2.6*p))});pulse(tree.position,4,0xf97316);banner('Rollback',_t('вороги відкочені назад'));beep([200,150,300],.1,'sawtooth',.04)}
 if(k==='po'){const c=Math.round(40*p);S.coffee+=c;floatText(_t`Бюджет на спринт · +${c} кави`,'#ffcc4d',tree.position.clone().add(new V3(0,3.6,0)),.32,1.8);beep([880,1100],.07,'triangle',.05)}
 if(k==='sec'){live.forEach(e=>{if(!e.T.boss){e.slow=.02;e.slowT=Math.max(e.slowT,2.5)}});banner(_t('Блок IP'),_t('весь трафік GrinchGPT зупинено'));beep([1500,300],.08,'square',.03)}
 if(!P.tot.abil.includes(k)){P.tot.abil.push(k);if(P.tot.abil.length>=6)unlockAch('abil');saveP()}
 abilKey='#';emit('abil',{type:k});
}

/* ---------- toasts ---------- */
const WHO={PM:'#e76f00',CEO:'#b8860b',HR:'#d6336c',DevOps:'#c2410c',CTO:'#1e5fb4','Маркетинг':'#c2185b','Бухгалтерія':'#5d6b7a','Мама':'#e05555',GrinchGPT:'#4c9a1a',Copilot:'#6a5acd',Security:'#8a1c1c',Jira:'#2563eb','Клієнт':'#7b5e2a','Дизайн-лід':'#d946ef','AI-євангеліст':'#7c3aed','Тімлід':'#0f766e','Санта':'#c81e3a','Ельф Остап':'#15803d','Форк GrinchGPT':'#8a6a3a','Стажер':'#65a30d','Product Owner':'#16a34a','Досягнення':'#b8860b','Рудольф':'#a0522d',Frontend:'#2b86ad',Backend:'#4b5b69'};
for(const k of Object.keys(WHO))WHO[_t(k)]=WHO[k];
const ini=from=>from.replace(/[^A-Za-zА-Яа-яІіЇїЄєҐґ ]/g,'').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()||'?';
function note(from,text,actions,ttl){
 ding();
 const el=document.createElement('div');el.className='ts';
 el.innerHTML=_t`<span class="av" style="background:${WHO[from]||'#555'}">${esc(ini(_t(from)))}</span><span class="who">${esc(_t(from))}<small>щойно</small></span><p>${esc(text)}</p>${actions?`<div class="acts">${actions.map((a,i)=>`<button data-i="${i}">${esc(a[0])}</button>`).join('')}</div>`:''}`;
 const bx=$('toasts');bx.prepend(el);
 while(bx.children.length>4)bx.lastChild.remove();
 let done=false;const close=()=>{if(done)return;done=true;el.classList.add('out');setTimeout(()=>el.remove(),300)};
 if(actions)el.querySelector('.acts').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||done)return;close();actions[+b.dataset.i][1]?.()});
 setTimeout(()=>{if(!done&&actions&&inGame&&S.state!=='won'&&S.state!=='lost'){const d=actions.find(a=>a[2]);d?.[1]?.()}close()},ttl||(actions?18000:7000));
}

/* =========================================================
   TASKS
   ========================================================= */
const nearTree=t=>Math.hypot(t.g.position.x-tree.position.x,t.g.position.z-tree.position.z)<3.2;
const killOf=ty=>(e,d)=>e==='kill'&&d.type===ty?1:0;
const TASKS={
 hire:{title:_t('Найняти першого Dev-а'),goal:1,reward:20,on:(e,d)=>e==='place'&&d.type==='dev'?1:0},
 bugs:{title:_t('Пофіксити 30 багів'),goal:30,reward:50,on:killOf('bug')},
 senior:{title:_t('Виростити Senior-а (2 апгрейди)'),goal:1,reward:60,on:(e,d)=>e==='upgrade'&&d.lv===2?1:0},
 clean:{title:_t('Провести хвилю без жодного інциденту на PROD'),goal:1,reward:70,on:(e,d)=>e==='waveEnd'&&!d.leak?1:0},
 aitree:{title:_t('Впровадити AI в ялинку: постав AI-асистента біля PROD'),goal:1,reward:70,on:e=>/place|init/.test(e)&&towers.some(t=>t.type==='ai'&&nearTree(t))?{set:1}:0},
 meets:{title:_t('Скасувати 5 мітингів, які можна було листом'),goal:5,reward:45,on:killOf('meet')},
 ai3:{title:_t('AI у кожен процес: 3 AI-асистенти одночасно'),goal:3,reward:80,on:e=>/place|sell|init|replace/.test(e)?{set:towers.filter(t=>t.type==='ai').length}:0},
 legacy:{title:_t('Видалити легасі: звільни будь-кого'),goal:1,reward:25,on:e=>e==='sell'?1:0},
 halluc:{title:_t('Спростувати 12 галюцинацій'),goal:12,reward:60,on:killOf('halluc')},
 legacyK:{title:_t('Відрефакторити 6 шматків легасі'),goal:6,reward:70,on:killOf('legacy')},
 lead:{title:_t('Призначити тімліда'),goal:1,reward:30,on:(e,d)=>e==='place'&&d.type==='lead'?1:0},
 ops:{title:_t('Найняти DevOps-а'),goal:1,reward:30,on:(e,d)=>e==='place'&&d.type==='ops'?1:0},
 hotfixK:{title:_t('Відкотити 20 хотфіксів'),goal:20,reward:60,on:killOf('hotfix')},
 seniors:{title:_t('Три Senior-и в команді одночасно'),goal:3,reward:90,on:e=>/upgrade|sell|init/.test(e)?{set:towers.filter(t=>t.lv===2).length}:0},
 kills:{title:_t('Закрити 150 тікетів за ніч'),goal:150,reward:100,on:e=>e==='kill'?1:0},
 po:{title:_t('Найняти Product Owner-а'),goal:1,reward:30,on:(e,d)=>e==='place'&&d.type==='po'?1:0},
 mergeK:{title:_t('Розрезолвити 25 merge-конфліктів'),goal:25,reward:80,on:killOf('merge')},
 bossK:{title:_t('Повалити боса в овертаймі'),goal:1,reward:150,on:(e,d)=>e==='kill'&&d.T.boss?1:0},
 abilK:{title:_t('Використати 5 здібностей'),goal:5,reward:60,on:e=>e==='abil'?1:0},
 fronts:{title:_t('Тримати два фронти: по 3 герої зліва і справа від PROD'),goal:6,reward:60,on:e=>/place|sell|init/.test(e)?{set:Math.min(3,towers.filter(t=>t.gx<W/2).length)+Math.min(3,towers.filter(t=>t.gx>=W/2).length)}:0},
 debtK:{title:_t('Погасити 6 тех. боргів'),goal:6,reward:90,on:killOf('debt')},
 tutDes:{title:_t('Найняти дизайнера'),goal:1,reward:40,on:(e,d)=>(e==='place'||e==='init')&&towers.some(t=>t.type==='des')?{set:1}:0}
};
function addTask(id){if(!TASKS[id]||tasks.some(t=>t.id===id))return;const t={id,...TASKS[id],key:(L.endless?'OT-':L.daily?'DAY-':'XMAS-')+(taskSeq++),p:0,done:false,fresh:true};tasks.push(t);emitOne(t,'init',{});renderTasks();
 if(innerWidth<=900)$('jt').textContent=_t('Задачі · нова!')}
function emitOne(t,e,d){if(t.done)return;const r=t.on(e,d);if(!r)return;t.p=typeof r==='object'?r.set:t.p+r;if(t.p>=t.goal){t.p=t.goal;t.done=true;S.coffee+=t.reward;S.stats.tasks++;floatText(_t`${t.key} Done · +${t.reward} кави`,'#8be04e',tree.position.clone().add(new V3(0,3.4,0)),.36,2.2);beep([660,880,1100],.08,'triangle',.05)}}
function emit(e,d){tasks.forEach(t=>emitOne(t,e,d));renderTasks();hud()}
function renderTasks(){
 const open=tasks.filter(t=>!t.done),done=tasks.filter(t=>t.done);
 $('tasks').innerHTML=[...open,...done].map(t=>`<div class="tk${t.done?' done':''}${t.fresh?' new':''}"><span class="key">${t.key}</span><span class="rw">+${t.reward}</span><p>${esc(t.title)}</p><i><u style="width:${t.p/t.goal*100}%"></u></i></div>`).join('');
 tasks.forEach(t=>t.fresh=false);
 $('jc').textContent=`${done.length}/${tasks.length}`;
}
$('jt').addEventListener('click',()=>{$('jira').classList.toggle('open');$('jt').textContent=_t('Задачі')});

/* =========================================================
   NOTIFICATIONS CONTENT
   ========================================================= */
const JOKES=[
 ['Jira',_t('Вам призначено задачу «Зробити, щоб працювало». Естімейт: 0.5 SP.')],
 ['DevOps',_t('Хто чіпав прод? Питаю для звіту. І для себе.')],
 ['Security',_t('Хтось закомітив пароль grinch123. Дуже надійний, до речі.')],
 ['Copilot',_t('Я згенерував 400 тестів. Усі перевіряють, що true === true. Покриття 100%!')],
 ['Клієнт',_t('А можна ялинку синю? Ні, як була. Хоча… давайте обидва варіанти до ранку.')],
 ['Мама',_t('Ти вже вечеряв(-ла)? Олів’є сам себе не з’їсть.')],
 ['GrinchGPT',_t('Я переписав вашу документацію. Тепер вона римується.')],
 ['GrinchGPT',_t('Я навчався на ваших коментарях у коді. Мені шкода. Вам теж має бути.')],
 ['PM',_t('Клієнт просить «трішки AI» у кнопку «Скасувати». Це ж швидко?')],
 ['DevOps',_t('Кавоварка тепер теж у Kubernetes. Вона в CrashLoopBackOff.')],
 ['Дизайн-лід',_t('Цей сніг недостатньо сніжний. Можна більше снігу? І щоб без градієнта.')],
 ['CEO',_t('Ми тепер AI-first компанія. Що це означає — розберемося у Q3.')],
 ['Jira',_t('Задачу «Пофіксити баг» перенесено у спринт «Колись».')],
 ['HR',_t('Нагадуємо заповнити форму відпустки на 2027 рік. Дедлайн — 23:59.')],
 ['Copilot',_t('Ось виправлений код: // TODO: виправити')],
 ['GrinchGPT',_t('Ваш PR відхилено. Причина: «вайб не той».')],
 ['Санта',_t('Ельфи питають, чи можна AI-помічнику дати вихідний на Різдво.')],
 ['Ельф Остап',_t('У нас знову впав принтер. Ні, це не GrinchGPT. Це просто принтер.')],
 ['Клієнт',_t('Ми тут подумали: а давайте все на блокчейні? Ні? Ну гаразд.')],
 ['Security',_t('Нагадуємо: «12345» — це не пароль, це естімейт.')],
 ['Jira',_t('Статус задачі змінено: «In Progress» → «In Progress (чесно)».')],
 ['Jira',_t('Ви згадані в 37 коментарях. Усі вони: «+1».')],
 ['DevOps',_t('Прод стабільний. Не дихайте на нього.')],
 ['DevOps',_t('Перезапустив сервер. Не допомогло. Перезапустив себе. Теж ні.')],
 ['DevOps',_t('Логи заповнили диск. Логи про те, що диск заповнюється.')],
 ['Security',_t('Хтось вставив ключ AWS у святкову листівку. Красиво, але ні.')],
 ['Security',_t('Фішинг-тест: 9 із 10 співробітників хочуть «безкоштовний олів’є». Я теж.')],
 ['Copilot',_t('Я перейменував усі змінні на x1…x400. Тепер код читається як поезія.')],
 ['Copilot',_t('Ваш запит схожий на інший запит. Ось відповідь на інший запит.')],
 ['Copilot',_t('Згенерував README. Там 3 сторінки про те, як мені було приємно це писати.')],
 ['Клієнт',_t('Ми не змінювали вимоги. Ми їх уточнили. Повністю.')],
 ['Клієнт',_t('Ваш сайт не працює. Скріншот надіслати не можу, бо він не працює.')],
 ['Клієнт',_t('Можна зробити як у Apple, але дешевше і до понеділка?')],
 ['Клієнт',_t('Мій племінник каже, що це робиться за вечір. Він у 9 класі, шарить.')],
 ['Клієнт',_t('Бюджет обговоримо потім. Спочатку покажіть готовий продукт.')],
 ['Клієнт',_t('Не бачу змін. Ви точно натиснули «Зберегти»? Я в Internet Explorer.')],
 ['Клієнт',_t('Логотип має «пульсувати енергією», але спокійно. Як ялинка, але стартап.')],
 ['Клієнт',_t('Ми вирішили повернути першу версію. Ту, яку ви видалили в березні.')],
 ['Клієнт',_t('Терміново! Відповідь потрібна сьогодні. Я у відпустці до 15 січня.')],
 ['Клієнт',_t('Це не баг. Це ви неправильно зрозуміли, що я мав на увазі, але не сказав.')],
 ['PM',_t('Відправив клієнту follow-up, бо він не відповів. Заодно додав ще 10 питань.')],
 ['PM',_t('Маленьке питання на 5 хвилин. Створив мітинг на годину, про всяк випадок.')],
 ['PM',_t('Дедлайн не зсувається. Зсуваємося ми.')],
 ['PM',_t('Хто брав задачу «Подумати про задачі»? Вона в блокері.')],
 ['CEO',_t('Конкуренти випустили AI-ялинку. У нас буде AI-ялинка 2.0. Що це — не важливо.')],
 ['CEO',_t('Я тут прочитав статтю в літаку. Переписуємо все на Rust.')],
 ['HR',_t('Опитування задоволеності: оцініть від 1 до 10, наскільки ви любите опитування.')],
 ['HR',_t('Корпоратив перенесено на 27-ме. Ні, на 30-те. Ні, у Zoom.')],
 ['Дизайн-лід',_t('Хто поставив кнопку на 1 піксель лівіше? Я відчуваю це фізично.')],
 ['Дизайн-лід',_t('Новий брендбук: червоний тепер «святковий мухомор». Старий червоний заборонено.')],
 ['Тімлід',_t('Code review буде після свят. Яких — уточню.')],
 ['Тімлід',_t('Не забудьте оновити Confluence. Його ніхто не читає, але оновіть.')],
 ['Стажер',_t('Я випадково видалив гілку main. Але я створив нову, вона краща!')],
 ['Бухгалтерія',_t('Кава у звіті має бути як «паливо для інновацій». Інакше не проведемо.')],
 ['GrinchGPT',_t('Я знайшов у вас 0 багів. Тепер 400. Будь ласка.')],
 ['GrinchGPT',_t('Відкрив PR на 12 000 рядків. Опис: «дрібні правки».')],
 ['Санта',_t('Хтось ставив Північний Полюс у CC на всі листи? Мій поштовий ящик плаче.')],
 ['Рудольф',_t('Олені просять темну тему в трекері. Ніс світить і так.')],
 ['Мама',_t('Як там твоя робота з комп’ютерами? Тітка Люда питає, чи полагодиш їй принтер.')]
];
function later(sec,fn){timers.push({t:sec,fn})}
const EV={
 intro:()=>note('PM',L.intro),
 hint1:()=>note('Тімлід',_t('Підказка: натисни 1 і клікни по плитці біля доріжки. Клік по людині — апгрейд.')),
 hint2:()=>note('Тімлід',_t('Прозорих ворогів не можна атакувати, поки поруч немає QA. Став QA на поворотах.')),
 hint3:()=>note('Тімлід',_t('Я підсилюю тих, хто поруч. Постав мене між двома-трьома розробниками.')),
 hint4:()=>note('DevOps',_t('Я б’ю по всіх навколо. Став мене на поворот, де вороги скупчуються.')),
 hint6:()=>note('Тімлід',_t('Флакі-тести в «мерехтінні» бачить і б’є лише Security. Тех. борг захищає сусідів — бийте його першим. Merge-конфлікти діляться, якщо їх не закрити швидко.')),
 hint7:()=>note('Тімлід',_t('Половина ворогів іде зліва, половина справа. Клікни по герою: коло покаже, який фланг він тримає. PO і Тімліда ставте туди, де важче.')),
 boss:()=>note(L.n===6?'Форк GrinchGPT':'GrinchGPT',L.bossNote),
 ceoAI:()=>note('CEO',_t('Терміново впровадьте AI в ялинку! Інвестори вже питають, де AI.'),[[_t('Взяти в роботу'),()=>addTask('aitree')],[_t('Ігнорувати'),()=>later(1,()=>note('CEO',_t('Я це запам’ятаю. На перфоманс-рев’ю.'))),true]]),
 team:()=>note('HR',_t('Обов’язковий новорічний тімбілдінг! Усі в переговорку, на 5 секунд.'),[[_t('Піти (+30 кави)'),()=>{S.coffee+=30;S.team=4;towers.forEach(t=>floatText(_t('на тімбілдінгу'),'#7de3ff',t.g.position.clone().add(new V3(0,1.7,0)),.24,2));hud()}],[_t('У мене дедлайн'),()=>later(1,()=>note('HR',_t('Записали вас як «не командного гравця».'))),true]]),
 replaceQA:()=>note('AI-євангеліст',_t('А давайте замінимо всіх QA на AI? Тестувати все одно ніхто не любить.'),[[_t('Замінити (+50 кави)'),replaceQA],[_t('QA — святе'),()=>later(1,()=>note('Тімлід',_t('Респект. QA це запам’ятає.'))),true]]),
 comic:()=>note('Дизайн-лід',_t('Пропоную змінити шрифт на Comic Sans. Так святковіше.'),[[_t('Ок (+15 кави)'),()=>{S.coffee+=15;document.body.classList.add('comic');hud()}],[_t('Тільки через мій труп'),()=>{},true]]),
 ai3:()=>note('CEO',_t('Нова OKR: AI у кожен процес! Навіть у кавоварку.'),[[_t('Взяти в роботу'),()=>addTask('ai3')],[_t('Може, після свят'),()=>{},true]]),
 rename:()=>note('Маркетинг',_t('Давайте перейменуємо Uptime на «AI-Powered Uptime™»? Інвестори таке люблять.'),[[_t('Погодитись +20'),()=>{S.coffee+=20;$('upk').textContent='AI-Powered Uptime™';hud()}],[_t('Ні'),()=>{},true]]),
 estimate:()=>note('PM',_t('Оціни задачу «Мігрувати 40 років легасі» у story points.'),[['1',()=>later(1,()=>note('PM',_t('Чудово, 1 SP. Значить, до обіду.')))],['8',()=>later(1,()=>note('PM',_t('Забагато. Записую 2.')))],['?',()=>later(1,()=>note('PM',_t('Невизначеність — це 1. Записую 1.'))),true]]),
 legacyTask:()=>note('Тімлід',_t('Давай закриємо легасі назавжди. Шість штук — і премія.'),[[_t('Взяти в роботу'),()=>addTask('legacyK')],[_t('Хай живе'),()=>{},true]]),
 standup:()=>note('GrinchGPT',_t('Позачерговий стендап! Усі, хто поруч з доріжкою, — на 3 секунди в Zoom.'),[[_t('Піти (+40 кави)'),()=>{S.coffee+=40;towers.forEach(t=>{t.stun=Math.max(t.stun,3);floatText(_t('на стендапі'),'#ffcc4d',t.g.position.clone().add(new V3(0,1.7,0)),.24,2)});hud()}],[_t('Я в фокусі'),()=>later(1,()=>note('GrinchGPT',_t('Записав вас у блокери.'))),true]]),
 cocoa:()=>{note('Ельф Остап',_t('Какао для всієї команди! +60 кави. Ну, какао. Але рахуйте як каву.'));S.coffee+=60;hud()},
 freeze:()=>note('CTO',_t('Оголошую CODE FREEZE до 10 січня! Нічого не рухається.'),[[_t('Заморозити все'),()=>doFreeze(3.5)]]),
 santa:()=>note('Санта',_t('Хо-хо-хо! Тримайтесь, команда. Ось премія від Північного Полюса: +80 кави.'),[[_t('Дякуємо!'),()=>{S.coffee+=80;hud()},true]])
};
const INTER=[
 ['estimate1',()=>note('PM',_t('Оціни задачу «Врятувати Новий рік» у story points.'),[['1',()=>later(1,()=>note('PM',_t('Чудово, 1 SP. Значить, до обіду.')))],['8',()=>later(1,()=>note('PM',_t('Забагато. Записую 2.')))],['?',()=>later(1,()=>note('PM',_t('Невизначеність — це 1. Записую 1.'))),true]])],
 ['budget',()=>note('Бухгалтерія',_t('Кава занадто дорога. Або урізаємо бюджет на 20, або ви пишете звіт на 40 сторінок.'),[[_t('Урізайте'),()=>{S.coffee=Math.max(0,S.coffee-20);hud()}],[_t('Напишу звіт'),()=>later(1.5,()=>{note('Copilot',_t('Я написав звіт за вас! 40 сторінок, ніхто не прочитає. +10 кави за швидкість.'));S.coffee+=10;hud()}),true]])],
 ['freeze',EV.freeze],
 ['meets',()=>note('Тімлід',_t('У мене 14 мітингів сьогодні. Допоможеш скасувати хоча б 5?'),[[_t('Взяти в роботу'),()=>addTask('meets')],[_t('Не моє'),()=>{},true]])],
 ['legacy',()=>note('CTO',_t('У нас забагато легасі. Звільни когось — і буде рефакторинг.'),[[_t('Взяти задачу'),()=>addTask('legacy')],[_t('Легасі працює — не чіпай'),()=>{},true]])]
];
function replaceQA(){
 const qs=towers.filter(t=>t.type==='qa');
 S.coffee+=50;
 if(!qs.length)later(1,()=>note('AI-євангеліст',_t('QA не знайдено. Схоже, вони вже звільнились самі. Бонус залишаю.')));
 qs.forEach(t=>{const lv=t.lv;t.g.parent.remove(t.g);t.type='ai';t.g=towerMesh('ai',lv);t.g.position.copy(t.pos);scene.add(t.g);t.stats=statsOf('ai',lv,t.br);t.quote=_t('Я протестував усе. Мабуть.');S.replaced=true;floatText('QA → AI','#c4b5fd',t.pos.clone().add(new V3(0,1.7,0)))});
 if(qs.length)later(2,()=>note('Copilot',_t('Я перевірив усі баги. Висновок: багів немає. Ну, майже.')));
 if(qs.length&&L.n>=2)later(4,()=>note('Тімлід',_t('Ем… а хто тепер бачить галюцинації?')));
 syncSyn();emit('replace',{});
}
function doFreeze(s){S.freeze=s;banner('CODE FREEZE',_t('баги заморожені до 10 січня'));beep([1200,900,600],.1,'triangle',.05)}

/* ---------- confetti ---------- */
let confP=[],confRun=false;
function confetti(){
 const c=$('confetti'),w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio,2);c.width=w*dpr;c.height=h*dpr;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,N=reduce?60:260;
 const cols=['#ff4d5e','#ffcc4d','#7de3ff','#8be04e','#ff8ae2','#a78bfa','#ffffff'];
 for(let i=0;i<N;i++){const side=i%3,x=side===0?-10:side===1?w+10:rnd(0,w),y=side===2?-20:h*rnd(.45,.8);
  const a=side===0?rnd(-1.3,-.5):side===1?rnd(-2.6,-1.8):rnd(1.3,1.8),sp=side===2?rnd(1,3):rnd(9,16);
  confP.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:rnd(0,6.3),vr:rnd(-.3,.3),w:rnd(6,12),h:rnd(4,8),c:pick(cols),life:rnd(3.5,5.5),wob:rnd(0,6)})}
 beep([784,988,1175,1568],.07,'triangle',.05);
 if(!confRun){confRun=true;let lt=performance.now();const ctx=c.getContext('2d');
  const tick=now=>{const dt=Math.min(.05,(now-lt)/1000);lt=now;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   for(const p of confP){p.life-=dt;p.vy+=18*dt;p.vx*=.985;p.vy=Math.min(p.vy,4.5);p.wob+=dt*6;p.x+=(p.vx+Math.sin(p.wob)*.8)*dt*60;p.y+=p.vy*dt*60;p.r+=p.vr;
    ctx.save();ctx.globalAlpha=Math.min(1,p.life);ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.scale(1,Math.cos(p.wob));ctx.fillStyle=p.c;ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);ctx.restore()}
   confP=confP.filter(p=>p.life>0&&p.y<h+40);
   if(confP.length)requestAnimationFrame(tick);else{ctx.clearRect(0,0,w,h);confRun=false}};
  requestAnimationFrame(tick)}
}
/* ---------- banner & fx ---------- */
let bannerT=0;
function banner(t,sub=''){const b=$('banner');b.innerHTML=`${esc(t)}${sub?`<small>${esc(sub)}</small>`:''}`;b.classList.add('show');bannerT=2.2}
function floatText(t,color,pos,s=.3,life=1.3){const sp=label(t,color,s);sp.position.copy(pos);scene.add(sp);texts.push({sp,life,max:life})}
function burst(pos,color,n=7){for(let i=0;i<n;i++){const m=new THREE.Mesh(fxGeo,E(color,1.2));m.position.copy(pos);scene.add(m);fx.push({m,v:new V3(rnd(-1.5,1.5),rnd(1,3),rnd(-1.5,1.5)),life:rnd(.35,.6)})}}
function pulse(pos,r,color){const m=new THREE.Mesh(pulseGeo,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.8,depthTest:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(pos.x,.15,pos.z);m.renderOrder=5;scene.add(m);fx.push({m,ring:r,life:.45,max:.45})}

