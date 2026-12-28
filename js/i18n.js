/* Jingle Bugs · languages. Texts in the code are Ukrainian; en.js holds the English ones.
   _t('текст') or _t`Хвиля ${n}`: returns the text in the current language (or as is, if it has no translation) */
const LANG=(()=>{const ok=l=>l==='uk'||l==='en';const q=new URLSearchParams(location.search).get('lang');if(ok(q))return q;try{const s=localStorage.getItem('ytree-lang');if(ok(s))return s}catch(e){}return'uk'})();
const _t=(s,...v)=>{
 const tpl=Array.isArray(s)&&s.raw;if(!tpl)return LANG==='en'&&Object.hasOwn(EN,s)?EN[s]:s;
 if(LANG==='en'){const k=s.reduce((a,x,i)=>a+`{${i-1}}`+x);if(Object.hasOwn(EN,k))return EN[k].replace(/\{(\d+)\}/g,(_,i)=>v[i])}
 return s.reduce((a,x,i)=>a+v[i-1]+x);
};
const quo=s=>LANG==='en'?`“${s}”`:`«${s}»`;
/* data tables are translated in place, once, right after they are declared */
function trDeep(o){if(LANG!=='en'||!o||typeof o!=='object'||o instanceof Set)return;for(const k of Object.keys(o)){if(typeof o[k]==='string')o[k]=_t(o[k]);else trDeep(o[k])}}
function setLang(l){try{localStorage.setItem('ytree-lang',l)}catch(e){}const u=new URL(location.href);u.searchParams.delete('lang');location.replace(u)}
/* static markup */
if(LANG==='en'){
 document.documentElement.lang='en';
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const s=n.data.trim();if(s&&n.parentNode.nodeName!=='SCRIPT')n.data=n.data.replace(s,()=>_t(s))}
 document.querySelectorAll('[title],[aria-label]').forEach(e=>['title','aria-label'].forEach(a=>{if(e.hasAttribute(a))e.setAttribute(a,_t(e.getAttribute(a)))}));
}
/* language picker on the home screen */
const langBtn=$('langBtn'),langMenu=$('langMenu'),langItems=[...langMenu.children];
function langOpen(on){langMenu.hidden=!on;langBtn.setAttribute('aria-expanded',on);if(on)langItems.find(b=>b.dataset.lang===LANG).focus()}
langItems.forEach(b=>{b.setAttribute('aria-checked',b.dataset.lang===LANG);b.addEventListener('click',()=>{langOpen(false);langBtn.focus();if(b.dataset.lang!==LANG)setLang(b.dataset.lang)})});
langBtn.addEventListener('click',()=>langOpen(langMenu.hidden));
addEventListener('pointerdown',e=>{if(!langMenu.hidden&&!$('mLang').contains(e.target))langOpen(false)},true);
$('mLang').addEventListener('focusout',e=>{if(e.relatedTarget&&!$('mLang').contains(e.relatedTarget))langOpen(false)});
$('mLang').addEventListener('keydown',e=>{
 if(langMenu.hidden)return;
 if(e.key==='Escape'){e.stopPropagation();langOpen(false);langBtn.focus()}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=langItems.length,i=langItems.indexOf(document.activeElement);langItems[(i+(e.key==='ArrowDown'?1:n-1))%n].focus()}
});
