'use strict';
const $=s=>document.querySelector(s);
const routeButtons=[...document.querySelectorAll('.choices button')];
const questions=[$('#question').textContent,'What would this link add beyond existing passenger rail? Compare connections at both ends, river crossing options and coordination between Missouri and Illinois.','Could an interstate trip compete door to door with air, rail, coach or driving? Screen alternative corridors for local access, emergency coverage and impacts on communities between cities.'];
function choose(i){
 routeButtons.forEach((b,n)=>b.setAttribute('aria-pressed',i===n));
 const pair='St. Louis → '+routeButtons[i].textContent;
 $('#pair').textContent=pair;
 $('#question').textContent=questions[i];
 const img=new Image();
 img.src='corridor-'+['kc','chi','dal'][i]+'.svg';
 img.alt='Unscaled corridor idea, '+pair+'. No station or route selected.';
 $('#diagram').replaceChildren(img);
}
routeButtons.forEach((b,i)=>b.onclick=()=>choose(i));choose(1);
$('.choices').hidden=false;
$('#alternates').hidden=true;

const film=document.querySelector('video');
const chapterButtons=Array.from(document.querySelectorAll('.chapters button'));
const cue=$('#filmcue'),shotList=$('#shotList');
function syncChapter(){
 const current=chapterButtons.filter(button=>+button.dataset.t<=film.currentTime).length-1;
 if(current<0)return;
 if(chapterButtons[current].getAttribute('aria-current')==='true')return;
 chapterButtons.forEach((button,i)=>button.setAttribute('aria-current',String(current===i)));
 cue.textContent=chapterButtons[current].dataset.caption;
}
for(const b of chapterButtons){
 b.onclick=()=>{film.pause();film.currentTime=+b.dataset.t;syncChapter();film.focus({preventScroll:true})};
}
for(const event of ['loadedmetadata','timeupdate','seeking','seeked','play'])film.addEventListener(event,syncChapter);
film.addEventListener('ended',()=>{$('#continue').hidden=false});
function noFilm(){film.hidden=true;$('.chapters').hidden=true;$('#failed').hidden=false;shotList.open=true}
film.addEventListener('error',noFilm);
if(film.error)noFilm();else{$('.chapters').hidden=false;syncChapter()}
document.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>film.pause()));
document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause()});
if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)film.pause()}).observe(film);
matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',()=>film.pause());
if(film.requestVideoFrameCallback){
 function follow(t,meta){
   const i=chapterButtons.findIndex(b=>Math.abs(+b.dataset.t-meta.mediaTime)<.015);
   if(i>=0){chapterButtons.forEach((b,n)=>b.setAttribute('aria-current',String(n===i)));cue.textContent=chapterButtons[i].dataset.caption}
   film.requestVideoFrameCallback(follow)
 }
 film.requestVideoFrameCallback(follow)
}
window.addEventListener('pagehide',()=>film.pause());
