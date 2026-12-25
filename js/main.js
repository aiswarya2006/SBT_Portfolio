// Sri Balaj Transport website
const WHATSAPP = 'https://wa.me/919843801161?text=';
const PACKS = { box: ['box', 'boxes'], bundle: ['bundle', 'bundles'], roll: ['roll', 'rolls'] };

const $ = (id) => document.getElementById(id);
const all = (q, from = document) => [...from.querySelectorAll(q)];
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = $('top'), film = $('film'), goods = $('goods'), services = $('service-cards');
let still = false, held = false, goodsAt = 1, goodsSeen = false;

// ---------- slow, soft scrolling (stops at once when the visitor scrolls)
let stopSlide = null;
function glide(set, from, to, ms, done) {
  if (calm) { set(to); if (done) done(); return () => {}; }
  let on = true; const t0 = performance.now();
  const step = (now) => {
    if (!on) return;
    const p = Math.min(1, Math.max(0, (now - t0) / ms)), k = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    set(from + (to - from) * k);
    if (p < 1) requestAnimationFrame(step); else if (done) done();
  };
  requestAnimationFrame(step);
  return () => { on = false; if (done) done(); };
}
function glideRow(row, to) {
  if (row.stopGlide) row.stopGlide();
  const end = Math.max(0, Math.min(to, row.scrollWidth - row.clientWidth));
  row.style.scrollSnapType = 'none';
  row.stopGlide = glide((x) => row.scrollTo({ left: x, behavior: 'instant' }), row.scrollLeft, end, 1100, () => { row.style.scrollSnapType = ''; row.stopGlide = null; });
}
['wheel', 'touchstart', 'keydown'].forEach((e) => window.addEventListener(e, () => { if (stopSlide) stopSlide(); stopSlide = null; }, { passive: true }));
all('a[href^="#"]').forEach((a) => a.addEventListener('click', (event) => {
  const el = $(a.hash.slice(1));
  if (!el) return;
  event.preventDefault();
  const from = window.scrollY, to = a.hash === '#top' ? 0 : Math.max(0, el.getBoundingClientRect().top + from - (a.classList.contains('down') ? 0 : parseFloat(getComputedStyle(el).scrollMarginTop) || 0));
  if (stopSlide) stopSlide();
  stopSlide = glide((y) => window.scrollTo({ top: y, behavior: 'instant' }), from, to, Math.min(2200, 1100 + Math.abs(to - from) * 0.25), () => { stopSlide = null; });
  history.replaceState(null, '', a.hash);
}));

// ---------- opening video with music: plays once, then the arrow shows
const page = document.documentElement;
const showRest = () => page.classList.add('done');
const seeChat = () => page.classList.toggle('intro', !page.classList.contains('done') && window.scrollY < 120);
const LOUDNESS = 0.9;                  // music volume, 0 to 1
const soundButton = document.querySelector('[data-act="sound"]');
let wanted = true, touched = false;
const videoSeen = () => !document.hidden && film.getBoundingClientRect().bottom > 140;
function showSound() {
  const live = !film.muted || (wanted && touched);
  soundButton.classList.toggle('live', live);
  soundButton.classList.toggle('ready', touched);
  soundButton.title = live ? 'Turn off sound' : 'Turn on sound';
  soundButton.setAttribute('aria-label', soundButton.title);
}
// tries with sound first; browsers that do not allow it yet play the video silently
function play() {
  film.muted = !(wanted && videoSeen());
  const p = film.play();
  if (p) p.then(() => { if (!film.muted) touched = true; showSound(); }, (e) => {
    if (e.name === 'AbortError') return;
    if (film.muted) { showRest(); seeChat(); return; }
    film.muted = true; showSound();
    film.play().catch((again) => { if (again.name !== 'AbortError') { showRest(); seeChat(); } });
  });
}
window.addEventListener('scroll', seeChat, { passive: true });
seeChat();
if (calm) { film.removeAttribute('autoplay'); film.pause(); film.currentTime = 16.5; showRest(); seeChat(); } else play();
film.addEventListener('ended', () => { showRest(); seeChat(); setButton('Play the video again', 'M9 2.500A6.500 6.500 0 1 0 15.500 9H13.500A4.500 4.500 0 1 1 9 4.500V7.200L13.500 3.600 9 0Z'); });
film.addEventListener('error', showRest, true);
setTimeout(showRest, 26000);

