/* Jingle Bugs · release of the day: same map, waves and modifiers for everyone, seeded by the date */
const DAILY={n:-2,daily:1,rel:_t('Реліз дня'),title:_t('Реліз дня'),date:'',chan:_t('реліз-дня'),
 paths:ENDLESS.paths,treeRow:5,decor:[],theme:'office',coffee:480,hard:2.4,mul:1,step:0,towers:Object.keys(TT),tasks:['kills','seniors','clean'],
 waves:[],script:{},clock:['09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00'],cut:[]};
const DAILY_WAVES=10,DAILY_CHAL=['nodev','fri','cut','sla'],DAILY_BOSS=['boss1','boss2','boss3','boss4'];
const dayKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const dayShort=k=>k.slice(8)+'.'+k.slice(5,7);
const num=n=>String(n).replace(/\B(?=(\d{3})+$)/g,' ');
/* run fn with Math.random replaced by a seeded generator (mulberry32) */
function withSeed(str,fn){
 let a=2166136261;for(const c of str)a=Math.imul(a^c.charCodeAt(0),16777619)>>>0;
 const real=Math.random;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 try{return fn()}finally{Math.random=real}
}
function genDaily(key=dayKey()){
 withSeed('jingle-'+key,()=>{
  genEndlessMap(DAILY);
  DAILY.waves=Array.from({length:DAILY_WAVES},(_,i)=>genWave(i));
  DAILY.waves[DAILY_WAVES-1]=DAILY.waves[DAILY_WAVES-1].map(g=>ET[g[0]].boss?[pick(DAILY_BOSS),1,1]:g);
  DAILY.chal=pick(DAILY_CHAL);
  DAILY.mods=shuffle(RETRO).slice(0,2).map(r=>r.id);
  DAILY.incs=Array.from({length:DAILY_WAVES},()=>pick(Object.keys(INC)));
 });
 const c=CHAL.find(x=>x.id===DAILY.chal),m=DAILY.mods.map(id=>RETRO.find(r=>r.id===id));
 DAILY.key=key;DAILY.date=dayShort(key);
 DAILY.desc=_t`${c.name} · ${m.map(r=>r.name).join(' · ')}. Одна карта на всіх до півночі.`;
 DAILY.cut=[
  ['PM',_t`Реліз дня ${DAILY.date}. Карта, хвилі й умови сьогодні однакові для всіх. Порівнюйте рахунок у чаті.`],
  ['CTO',_t`Умова дня: «${c.name}». ${c.d}`],
  ['Тімлід',_t`Бонуси дня: ${m.map(r=>`${quo(r.name)} — ${r.d}`).join(' ')}`],
  ['HR',_t('Перки сьогодні не діють: усе чесно. Спроб скільки завгодно, рахується найкраща.')]];
 return DAILY;
}
const dailyBest=k=>P.daily[k]||0;
function dailyStreak(){let n=0;const d=new Date();if(!P.daily[dayKey(d)])d.setDate(d.getDate()-1);while(P.daily[dayKey(d)]){n++;d.setDate(d.getDate()-1)}return n}
function dailyLabel(){const k=dayKey(),b=dailyBest(k),s=dailyStreak();return`${dayShort(k)} · ${b?_t('найкращий рахунок ')+num(b):_t('ще не грали')}${s>1?_t` · ${s} ${pl(s,[_t('день'),_t('дні'),_t('днів')])} поспіль`:''}`}
/* no kills in the score: splitting enemies would make it farmable */
function dailyScore(){const done=S.marks.filter(m=>m!=='r').length;return done*300+Math.round(Math.max(0,S.uptime))*30+S.stats.tasks*100+S.stats.fixed*100+S.stats.saved*5+Math.floor(S.coffee)}
function dailyText(){
 const url=location.protocol==='https:'?'\n'+location.origin+location.pathname:'';
 return _t`🎄 Jingle Bugs · Реліз дня ${DAILY.date}\n${lastRes.big} · ${lastRes.line}\n${S.marks.map(m=>({g:'🟩',y:'🟨',r:'🟥'}[m])).join('')}${url}`;
}
function dailyEnd(won){
 const k=L.key,sc=dailyScore(),prev=dailyBest(k),rec=sc>prev,done=S.marks.filter(m=>m!=='r').length,up=Math.max(0,Math.round(S.uptime));
 if(rec){P.daily[k]=sc;Object.keys(P.daily).sort().slice(0,-60).forEach(x=>delete P.daily[x])}
 saveP();if(won)unlockAch('daily');
 const c=CHAL.find(x=>x.id===L.chal);
 lastRes={title:_t('Реліз дня ')+L.date,line:_t`${done}/${NW()} хвиль · uptime ${up}%`,big:num(sc)+_t(' балів'),stats:[[S.stats.kills,_t('тікетів закрито')],[S.stats.fixed,_t('аварій полагоджено')],[S.stats.tasks,_t('Jira-задач')]]};
 later(won?2.5:1.2,()=>modal(_t`<h1>Реліз дня <span${won?'':' style="color:var(--red)"'}>${won?_t('задеплоєно'):_t('відкочено')}</span></h1><p class="sub">${L.date} · ${esc(c.name)} · ${done} з ${NW()} хвиль</p>
 <p class="dscore">${num(sc)}<small>${rec?(prev?_t('новий рекорд дня, було ')+num(prev):_t('перший результат дня')):_t('найкращий сьогодні: ')+num(prev)}</small></p>
 <p class="marks" aria-label="Хвилі">${S.marks.map(m=>`<i class="${m}"></i>`).join('')}</p>
 <div class="stats s3"><div><b>${done}</b><small>хвиль ×300</small></div><div><b>${up}%</b><small>uptime ×30</small></div><div><b>${S.stats.tasks}</b><small>Jira-задач ×100</small></div><div><b>${S.stats.fixed}</b><small>аварій ×100</small></div><div><b>${S.stats.saved}</b><small>секунд раннього старту ×5</small></div><div><b>${Math.floor(S.coffee)}</b><small>зекономлена кава</small></div></div>
 <p class="keys">Нова карта з’явиться опівночі.</p>
 <div class="btns"><button class="hot" id="copyDay">Скопіювати для чату</button><button id="again">Ще раз</button>${shareBtn()}<button id="toMenu2">Меню</button></div>`));
}
async function copyDaily(btn){
 const text=dailyText();let ok=false;
 try{await navigator.clipboard.writeText(text);ok=true}catch(e){const a=document.createElement('textarea');a.value=text;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();try{ok=document.execCommand('copy')}catch(e2){}a.remove()}
 btn.textContent=ok?_t('Скопійовано'):_t('Не вдалося скопіювати');
}
$('mDaily').addEventListener('click',()=>{beep([523,784],.08);playChapter(-2)});
