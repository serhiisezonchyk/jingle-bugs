/* Jingle Bugs · menu, level select, cutscenes, tutorial, field guide */
/* =========================================================
   MENU / LEVEL SELECT / CUTSCENE
   ========================================================= */
const endlessOpen=()=>!!P.stars[5]||!!(P.med[5]||[]).length;
function showMenu(select){
 $('menu').hidden=false;$('mMain').hidden=!!select;$('mSelect').hidden=!select;$('mExtra').hidden=true;$('menu').classList.toggle('sel',!!select);
 const fresh=P.unl===1&&!P.stars[1];
 const c=LEVELS[P.cur-1];
 $('mPlay').innerHTML=!P.tut?'Почати<small>спершу коротке навчання</small>':fresh?'Почати':`Продовжити<small>Глава ${c.n} · ${esc(c.title)}</small>`;
 const paused=inGame&&S&&S.state!=='won'&&S.state!=='lost';
 $('mResume').hidden=!paused;$('mExit').hidden=!paused;$('mSkipTut').hidden=!(paused&&tut);$('mRestart').hidden=!paused;$('mRestart').innerHTML=paused?`Почати рівень заново<small>${L.endless?'Овертайм':L.n?'Глава '+L.n+' · '+esc(L.title):'Навчання'} з першої хвилі</small>`:'';$('mPlay').hidden=!!paused;$('mSel').hidden=!!paused;
 $('mEndless').hidden=!!paused||!endlessOpen();$('mEndless').querySelector('small').textContent=P.best?`рекорд: ${P.best} ${pl(P.best,['хвиля','хвилі','хвиль'])}`:'нескінченні хвилі після релізу';
 $('mPerks').hidden=$('mAch').hidden=!!paused;
 $('mPerks').querySelector('small').textContent=`вільних балів: ${xpFree()}`;$('mAch').querySelector('small').textContent=`${Object.keys(P.ach).length} з ${ACH.length}`;
 $('mTag').textContent=paused?(L.endless?`Гра на паузі · Овертайм · хвиля ${S.wave}`:`Гра на паузі · ${L.n?'Глава '+L.n+' · '+L.title:'Навчання'} · хвиля ${S.wave} з ${NW()}`):'Новорічна tower defense про п’ять релізів, AI, якого ніхто не просив, і одного дуже злого чат-бота.';
 $('mProg').innerHTML=LEVELS.map(l=>`<span class="${P.stars[l.n]?'d':l.n===P.cur?'c':''}" title="Глава ${l.n}"></span>`).join('');
 $('lvls').innerHTML=`<button class="lv${P.tut?'':' cur'}" data-n="0"><span class="ch">Навчання · 5 хвилин</span><b>Перший робочий день</b><p>${esc(TUT.desc)}</p><span class="str">${P.tut?'пройдено':'почни звідси'}</span></button>`+LEVELS.map(l=>{const open=l.n<=P.unl,s=P.stars[l.n]||0,md=(P.med[l.n]||[]).length;return`<button class="lv${l.n===P.cur?' cur':''}" data-n="${l.n}" ${open?'':'disabled'}>
  <span class="ch">Глава ${l.n}${l.bonus?' · бонус':''} · ${l.rel} · ${l.date}</span><b>${open?esc(l.title):'Заблоковано'}</b>
  <p>${esc(l.desc)}</p><span class="str">${open?(s?'★'.repeat(s)+'☆'.repeat(3-s):'нова глава'):'Відкриється після глави '+(l.n-1)}${s?` <span class="med">· медалі ${md}/${CHAL.length}</span>`:''}</span></button>`}).join('')
  +`<button class="lv endl" data-n="-1" ${endlessOpen()?'':'disabled'}><span class="ch">Нескінченний режим · 31.12 → 01.01</span><b>${endlessOpen()?'Овертайм 31.12':'Заблоковано'}</b><p>${esc(ENDLESS.desc)}</p><span class="str">${endlessOpen()?(P.best?'рекорд: '+P.best+' '+pl(P.best,['хвиля','хвилі','хвиль']):'новий режим'):'Відкриється після глави 5'}</span></button>`;
 (select?$('lvls').querySelector('.lv:not(:disabled)'):paused?$('mResume'):$('mPlay'))?.focus();
 $('mReset').textContent='Скинути прогрес';resetArm=false;
}
function showExtra(kind){
 $('menu').hidden=false;$('mMain').hidden=true;$('mSelect').hidden=true;$('mExtra').hidden=false;$('menu').classList.add('sel');$('mExtra').dataset.k=kind;
 if(kind==='ach'){$('mxT').textContent='Досягнення';$('mxS').textContent=`${Object.keys(P.ach).length} з ${ACH.length} · кожне дає 1 бал досвіду для перків`;
  $('mxB').innerHTML=ACH.map(a=>`<div class="xi ${P.ach[a.id]?'on':'off'}"><b>${esc(a.name)}</b><small>${esc(a.d)}</small></div>`).join('')}
 if(kind==='perks'){$('mxT').textContent='Перки';$('mxS').textContent=`Вільних балів досвіду: ${xpFree()} · усього ${xpTotal()} (зірки ${starSum()} + медалі ${medals()} + досягнення ${Object.keys(P.ach).length})`;
  $('mxB').innerHTML=PERKS.map(p=>{const own=hasPerk(p.id);return`<div class="xi ${own?'on':''}"><b>${esc(p.name)}</b><small>${esc(p.d)}</small>${own?'<small>активний назавжди</small>':`<button data-perk="${p.id}" ${xpFree()<p.cost?'disabled':''}>Взяти · ${p.cost} ${pl(p.cost,['бал','бали','балів'])}</button>`}</div>`}).join('')}
 $('mxBack').focus();
}
$('mxB').addEventListener('click',e=>{const b=e.target.closest('[data-perk]');if(!b)return;const p=PERKS.find(x=>x.id===b.dataset.perk);if(!p||hasPerk(p.id)||xpFree()<p.cost)return;P.perks.push(p.id);saveP();beep([660,880,1100],.07,'triangle',.05);showExtra('perks')});
$('mxBack').addEventListener('click',()=>showMenu(false));
$('mPerks').addEventListener('click',()=>showExtra('perks'));
$('mAch').addEventListener('click',()=>showExtra('ach'));
$('mEndless').addEventListener('click',()=>{beep([523,784],.08);playChapter(-1)});
function chooseMode(n){
 const l=LEVELS[n-1],got=P.med[n]||[];
 modal(`<h1>Глава ${n} <span>${esc(l.title)}</span></h1><p class="sub">Обери режим · медалі ${got.length} з ${CHAL.length}</p>
 <div class="picks"><button data-chal="" data-n="${n}"><b>Звичайний режим</b>Зірки за Uptime ${'★'.repeat(P.stars[n]||0)}</button>
 ${CHAL.map(c=>`<button data-chal="${c.id}" data-n="${n}"><b>${got.includes(c.id)?'<span class="ok">✔</span> ':''}${esc(c.name)}</b>${esc(c.d)}</button>`).join('')}</div>
 <p class="keys">Випробування дають медалі (бали досвіду для перків), але не зірки. Ретро-бонуси на них не діють.</p>
 <div class="btns"><button id="mcClose">Назад</button></div>`);
}
let resetArm=false;
$('mPlay').addEventListener('click',()=>{beep([523,784],.08);playChapter(P.tut?P.cur:0)});
$('mResume').addEventListener('click',()=>{$('menu').hidden=true});
$('mRestart').addEventListener('click',()=>{$('menu').hidden=true;beep([523,392],.07);startLevel(L.n,runChal)});
$('mSkipTut').addEventListener('click',()=>{$('menu').hidden=true;tutFinish(true)});
$('mExit').addEventListener('click',()=>{inGame=false;tutStop();clearLevel();$('toasts').innerHTML='';document.body.classList.remove('comic');L=LEVELS[P.cur-1];buildWorld(L);showMenu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('menu').hidden&&!$('mResume').hidden&&$('mSelect').hidden&&$('mExtra').hidden&&$('modal').hidden)$('mResume').click()});
$('mSel').addEventListener('click',()=>showMenu(true));
$('mBack').addEventListener('click',()=>showMenu(false));
$('mReset').addEventListener('click',()=>{if(!resetArm){resetArm=true;$('mReset').textContent='Точно? Натисни ще раз';return}P=P0();saveP();inGame=false;showMenu(true)});
$('lvls').addEventListener('click',e=>{const b=e.target.closest('.lv');if(!b||b.disabled)return;const n=+b.dataset.n;if(n>0&&P.stars[n])chooseMode(n);else playChapter(n)});
$('toMenu').addEventListener('click',()=>showMenu(false));
function playChapter(n,chal=null){
 $('menu').hidden=true;inGame=false;
 const lv=lvOf(n);if(lv.endless){genEndlessMap();lv._gen=true}clearLevel();L=lv;buildWorld(lv);fit();
 if(chal)startLevel(n,chal);else cutscene(lv,false,()=>startLevel(n));
}
let cutTok=0;
function cutscene(lv,ending,done){
 const tok=++cutTok,lines=ending?lv.ending:lv.cut;let i=0,typing=null,auto=null;
 $('cut').hidden=false;
 $('cutK').textContent=ending?'Епілог':lv.endless?'Нескінченний режим · 31.12':lv.n?`Глава ${lv.n} · ${lv.rel} · ${lv.date}`:`Навчання · ${lv.date}`;
 $('cutT').textContent=ending?(lv.n===6?'Постмортем закрито':'Реліз о 23:59'):lv.title;
 $('cutD').textContent=ending?(lv.n===6?'Північний Полюс, 2 січня':'Північний Полюс, 31 грудня'):lv.desc;
 $('cutCh').textContent=ending?'загальний':lv.chan;
 $('cutN').textContent=`${new Set(lines.map(l=>l[0])).size} учасників`;
 $('cutM').innerHTML='';$('cutTy').textContent='';
 const nextBtn=$('cutNext');nextBtn.textContent='Далі';nextBtn.focus();
 const add=([who,text])=>{const m=document.createElement('div');m.className='msg';
  m.innerHTML=`<span class="av" style="background:${WHO[who]||'#555'}">${esc(ini(who))}</span><div><span class="who">${esc(who)}<small>${ending?(lv.n===6?'17:0'+Math.min(9,i):'23:5'+Math.min(9,i+3)):(10+i)+':0'+(i%6)}</small></span><p>${esc(text)}</p></div>`;
  $('cutM').appendChild(m);$('cutM').scrollTop=1e5;ding()};
 const step=()=>{
  if(tok!==cutTok)return;clearTimeout(auto);
  if(typing){clearTimeout(typing.t);typing=null;$('cutTy').textContent='';add(lines[i]);i++;after();return}
  if(i>=lines.length){finish();return}
  const ln=lines[i];$('cutTy').textContent=`${ln[0]} друкує…`;
  typing={t:setTimeout(()=>{typing=null;if(tok!==cutTok)return;$('cutTy').textContent='';add(ln);i++;after()},650)};
 };
 const after=()=>{if(i>=lines.length){nextBtn.textContent=ending?'Далі':'До роботи';return}auto=setTimeout(step,1300+lines[i-1][1].length*28)};
 const finish=()=>{if(tok!==cutTok)return;cutTok++;clearTimeout(auto);if(typing)clearTimeout(typing.t);$('cut').hidden=true;done()};
 nextBtn.onclick=step;$('cutSkip').onclick=finish;
 step();
}