// ---------- sound: browsers allow it only after the visitor touches the page
function soundOn() {
  touched = true;
  if (!film.paused && videoSeen()) {
    film.volume = 0; film.muted = false;
    if (film.paused) { film.muted = true; touched = false; film.play().catch(() => {}); }
  }
  showSound();
}
function toggleSound() {
  if (!film.muted || (wanted && touched)) { wanted = false; film.muted = true; showSound(); }
  else { wanted = true; soundOn(); }
}
['click', 'touchend', 'keydown'].forEach((e) => window.addEventListener(e, (event) => {
  if (!touched && wanted && film.muted && !event.target.closest?.('a, button, input, select, summary')) soundOn();
}, { passive: true }));
// music rises softly, and goes quiet when the visitor scrolls past the video
setInterval(() => {
  if (!wanted || (!touched && film.muted)) return;
  const goal = videoSeen() ? LOUDNESS : 0;
  if (goal && film.muted && !film.paused) { film.volume = 0; film.muted = false; }
  film.volume = Math.max(0, Math.min(1, film.volume + Math.max(-0.12, Math.min(0.12, goal - film.volume))));
  if (!goal && film.volume < 0.02) film.muted = true;
}, 100);

// ---------- words over the video change with the scene
const quotes = all('.quote');
function showQuote() {
  const now = film.currentTime;
  const at = quotes.filter((q) => now >= +q.dataset.from).length - 1;
  quotes.forEach((q, i) => q.classList.toggle('show', i === Math.max(0, at)));
}
setInterval(showQuote, 150);

// ---------- goods cards: move one card, highlight it
function moveGoods(dir) {
  const cards = [...goods.children];
  goodsAt = (goodsAt + dir + cards.length) % cards.length;
  cards.forEach((c, i) => c.classList.toggle('on', i === goodsAt));
  const card = cards[goodsAt];
  glideRow(goods, card.offsetLeft - (goods.clientWidth - card.offsetWidth) / 2);
}
goods.addEventListener('pointerdown', () => { held = true; });
setInterval(() => {
  if (goodsSeen && !held && !still && !calm && !goods.matches(':hover, :focus-within')) moveGoods(1);
}, 5600);

// ---------- service cards: arrows move one card
function moveServices(dir) {
  const [a, b] = services.children, step = b.offsetLeft - a.offsetLeft, end = services.scrollWidth - services.clientWidth - 4;
  const at = services.scrollLeft;
  const to = dir > 0 && at >= end ? 0 : dir < 0 && at < 4 ? end + 4 : at + dir * step;
  glideRow(services, to);
}

// ---------- menu on phones
const menuButton = document.querySelector('[data-act="toggle"]'), menu = $('phone-menu');
function openMenu(open) {
  menu.style.display = open ? 'flex' : 'none';
  menuButton.setAttribute('aria-expanded', open);
  menuButton.textContent = open ? 'Close' : 'Menu';
}

// ---------- pause button (plays the video again when it is over)
const pauseButton = document.querySelector('[data-act="pause"]');
function setButton(text, icon) {
  pauseButton.title = text;
  pauseButton.setAttribute('aria-label', text);
  pauseButton.querySelector('path').setAttribute('d', icon);
}
function pause() {
  if (still || film.ended) touched = true;
  still = film.ended ? false : !still;
  if (still) film.pause(); else play();
  root.classList.toggle('still', still);
  setButton(still ? 'Play movement' : 'Pause movement', still ? 'M4 2L16 9 4 16Z' : 'M3 2H7V16H3ZM11 2H15V16H11Z');
}

