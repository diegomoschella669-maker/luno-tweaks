const find = selector => document.querySelector(selector);
const menu = find('#menu');
const nav = find('#navigation');
const narrow = matchMedia('(max-width:700px)');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
nav.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('pointerdown', event => {
  if (!event.target.closest('header')) setMenu(false);
});
const tabs = Array.from(document.querySelectorAll('#tabs button'));
const shot = find('#app-shot');
const panel = find('#preview');
const title = find('#view-title');
let activeView = 0;
function selectView(index) {
  if (activeView === index) return;
  activeView = index;
  const tab = tabs[index];
  tabs.forEach((item, i) => {
    item.setAttribute('aria-selected', String(i === index));
    item.tabIndex = i === index ? 0 : -1;
  });
  title.textContent = tab.querySelector('strong').textContent;
  shot.alt = title.textContent + ' in Luno Tweaks';
  shot.src = 'assets/' + tab.dataset.file;
  panel.setAttribute('aria-labelledby', tab.id);
  if (viewer.open) updateViewer();
  const image = viewer.open ? find('#large-shot') : shot;
  image.decode().then(() => {
    if (activeView === index) enter(image,6);
  }).catch(() => {});
}
function layout() {
  find('#tabs').setAttribute('aria-orientation', narrow.matches ? 'horizontal' : 'vertical');
  setMenu(false);
}
layout();
narrow.addEventListener('change', layout);
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectView(i));
  tab.addEventListener('keydown', event => {
    const rows = narrow.matches ? 2 : 1;
    const next = {ArrowRight:i+1, ArrowLeft:i-1, ArrowDown:i+rows, ArrowUp:i-rows, Home:0, End:tabs.length-1}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const index = (next + tabs.length) % tabs.length;
    selectView(index);
    tabs[index].focus();
  });
});
const viewer = find('#viewer');
function updateViewer() {
  find('#viewer-title').textContent = title.textContent;
  find('#large-shot').src = shot.src;
  find('#large-shot').alt = shot.alt;
}
find('#enlarge').addEventListener('click', () => {
  updateViewer();
  viewer.showModal();
  enter(viewer,10);
});
function stepView(step) {
  selectView((activeView + step + tabs.length) % tabs.length);
}
viewer.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => stepView(Number(button.dataset.step)));
});
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    stepView(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
find('#dismiss').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target !== viewer) return;
  const rect = viewer.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
});
const fields = [...document.querySelectorAll('.particles')];
function fillField(field) {
  const hero = field.classList.contains('summit');
  const count = hero ? 124 : 52;
  const fragment = document.createDocumentFragment();
  // A reproducible distribution avoids rearranging the stars on resize.
  let seed = hero ? 713 : 293;
  const random = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  for (let i = 0; i < count; i++) {
    const star = document.createElement('i');
    const near = i % 5 === 0;
    star.className = i % 13 === 0 ? 'glint' : near ? 'near' : 'distant';
    star.style.left = (random() * 100).toFixed(2) + '%';
    star.style.top = (random() * 100).toFixed(2) + '%';
    star.style.setProperty('--size', (near ? 2.3 + random() : 1 + random()).toFixed(2) + 'px');
    star.style.setProperty('--duration', (near ? 6 + random() * 6 : 11 + random() * 12).toFixed(2) + 's');
    star.style.setProperty('--delay', (-random() * 24).toFixed(2) + 's');
    star.style.setProperty('--dx', ((random() - .5) * (near ? 65 : 25)).toFixed(1) + 'px');
    star.style.setProperty('--dy', (-8 - random() * (near ? 44 : 16)).toFixed(1) + 'px');
    fragment.append(star);
  }
  field.append(fragment);
}
fields.forEach(fillField);

const notice = find('#download-notice');
for (const link of document.querySelectorAll('a[download]')) {
  let resetTimer;
  link.addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    clearTimeout(resetTimer);
    link.classList.remove('requested');
    void link.offsetWidth;
    link.classList.add('requested');
    notice.textContent = 'Download angefordert. Den Fortschritt findest du in den Downloads deines Browsers.';
    resetTimer = setTimeout(() => {
      link.classList.remove('requested');
      if (!document.querySelector('a.requested')) notice.textContent = '';
    }, 1700);
  });
}
const toggle = find('#motion');
const clip = find('#clip');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let preference = null;
try { preference = localStorage.getItem('luno-website-motion'); } catch {}
let enabled = preference === null ? !reduced.matches : preference === 'on';
let inView = !('IntersectionObserver' in window);
function updateFilm() {
  document.body.classList.toggle('page-hidden', document.hidden);
  if (enabled && inView && !document.hidden) clip.play().catch(() => clip.parentElement.classList.remove('playing'));
  else {
    clip.pause();
    clip.parentElement.classList.remove('playing');
  }
}
function updateMotion() {
  document.body.classList.toggle('moving', enabled);
  document.body.classList.toggle('off', !enabled);
  if (!enabled) document.getAnimations().filter(a=>a.id==='luno-enter').forEach(a=>a.cancel());
  const label = enabled ? 'Animation pausieren' : 'Animation abspielen';
  toggle.setAttribute('aria-pressed', String(enabled));
  toggle.setAttribute('aria-label', label);
  toggle.querySelector('span').textContent = label;
  toggle.querySelector('path').setAttribute('d', enabled ? 'M8 5v14m8-14v14' : 'M7 4l13 8-13 8z');
  updateFilm();
}
toggle.addEventListener('click', () => {
  enabled = !enabled;
  preference = enabled ? 'on' : 'off';
  try { localStorage.setItem('luno-website-motion', preference); } catch {}
  updateMotion();
});
reduced.addEventListener('change', () => {
  if (preference === null) { enabled = !reduced.matches; updateMotion(); }
});
clip.addEventListener('playing', () => clip.parentElement.classList.toggle('playing', enabled && inView));
clip.addEventListener('error', () => clip.parentElement.classList.remove('playing'));
document.addEventListener('visibilitychange', updateFilm);
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; updateFilm(); }).observe(clip);
  const areaObserver = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('rest', !entry.isIntersecting);
  });
  fields.forEach(field => areaObserver.observe(field));
}
updateMotion();
function enter(element, distance) {
  if (!enabled || document.hidden || !element.animate) return;
  element.getAnimations().filter(a=>a.id==='luno-enter').forEach(a=>a.cancel());
  const animation=element.animate([
    {opacity:.5,transform:'translateY('+distance+'px)'},
    {opacity:1,transform:'translateY(0)'}
  ], {duration:330,easing:'cubic-bezier(.2,.78,.2,1)'});
  animation.id='luno-enter';
}
if ('IntersectionObserver' in window) {
  const entrances = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entrances.unobserve(entry.target);
      enter(entry.target, 12);
    }
  }, {threshold:.12});
  document.querySelectorAll('.capabilities article, .section-head, .watermark, .faq .eyebrow').forEach(e=>entrances.observe(e));
}
document.querySelectorAll('.faq details').forEach(item => {
  item.addEventListener('toggle', () => { if (item.open) enter(item.querySelector('p'),5); });
});
