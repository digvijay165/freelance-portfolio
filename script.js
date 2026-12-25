const EMAIL = 'digvijaysingh5360@gmail.com';
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const press = (buttons, on) =>
  buttons.forEach(b => b.setAttribute('aria-pressed', String(b === on)));

/* ---------- Shopfront: the shutter rolls down, the shop changes, it rolls up ---------- */
const shops = {
  cafe:  { name: 'Little Lantern Café', img: 'cafe-home', paint: '#8f3f1e', url: 'https://little-lantern-cafe.resumeiq.workers.dev' },
  forge: { name: 'ForgeFlow Billing',   img: 'forge-home', paint: '#0d5f59', url: 'https://digvijayy.pages.dev' },
  him:   { name: 'Himvoya Travel',      img: 'him-home',  paint: '#133f37', url: 'https://himvoya.resumeiq.workers.dev' },
  nyay:  { name: 'NyayMitra',           img: 'nyay-home', paint: '#1e2f4d', url: 'https://nyaymitra.resumeiq.workers.dev' },
  res:   { name: 'ResumeIQ',            img: 'res-home',  paint: '#0b573f', url: 'https://resume-analyzer.resumeiq.workers.dev' },
};
const shutter = $('#shutter');
const photo = $('#shop-img');
const OPEN = 'translateY(calc(-100% + 12px))';
const SHUT = 'translateY(0)';
let turn = 0;
// Wait for a picture, but never keep the shop shut because of a slow one.
const ready = img => Promise.race([img.decode().catch(() => {}), new Promise(r => setTimeout(r, 2000))]);

function roll(to, duration, easing) {
  const from = getComputedStyle(shutter).transform; // continue from wherever it is now
  shutter.getAnimations().forEach(a => a.cancel());
  shutter.style.transform = to;
  if (calm.matches) return Promise.resolve();
  return shutter.animate([{ transform: from }, { transform: to }], { duration, easing })
    .finished.catch(() => {});
}

async function openShop(key) {
  const mine = ++turn;
  const shop = shops[key];
  const next = new Image();
  next.src = `img/${shop.img}.webp`;
  await Promise.all([ready(next), roll(SHUT, 420, 'cubic-bezier(.5,0,.9,.6)')]);
  if (mine !== turn) return; // a newer choice took over

  photo.src = next.src;
  photo.alt = `${shop.name} home page`;
  $('#shop-link').href = shop.url;
  $('#shop-link').setAttribute('aria-label', `Open the ${shop.name} site`);
  $('#sign').style.setProperty('--paint', shop.paint);
  $('#sign-name').textContent = shop.name;
  roll(OPEN, 900, 'cubic-bezier(.6,.05,.25,1)');
}

const trades = $$('.trades button');
trades.forEach(b => b.addEventListener('click', () => {
  if (b.getAttribute('aria-pressed') === 'true') return;
  press(trades, b);
  openShop(b.dataset.shop);
}));

// Page load: one roll-up, once the first screenshot is ready to be seen.
(async () => {
  const mine = turn;
  shutter.style.transform = SHUT;
  shutter.classList.add('ready');
  await Promise.all([ready(photo), new Promise(r => setTimeout(r, calm.matches ? 0 : 650))]);
  if (mine === turn) roll(OPEN, 1300, 'cubic-bezier(.6,.05,.25,1)');
})();

/* ---------- Project view switches ---------- */
$$('.toggle').forEach(group => {
  const buttons = $$('button', group);
  const views = $('.views', group.closest('.case'));
  buttons.forEach(b => b.addEventListener('click', () => {
    press(buttons, b);
    views.classList.toggle('show-second', b.dataset.view === '1');
  }));
});

/* ---------- Brief: choices write the message ---------- */
const form = $('#brief-form');
const msg = $('#msg');
const send = $('#send');
const status = $('#status');
let edited = false;

const list = items => items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;

function updateLink() {
  send.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Website project')}&body=${encodeURIComponent(msg.value.replace(/\n/g, '\r\n'))}`;
}
function write() {
  const data = new FormData(form);
  const needs = data.getAll('need');
  const when = data.get('when');
  msg.value = [
    'Hi Digvijay,',
    `I run ${data.get('biz')} and I'd like a website${needs.length ? '. It should ' + list(needs) : ''}.`,
    when ? `I'd like it ready ${when}.` : "I don't have a date in mind yet.",
    'Can we talk about it?',
  ].join('\n\n');
  updateLink();
}
form.addEventListener('change', () => {
  if (edited) { // never overwrite what the visitor typed
    status.textContent = 'You edited the message, so your choices no longer change it.';
    return;
  }
  write();
});
form.addEventListener('submit', e => e.preventDefault());
msg.addEventListener('input', () => {
  edited = msg.value.trim() !== '';
  status.textContent = '';
  updateLink();
});
$('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(msg.value);
    status.textContent = 'Message copied.';
  } catch {
    msg.select();
    status.textContent = 'Press Ctrl+C to copy the selected message.';
  }
});
write();