// ---------- branches: card and map light up together (0 Sivakasi, 1 Kozhikode, 2 Palakkad)
function showBranch(n) {
  all('[data-branch]').forEach((el) => { el.style.borderColor = +el.dataset.branch === n ? '#C8401A' : '#FFFFFF'; });
  all('[data-pin]').forEach((el) => el.querySelector('.pulse').setAttribute('r', +el.dataset.pin === n ? 52 : 30));
  all('[data-district]').forEach((el) => el.setAttribute('fill', +el.dataset.district === n ? '#7A2A10' : '#151515'));
}
all('[data-branch]').forEach((el) => el.addEventListener('mouseenter', () => showBranch(+el.dataset.branch)));
all('[data-pin]').forEach((el) => el.addEventListener('click', () => showBranch(+el.dataset.pin)));

// ---------- find a parcel: opens WhatsApp with the LR number
const lrNumber = () => $('lr').value.trim().toUpperCase();
$('lr').addEventListener('input', () => {
  $('find-link').href = WHATSAPP + encodeURIComponent('Vanakkam, where is my parcel? LR No ' + lrNumber());
  $('lrhelp').textContent = 'No receipt with you? Call 98438 01161.';
});
function askParcel(event) {
  if (lrNumber()) return;
  event.preventDefault();
  $('lrhelp').textContent = 'Type the LR number first. It looks like SBT045/26-27.';
  $('lr').focus();
}

// ---------- booking form: writes the WhatsApp message
function writeBooking() {
  const town = $('to').value, pack = PACKS[$('pack').value], n = Math.max(1, parseInt($('qty').value, 10) || 1);
  const route = ' from ' + (town === 'Sivakasi' ? 'Kerala' : 'Sivakasi') + ' to ' + town, end = '. Please tell me the rate and the loading time.';
  const text = $('svc').value === 'full'
    ? 'Vanakkam, I need a full lorry load' + route + '. Goods: ' + pack[1] + end
    : 'Vanakkam, I want to send ' + n + ' ' + pack[n === 1 ? 0 : 1] + route + end;
  $('book-message').textContent = text;
  $('book-link').href = WHATSAPP + encodeURIComponent(text);
}
['to', 'svc', 'pack', 'qty'].forEach((id) => $(id).addEventListener('input', writeBooking));
writeBooking();

// ---------- copyright year in the footer
$('year').textContent = new Date().getFullYear();

// ---------- buttons
const ACTIONS = {
  prev: () => { held = true; moveGoods(-1); }, next: () => { held = true; moveGoods(1); },
  sprev: () => moveServices(-1), snext: () => moveServices(1),
  toggle: () => openMenu(menu.style.display === 'none'), close: () => openMenu(false),
  pause, sound: toggleSound, ask: askParcel,
};
all('[data-act]').forEach((el) => el.addEventListener('click', (event) => ACTIONS[el.dataset.act](event)));

// ---------- email: on computers open Gmail in the browser, because many have no mail app. Phones use their mail app
all('a[href^="mailto:"]').forEach((a) => a.addEventListener('click', (event) => {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  event.preventDefault();
  const to = a.getAttribute('href').slice(7), subject = 'Enquiry for Sri Balaj Transport';
  window.open('https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(to) + '&su=' + encodeURIComponent(subject), '_blank', 'noopener');
}));

// ---------- blocks slide in from the sides, figures count up
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([x]) => { goodsSeen = x.isIntersecting; }, { threshold: 0.4 }).observe(goods);
  if (!calm) {
    const side = new IntersectionObserver((seen) => seen.forEach((x) => {
      if (!x.isIntersecting) return;
      const group = services.contains(x.target) ? all('[data-wait]', services) : [x.target];
      group.forEach((el) => { el.removeAttribute('data-wait'); side.unobserve(el); });
    }), { threshold: 0.12 });
    all('.fl, .fr, .fu').forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight * 0.94) { el.setAttribute('data-wait', ''); side.observe(el); }
    });
    const figures = new IntersectionObserver(([x]) => {
      if (!x.isIntersecting) return;
      figures.disconnect();
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, Math.max(0, (now - t0) / 2600)), k = 1 - Math.pow(1 - p, 3);
        all('[data-count]').forEach((el) => { el.textContent = Math.round(el.dataset.count * k); });
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    figures.observe($('figures'));
  }
}
