const GROUPS = { all: 'All', cities: 'Cities', towns: 'Towns', castles: 'Castles', homes: 'Estates', fantasy: 'Fantasy' };
const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
};
const src = (b, i, small) => `img/${b.slug}/${i}${small ? '-s' : ''}.webp`;

const cards = BUILDS.map((b, index) => {
  const img = el('img', { src: src(b, 0, true), alt: `${b.name} screenshot`, loading: 'lazy', width: 800, height: 450 });
  const open = el('button', { type: 'button' },
    el('div', { className: 'shot' }, img, el('span', { textContent: `${b.count} views` })),
    el('h3', { textContent: b.name }));
  open.addEventListener('click', () => show(b, 0));
  const card = el('li', { className: index < 4 ? 'card wide' : 'card' }, open, el('p', { textContent: b.line }));
  if (b.size) {
    const [w, h, l] = b.size;
    const mark = el('i');
    mark.style.width = `${Math.min(100, (w / 1001) * 100)}%`;
    mark.style.height = `${Math.min(100, (l / 1001) * 100)}%`;
    const plot = el('span', { className: 'plot' }, mark);
    plot.setAttribute('aria-hidden', 'true');
    card.append(el('div', { className: 'spec' }, plot, el('span', { textContent: `${w} × ${h} × ${l} blocks (W × H × L)` })));
  }
  $('.grid').append(card);
  return { card, group: b.group, wide: index < 4 };
});

Object.entries(GROUPS).forEach(([key, label]) => {
  const button = el('button', { type: 'button', textContent: label });
  button.setAttribute('aria-pressed', key === 'all');
  button.addEventListener('click', () => {
    document.querySelectorAll('.filters button').forEach((b) => b.setAttribute('aria-pressed', b === button));
    cards.forEach((c) => {
      c.card.hidden = key !== 'all' && c.group !== key;
      c.card.classList.toggle('wide', key === 'all' && c.wide);
    });
  });
  $('.filters').append(button);
});

const viewer = $('.viewer');
let build, at = 0;

function show(b, i) {
  if (build !== b) {
    build = b;
    $('.viewer h3').textContent = b.name;
    $('.strip').replaceChildren(...Array.from({ length: b.count }, (_, n) => {
      const thumb = el('button', { type: 'button' }, el('img', { src: src(b, n, true), alt: '', loading: 'lazy' }));
      thumb.setAttribute('aria-label', `Screenshot ${n + 1}`);
      thumb.addEventListener('click', () => show(b, n));
      return thumb;
    }));
  }
  at = (i + b.count) % b.count;
  const big = $('.stage img');
  big.src = src(b, at);
  big.alt = `${b.name}, screenshot ${at + 1}`;
  $('.counter').textContent = `${at + 1} / ${b.count}`;
  if (!viewer.open) viewer.showModal();
  [...$('.strip').children].forEach((t, n) => t.setAttribute('aria-current', n === at));
  $('.strip').children[at].scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

$('.close').addEventListener('click', () => viewer.close());
$('.prev').addEventListener('click', () => show(build, at - 1));
$('.next').addEventListener('click', () => show(build, at + 1));
viewer.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') show(build, at - 1);
  if (e.key === 'ArrowRight') show(build, at + 1);
});
let startX = null;
$('.stage').addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
$('.stage').addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 50) show(build, at + (dx < 0 ? 1 : -1));
});

$('.copy').addEventListener('click', async (e) => {
  const button = e.currentTarget, label = button.querySelector('span');
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
    label.textContent = 'Copied';
  } catch {
    label.textContent = 'Select and copy';
  }
  setTimeout(() => { label.textContent = 'Copy'; }, 2000);
});