/* =========================================================
   TUTORIAL
   ========================================================= */
const TSTEPS=[
 {t:'Привіт! Справа — ялинка-сервер PROD. Зліва зелений портал GrinchGPT: звідти сніговою доріжкою підуть вороги. Кожен, хто дійде до ялинки, знімає Uptime. Uptime 0% — реліз провалено.'},
 {t:'Спершу найми розробника: натисни картку Dev внизу або клавішу 1.',wait:'pick:dev',hl:'.tw[data-t=dev]'},
 {t:'Тепер клікни по вільній клітинці поруч із доріжкою. Жовте коло — радіус атаки. На саму доріжку ставити не можна.',wait:'place:dev'},
 {t:'Угорі «Кава» — це твій бюджет. Найми ще QA (клавіша 2): він б’є слабко, але сповільнює ворогів, і вони довше під обстрілом.',wait:'place:qa',hl:'.tw[data-t=qa]'},
 {t:'Хвилі в грі стартують самі за таймером угорі. Можна не чекати: натисни «Зараз» або пробіл — і отримаєш бонус кави за кожну зекономлену секунду.',wait:'wave',hl:'#go',cd:45},
 {t:'Це баги — найпростіші вороги: швидкі, слабкі, їх багато. За кожного закритого — кава. Почекай кінця хвилі.',wait:'waveEnd'},
 {t:'Клікни по своєму Dev-у на карті й натисни «До Middle». Апгрейд робить героя сильнішим. Там же кнопка «Звільнити» повертає 60% кави.',wait:'upgrade'},
 {t:'Праворуч приходять сповіщення. На деякі можна відповісти кнопками: іноді це бонус, іноді пастка. Зліва — Jira: задачі з нагородою кавою. Ось тобі тестова задача від PM.',hl:'#jira',enter:()=>note('PM','Тестова задача: найми дизайнера — отримаєш бонус.',[['Взяти в роботу',()=>addTask('tutDes')],['Пізніше',()=>addTask('tutDes'),true]],30000)},
 {t:'Найми Designer (клавіша 3): він кидає фарбу і б’є всіх у зоні вибуху. Ідеально проти натовпу.',wait:'place:des',hl:'.tw[data-t=des]'},
 {t:'Друга хвиля. «Мітинг на 5 хв» — ходячий календар: повільний, але дуже товстий. «Маленька правочка» — жовтий стікер від PM: коли його закриваєш, він розпадається на 3 баги. Запускай!',wait:'wave',hl:'#go',cd:45},
 {t:'Тримай оборону! Якщо забудеш, хто є хто, — кнопка «Посібник» угорі (або клавіша G) показує всіх героїв і ворогів.',wait:'waveEnd',hl:'#guideBtn'},
 {t:'Навчання пройдено — ти в команді! Далі Глава 1: перший реліз для Санти. У кожній главі в кінці чекає бос — це сюрприз.',final:1}
];
let tut=null;
function tutStart(){tut={i:0};tutShow()}
function tutStop(){tut=null;$('coach').hidden=true;document.querySelectorAll('.hl').forEach(e=>e.classList.remove('hl'))}
function tutShow(){
 if(!tut)return;const st=TSTEPS[tut.i];
 document.querySelectorAll('.hl').forEach(e=>e.classList.remove('hl'));
 $('coach').hidden=false;$('coachN').textContent=`навчання · ${tut.i+1}/${TSTEPS.length}`;$('coachT').textContent=st.t;
 $('coachR').innerHTML=st.final?'<button class="hot" id="cDone">До Глави 1</button><button id="cMenu">У меню</button>':(st.wait?'<span class="wait">Чекаю на твою дію…</span>':'<button class="hot" id="cNext">Далі</button>')+'';
 if(st.hl)setTimeout(()=>document.querySelectorAll(st.hl).forEach(e=>e.classList.add('hl')),30);
 if(st.cd&&S.state==='build')S.cd=st.cd;
 const w=st.wait||'';if((w.startsWith('place:')&&towers.some(t=>t.type===w.slice(6)))||(w==='pick:dev'&&towers.some(t=>t.type==='dev'))||(w==='upgrade'&&towers.some(t=>t.lv>0)))setTimeout(()=>{if(tut&&TSTEPS[tut.i]===st)tutNext()},700);
 st.enter?.();hud();
}
function tutNext(){if(!tut)return;tut.i++;tutShow()}
function tutEv(e){if(tut&&TSTEPS[tut.i].wait===e)setTimeout(tutNext,e==='waveEnd'?900:250)}
function tutFinish(go){P.tut=true;saveP();tutStop();if(go)playChapter(1);else{inGame=false;clearLevel();L=LEVELS[P.cur-1];buildWorld(L);showMenu(false)}}
$('coachR').addEventListener('click',e=>{const id=e.target.id;if(id==='cNext')tutNext();if(id==='cDone')tutFinish(true);if(id==='cMenu')tutFinish(false)});

