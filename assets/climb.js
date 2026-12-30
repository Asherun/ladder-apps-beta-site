(() => {
'use strict';
const root = document.documentElement;
const he = root.lang === 'he';
const find = (selector, node = document) => node.querySelector(selector);
const all = (selector, node = document) => [...node.querySelectorAll(selector)];
const device = new URLSearchParams(location.search).get('device');
const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
(/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
const mode = ['desktop', 'iphone', 'android'].includes(device) ? device :
/android/i.test(navigator.userAgent) ? 'android' : ios ? 'iphone' : 'desktop';
root.dataset.device = mode;

for (const link of all('[data-language-switch]')) {
link.addEventListener('click', () => {
try { localStorage.setItem('ladder-site-language', link.hreflang); } catch {}
});
}

let timer;
async function share(url) {
if (navigator.share) {
try { await navigator.share({url}); return; }
catch (e) { if (e.name === 'AbortError') return; }
}
try {
await navigator.clipboard.writeText(url);
const status = find('.notice');
status.textContent = he ? 'הקישור הועתק' : 'Link copied';
clearTimeout(timer);
timer = setTimeout(() => status.textContent = '', 3000);
} catch {
const field = find('#copy input');
field.value = url;
find('#copy').showModal();
field.select();
}
}

const strip = find('.picks');
if (mode === 'android') {
const label = navigator.share ? (he ? 'שליחת קישור' : 'Send link') :
(he ? 'העתקת קישור' : 'Copy link');
if (strip) find('.quick-title').textContent = he ? 'המשחקים זמינים לאייפון ולאייפד' : 'Our games are for iPhone and iPad';
for (const icon of all('.game > a, .play > a')) icon.replaceWith(...icon.childNodes);
for (const link of all('.picks a, .store .badge')) {
let button = find('.share', link.parentNode);
if (button) {
button.textContent = label;
} else {
button = document.createElement('button');
button.append(...link.childNodes);
link.replaceWith(button);
}
const name = link.getAttribute('aria-label').split(',')[0];
button.setAttribute('aria-label', label + (he ? ' של ' : ' for ') + name);
button.addEventListener('click', () => share(link.href));
}
}

if (strip) {
const quick = find('.quick');
function fit() {
quick.classList.remove('long');
quick.classList.toggle('long', strip.scrollWidth > strip.clientWidth + 1);
}
find('.next').addEventListener('click', () => {
const end = strip.scrollWidth - strip.clientWidth;
strip.scrollLeft = end - Math.abs(strip.scrollLeft) < 2 ? 0 :
strip.scrollLeft + (he ? -1 : 1) * strip.clientWidth;
});
document.fonts.ready.then(fit);
window.addEventListener('resize', fit);
}

const steps = all('.steps li');
if (steps.length) {
const viewer = find('#viewer');
for (const shot of all('.shot')) {
if (!viewer.showModal) break;
shot.setAttribute('aria-haspopup', 'dialog');
shot.addEventListener('click', event => {
if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
event.preventDefault();
const large = shot.dataset.large.split(' ');
const row = find('div', viewer);
row.replaceChildren(...all('picture', shot).map((picture, i) => {
const pic = picture.cloneNode(true);
find('source', pic).srcset = large[i];
find('img', pic).loading = 'eager';
find('img', pic).removeAttribute('style');
return pic;
}));
shot.focus({preventScroll: true});
viewer.showModal();
row.scrollLeft = 0;
});
}
}

for (const peek of all('.peek')) {
const feedback = find('.feedback', peek);
const options = all('.choices button', peek);
peek.addEventListener('toggle', () => {
if (peek.open && find('.quiz', peek).getBoundingClientRect().bottom > innerHeight) {
find('summary', peek).scrollIntoView({block: 'start'});
}
});
for (const button of options) {
button.addEventListener('click', () => {
for (const option of options) option.setAttribute('aria-pressed', String(option === button));
feedback.textContent = button.hasAttribute('data-right')
? (he ? 'נכון! ' : 'That’s right! ') + find('.solution p', peek).textContent
: feedback.dataset.hint + (he ? ' אפשר לנסות שוב.' : ' Try again.');
feedback.scrollIntoView({block: 'nearest'});
});
}
}
})();
