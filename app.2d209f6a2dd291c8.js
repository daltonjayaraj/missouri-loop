'use strict';
const $=s=>document.querySelector(s);
(() => {
  const root = document.querySelector('.ml37');
  if (!root) return;
  const group = root.querySelector('.ml37-controls');
  const entries = Array.from(group.querySelectorAll('button'), button => {
    const id = button.getAttribute('aria-controls');
    return {button, panel: root.querySelector('#' + id), marker: root.querySelector('[data-city="' + id + '"]')};
  });
  if (entries.length !== 3 || entries.some(e => !e.panel || !e.marker)) return;
  function select(current) {
    for (const entry of entries) {
      const active = current === entry;
      entry.button.setAttribute('aria-pressed', String(active));
      entry.panel.hidden = !active;
      entry.marker.toggleAttribute('data-selected', active);
    }
  }
  for (const entry of entries) entry.button.addEventListener('click', () => select(entry));
  select(entries[0]);
  group.hidden = false;
})();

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
function noFilm(){document.querySelector("[data-film-toggle]").hidden=true;film.hidden=true;$('.chapters').hidden=true;$('#failed').hidden=false;shotList.open=true}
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

/* Load once with defer. Keep the native controls and omit the autoplay attribute. */
(() => {
  'use strict';
  const panel = document.querySelector('[data-home-film]');
  const video = panel?.querySelector('video');
  if (!video || video.dataset.filmBound) return;
  video.dataset.filmBound = '1';
  const button = panel.querySelector('[data-film-toggle]');
  if (button) button.hidden = false;
  const status = panel.querySelector('[data-film-status]');
  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const data = window.matchMedia?.('(prefers-reduced-data: reduce)');
  const network = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const save = () => !!(network?.saveData || data?.matches);
  const quiet = () => !motion || motion.matches || save();
  const hidden = () => document.hidden || document.visibilityState !== 'visible';
  const routes = '.ml37-controls button,[data-film-route],[data-route],[data-corridor],.route-card,.route-button';
  let request = 0;

  video.autoplay = false;
  video.loop = false;
  video.controls = true;
  video.playsInline = true;
  video.defaultMuted = true;
  video.muted = true;
  video.preload = save() ? 'none' : 'metadata';

  function update(message = '') {
    if (button) button.textContent = video.ended ? 'Replay film' : video.paused ? 'Play film' : 'Pause film';
    if (status) status.textContent = message;
  }
  function stop() {
    request++;
    video.pause();
    update();
  }
  function failed() {
    if(button) button.hidden=true;
    stop();
    update('The film could not load. You can still explore the routes.');
  }
  async function start() {
    const ticket = ++request;
    try {
      await video.play();
    } catch {
      if (ticket === request && video.paused) {
        if (video.error) failed();
        else update('Select Play film or use the video controls.');
      }
    }
  }
  button?.addEventListener('click', () => video.paused ? start() : stop());
  video.addEventListener('play', () => hidden() ? stop() : update());
  video.addEventListener('pause', () => {
    request++;
    if (!video.error) update();
  });
  video.addEventListener('ended', () => update('Excerpt complete'));
  video.addEventListener('error', failed);
  document.addEventListener('click', event => {
    if (event.target?.closest?.(routes)) stop();
  }, true);
  document.addEventListener('visibilitychange', () => { if (hidden()) stop(); });
  window.addEventListener('pagehide', stop);
  function preferences() {
    if (save()) video.preload = 'none';
    if (quiet()) stop();
  }
  for (const source of [motion, data, network]) {
    if (source?.addEventListener) source.addEventListener('change', preferences);
    else source?.addListener?.(preferences);
  }

  // One initial opportunity only. Manual play is always available.
  if (video.error) failed();
  else if (quiet() || hidden()) update('Select Play film to watch.');
  else if (video.paused && !video.ended && video.currentTime === 0 && !video.played?.length) start();
  else update();
})();

