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
 img.alt='Unscaled corridor idea, '+pair+'. City symbols only.';
 $('#diagram').replaceChildren(img);
}
routeButtons.forEach((b,i)=>b.onclick=()=>choose(i));choose(0);
$('.choices').hidden=false;
$('#alternates').hidden=true;
