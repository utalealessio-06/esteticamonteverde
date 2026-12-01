const WA = '393451081525';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* menu mobile */
const burger = $('.burger'), nav = $('#nav');
const setNav = open => {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
};
burger.addEventListener('click', () => setNav(!nav.classList.contains('open')));
$$('a', nav).forEach(a => a.addEventListener('click', () => setNav(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); burger.focus(); } });

/* header che si stacca + bottone WhatsApp dopo l'hero */
const header = $('#top'), fab = $('.wa-float'), hero = $('.hero');
const onScroll = () => {
  header.classList.toggle('scrolled', scrollY > 8);
  fab.classList.toggle('show', scrollY > hero.offsetHeight * 0.7);
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* striscia: copia per il loop continuo */
const track = $('.marquee-track');
const clone = track.cloneNode(true);
clone.setAttribute('aria-hidden', 'true');
track.after(clone);

/* liste e citazione che entrano quando arrivano in vista */
$$('.stagger').forEach(list => $$(':scope > li', list).forEach((li, i) => li.style.setProperty('--i', Math.min(i, 6))));
const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return;
  en.target.classList.add('in');
  en.target.closest('.cat')?.classList.add('in');
  io.unobserve(en.target);
}), { rootMargin: '0px 0px -12% 0px' });
$$('.stagger, .mask-in').forEach(el => io.observe(el));
document.documentElement.classList.add('motion'); // nasconde gli elementi solo ora che lo script è partito

/* aperto / chiuso, sull'ora di Roma (Lun–Sab 9:00–18:30; festività non considerate) */
(() => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Rome', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date()).map(p => [p.type, p.value]));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
  const mins = +parts.hour * 60 + +parts.minute;
  const OPEN = 9 * 60, CLOSE = 18 * 60 + 30;
  const workday = day >= 1 && day <= 6;
  const box = $('#status'), main = $('#status-main'), sub = $('#status-sub');
  if (day < 0) return;
  if (workday && mins >= OPEN && mins < CLOSE) {
    box.classList.add('open');
    main.textContent = 'Aperto ora, fino alle 18:30';
    sub.textContent = 'Scrivi su WhatsApp per un posto';
    return;
  }
  box.classList.add('closed');
  let when;
  if (workday && mins < OPEN) when = 'apre oggi alle 9:00';
  else if (day === 6) when = 'riapre lunedì alle 9:00';
  else when = 'riapre domani alle 9:00';
  main.textContent = 'Chiuso ora, ' + when;
  sub.textContent = 'Puoi già scrivere su WhatsApp';
})();

/* prenotazione: scelte, anteprima live, invio */
const form = $('#bookform'), preview = $('#preview');
const buildMsg = () => {
  const t = $('#f-tratt').value;
  const d = $('#f-day [aria-checked="true"]').textContent;
  const w = $('#f-when [aria-checked="true"]').textContent.toLowerCase();
  const n = $('#f-name').value.trim();
  const dayFull = { Lun: 'lunedì', Mar: 'martedì', Mer: 'mercoledì', Gio: 'giovedì', Ven: 'venerdì', Sab: 'sabato' }[d] || d;
  const what = t.startsWith('Non so') ? 'vorrei prenotare un trattamento, mi consigli tu?' : `vorrei prenotare: ${t.toLowerCase()}.`;
  const open = n ? `Ciao Raffaella, sono ${n}. ${what[0].toUpperCase()}${what.slice(1)}` : `Ciao Raffaella, ${what}`;
  return `${open} Preferirei ${dayFull}, di ${w}. Grazie!`;
};
const render = flash => {
  preview.textContent = buildMsg();
  if (flash) { preview.classList.remove('flash'); void preview.offsetWidth; preview.classList.add('flash'); }
};
$$('.chips').forEach(g => {
  const btns = $$('button', g);
  const select = b => {
    btns.forEach(x => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; });
    render(true);
  };
  btns.forEach(x => (x.tabIndex = x.getAttribute('aria-checked') === 'true' ? 0 : -1));
  g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) select(b); });
  g.addEventListener('keydown', e => {
    const i = btns.indexOf(document.activeElement);
    if (i < 0) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = btns[(i + step + btns.length) % btns.length];
    next.focus(); select(next);
  });
});
$('#f-tratt').addEventListener('change', () => render(true));
$('#f-name').addEventListener('input', () => render(false));
render(false);

form.addEventListener('submit', e => {
  e.preventDefault();
  window.open(`https://wa.me/${WA}?text=${encodeURIComponent(buildMsg())}`, '_blank', 'noopener');
});