/* =========================================================
   GUIDE
   ========================================================= */
const TEAM={
 dev:{d:'Основний урон по одній цілі. Швидко стріляє комітами в того, хто ближче до ялинки.',tip:'Найкращий вибір на старті. Качай кількох до Senior.',from:0},
 qa:{d:'Слабкий урон, але сповільнює ворога до 65%. Тільки у радіусі QA видно галюцинації.',tip:'Став перед Dev-ами: вороги довше будуть під обстрілом.',from:0},
 des:{d:'Кидає фарбу дугою, вибух б’є всіх ворогів у зоні.',tip:'Проти натовпів багів і хотфіксів. Добиває баги з «правочок».',from:0},
 ai:{d:'Найдешевший і найдальнобійніший. Але іноді промахується («Галюцинація») або навіть лікує ворога («Ви абсолютно праві!»).',tip:'Добрий помічник, поганий останній рубіж.',from:0},
 lead:{d:'Сам не атакує, зате дає +30–60% урону всім героям у своєму радіусі.',tip:'Постав у центр групи з 3–4 героїв.',from:3},
 ops:{d:'Раз на кілька секунд б’є по всіх ворогах навколо себе: kubectl delete pod.',tip:'Ідеальний на поворотах доріжки, де вороги скупчуються.',from:4},
 po:{d:'Не атакує. Під час хвиль регулярно приносить каву в бюджет.',tip:'Найми рано — окупиться за кілька хвиль. Growth-хакера став біля доріжки.',from:6},
 sec:{d:'Повільний снайпер із великим уроном. Бачить невидимих у своєму радіусі, ×2 урону по галюцинаціях, флакі-тестах, рекрутерах, code review і merge-конфліктах.',tip:'Єдиний, хто б’є флакі-тести, коли вони «мерехтять».',from:6},
 intern:{d:'Найдешевший герой. Слабкий, але після 18 закритих ворогів сам виростає до Junior.',tip:'Постав кількох на початку доріжки — вони виростуть до боса.',from:6}
};
const FOE={
 bug:{d:'Найпростіший ворог. Швидкий і слабкий, але їх завжди багато.',tip:'Dev-и та Designer швидко розберуться.',from:1},
 meet:{d:'Ходячий календар «5 хв». Повільний, але дуже товстий — і завжди триває довше, ніж обіцяли.',tip:'Зосередь на ньому кількох Dev-ів, QA сповільнить ще більше.',from:1},
 pm:{d:'Жовтий стікер «+1 фіча» від PM. Коли його закриваєш, він розпадається на 3 баги. Скоуп росте!',tip:'Designer по площі добиває баги, що з нього вилупились.',from:1},
 halluc:{d:'Напівпрозорий AI-привид. Невидимий і невразливий, поки поруч немає QA.',tip:'Став QA на поворотах — у його радіусі галюцинацію бачать усі герої.',from:2},
 legacy:{d:'Старий монітор із COBOL. Повільний, товстий і постійно відновлює здоров’я.',tip:'Потрібен концентрований урон: кілька героїв і тімлід поруч.',from:3},
 review:{d:'Червоний знак «CR». Раз на кілька секунд заморожує героїв поруч: «Changes requested».',tip:'Не ставте всіх в одну купу, бийте здалеку (AI, Dev Senior).',from:4},
 hotfix:{d:'Палаючий «хотфікс у п’ятницю». Дуже швидкий, але крихкий.',tip:'QA сповільнює, DevOps і Designer накривають натовп.',from:4},
 scope:{d:'Стос стікерів «ще одна фіча». Поки живий — росте: більшає здоров’я і розмір.',tip:'Закривай якомога раніше, поки він маленький.',from:6},
 merge:{d:'Конфлікт двох гілок. Кожні 5 секунд ділиться на два, якщо його не розрезолвити.',tip:'Швидкий урон на початку доріжки, Architect і Designer.',from:6},
 flaky:{d:'Флакі-тест: то є, то немає. У фазі «мерехтіння» невидимий і невразливий для всіх, крім Security.',tip:'Security або здібність «Регрес» від QA.',from:6},
 debt:{d:'Важкий тех. борг. Сам повільний, але вороги поруч із ним отримують на 40% менше урону.',tip:'Пріоритет цілі «Найсильніший» і Пентестер, щоб зняти його першим.',from:6},
 recruiter:{d:'Рекрутер із LinkedIn. Час від часу кличе найближчого героя «на співбесіду» на 4 секунди.',tip:'Закривай здалеку: Security, AI-асистент, Senior Dev.',from:6}
};
const SPEEDW=v=>v>=2.2?'дуже швидкий':v>=1.4?'швидкий':v>=1?'середній':'повільний';
let thumbs=null;
function makeThumbs(){
 const r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(192,192);r.outputEncoding=THREE.sRGBEncoding;
 const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0x443366,1.1));const dl=new THREE.DirectionalLight(0xffffff,.8);dl.position.set(3,6,4);sc.add(dl);
 const c=new THREE.OrthographicCamera(-.85,.85,.85,-.85,.1,50);
 const shot=(o,y)=>{sc.add(o);c.position.set(3,3.4+y,4);c.lookAt(0,y,0);r.render(sc,c);const u=r.domElement.toDataURL();sc.remove(o);return u};
 thumbs={};
 for(const k in TEAM){const g=towerMesh(k,2);g.rotation.y=.5;g.scale.multiplyScalar(1.3);thumbs[k]=shot(g,.9)}
 for(const k in ET){const g=enemyMesh(k);g.rotation.y=.6;if(ET[k].boss){g.scale.multiplyScalar(.55);thumbs[k]=shot(g,.75)}else{g.scale.setScalar(1.5);thumbs[k]=shot(g,k==='bug'?.3:.6)}}
 r.dispose();
}
let gTab='team';
function renderGuide(){
 if(!thumbs)makeThumbs();
 document.querySelectorAll('#gTabs button').forEach(b=>b.classList.toggle('on',b.dataset.g===gTab));
 const range=(a,f)=>a.map(f).join(' → ');
 if(gTab==='team')$('gBody').innerHTML=Object.entries(TEAM).map(([k,x])=>{const T=TT[k],lv=T.lv;
  const all=[...lv,...T.br],f=k==='lead'?l=>'+'+Math.round((l.buff-1)*100)+'%':k==='po'?l=>'+'+l.inc+'/'+l.every+'с':l=>l.dmg;
  const st=`${k==='lead'?'Бафф':k==='po'?'Кава':'Урон'} ${range(all.slice(0,2),f)} → ${T.br.map(f).join(' / ')} · радіус ${range(lv,l=>l.range)} → ${T.br.map(l=>l.range).join(' / ')}`;
  const A=ABIL[k];
  return`<div class="gi"><img src="${thumbs[k]}" alt="${T.name}"><h3>${T.name}<em>${T.cost} кави · ${T.key}</em></h3><span class="tagl">${x.from?'з Глави '+x.from:'доступний з першої глави'} · ${(T.ln||LVN).join(' → ')} → спеціалізація</span><p>${x.d}</p><p class="tip">Порада: ${x.tip}</p><span class="sts" style="grid-column:1/-1">${st}</span><p style="grid-column:1/-1;font-size:13px"><b>Спеціалізації:</b> ${T.br.map(b=>`<b>${esc(b.n)}</b> — ${esc(b.d)}`).join(' · ')}${A?`<br><b>Здібність ${A.k}:</b> ${esc(A.name)} — ${esc(A.d)}`:''}</p></div>`}).join('');
 if(gTab==='foes')$('gBody').innerHTML=Object.entries(FOE).map(([k,x])=>{const T=ET[k];
  return`<div class="gi"><img src="${thumbs[k]}" alt="${T.name}"><h3>${T.name}<em>−${T.dmg}% uptime</em></h3><span class="tagl">з Глави ${x.from} · ${T.hp} HP · ${SPEEDW(T.speed)}</span><p>${x.d}</p><p class="tip">Порада: ${x.tip}</p></div>`}).join('')+`<div class="gi lock" style="grid-template-columns:1fr"><h3>Боси<em>???</em></h3><p>У кінці кожної глави GrinchGPT приходить особисто. Хто саме і що вміє — сюрприз.</p></div>`;
 if(gTab==='how')$('gBody').innerHTML=`<div class="how">${[
  ['Мета','Вороги йдуть сніговою доріжкою від порталу GrinchGPT до ялинки PROD. Кожен, хто дійшов, знімає Uptime. Пережий усі хвилі, поки Uptime більше 0%.'],
  ['Кава','Це бюджет. Даються на старті, за кожного закритого ворога, за кінець хвилі, за Jira-задачі й ранній старт хвилі.'],
  ['Герої','Обери картку внизу (або 1–6) і клікни по вільній клітинці поряд із доріжкою. Клік по герою — апгрейд (Junior → Middle → Senior) або звільнення з поверненням 60% кави.'],
  ['Хвилі','Стартують самі за таймером угорі. «Зараз» або пробіл — запустити раніше й отримати бонус кави.'],
  ['Сповіщення і Jira','Колеги пишуть праворуч: частина повідомлень із кнопками — бонуси, ризики й пастки. Зліва Jira: задачі з нагородою.'],
  ['Зірки','★★★ — Uptime від 90%, ★★ — від 50%, ★ — просто вижити. Переграй главу, щоб зібрати всі.'],
  ['Спеціалізації','На третьому рівні кожен герой обирає одну з двох гілок: наприклад, Dev стає 10x Engineer або Архітектором. Обирай під карту.'],
  ['Ціль','Клік по герою → кнопка «Ціль» (або F): перший біля PROD, останній, найсильніший або найближчий.'],
  ['Здібності','Внизу ліворуч — здібності команди (Q W E R T Y A S). Працюють, якщо на карті є такий герой, і мають перезарядку. Що вищий рівень героя, то сильніша здібність.'],
  ['Скасувати найм','Перші 6 секунд після найму героя можна звільнити з поверненням 100% кави (або Ctrl+Z).'],
  ['Випробування і перки','Пройдені глави можна грати з випробуваннями за медалі. Зірки, медалі та досягнення — це бали досвіду, за які в меню купуються перки.'],
  ['Карти','У кожної глави своя тема й особливості: кавові точки (+20% урону герою), мертві зони без Wi-Fi (AI не ставиться), крижані відрізки (вороги швидші), дірки в підлозі й міст, що відкривається посеред глави. Карти бувають різного розміру, а ялинка — не лише справа.'],
  ['Ретро і Овертайм','Після глави обери ретро-бонус на наступну. Після Глави 5 відкривається Овертайм: нескінченні хвилі, ретро кожні 5 хвиль і бос кожні 10.'],
  ['Керування','Тягни карту мишею, колесо або щипок — зум, 0 — скинути вигляд. Швидкість ×1/×2/×3, пауза і меню — угорі.']
 ].map(([h,t])=>`<div><h3>${h}</h3><p>${t}</p></div>`).join('')}</div>`;
}
function openGuide(tab){if(tab)gTab=tab;renderGuide();$('guide').hidden=false;$('gClose').focus()}
$('gTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;gTab=b.dataset.g;renderGuide()});
$('gClose').addEventListener('click',()=>{$('guide').hidden=true});
$('guide').addEventListener('click',e=>{if(e.target.id==='guide')$('guide').hidden=true});
$('guideBtn').addEventListener('click',()=>openGuide());
$('mGuide').addEventListener('click',()=>openGuide());
addEventListener('keydown',e=>{if(!$('guide').hidden&&e.key==='Escape'){e.stopImmediatePropagation();$('guide').hidden=true}},true);

