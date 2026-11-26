import products from './products.js';

const byId = id => document.getElementById(id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const menu = document.querySelector('.mobile-menu');
const navigation = byId('navigation');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
navigation.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const frames = [
  {src:'assets/loom-study.webp', caption:'Terry weaving · visual study', alt:'Monochrome textile study of terry cloth running across a loom'},
  {src:'assets/factory.webp', caption:'The Karachi mill floor', alt:'Aisle of weaving machinery at Tulip’s Karachi factory'},
  {src:'assets/product-8.webp', caption:'Finished terry pile', alt:'A close view of folded terry towels and their looped pile'}
];
const gallery = byId('gallery-photo');
const frameButtons = [...document.querySelectorAll('[data-slide]')];
let frameIndex = 0;

function replacePhoto(element, src, alt) {
  const image = new Image();
  image.className = 'new-frame';
  image.src = src;
  image.alt = alt;
  element.replaceWith(image);
  return image;
}

function showFrame(index) {
  if (index === frameIndex) return;
  frameIndex = index;
  const frame = frames[index];
  replacePhoto(gallery.querySelector('img'), frame.src, frame.alt);
  byId('photo-caption').textContent = frame.caption;
  byId('frame-counter').textContent = String(index + 1).padStart(2,'0') + ' / 03';
  frameButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
}
frameButtons.forEach((button, index) => {
  button.addEventListener('click', () => showFrame(index));
  button.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + frames.length) % frames.length;
    showFrame(next);
    frameButtons[next].focus();
  });
});
gallery.addEventListener('pointermove', event => {
  if (reducedMotion.matches || event.pointerType !== 'mouse') return;
  const box = gallery.getBoundingClientRect();
  gallery.style.setProperty('--ry', ((event.clientX - box.left)/box.width - .5) * 8 + 'deg');
  gallery.style.setProperty('--rx', (.5 - (event.clientY - box.top)/box.height) * 6 + 'deg');
});
gallery.addEventListener('pointerleave', () => {
  gallery.style.removeProperty('--ry');
  gallery.style.removeProperty('--rx');
});
let touchStart;
gallery.addEventListener('touchstart', event => {
  touchStart = [event.touches[0].clientX, event.touches[0].clientY];
}, {passive:true});
gallery.addEventListener('touchend', event => {
  if (!touchStart) return;
  const dx = event.changedTouches[0].clientX - touchStart[0];
  const dy = event.changedTouches[0].clientY - touchStart[1];
  touchStart = null;
  if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    showFrame((frameIndex + (dx < 0 ? 1 : -1) + frames.length) % frames.length);
  }
}, {passive:true});

const ranges = [
  {title:'Hotel & hospitality', label:'Hospitality', image:'assets/product-1.webp', alt:'Folded white hospitality towels', copy:'Ring-spun white towels with dobby borders, designed for repeated industrial laundering.', product:'Hotel Towel'},
  {title:'Retail & private label', label:'Private label', image:'assets/product-5.webp', alt:'Aqua ring-spun towels with a woven border', copy:'Develop a signature towel with your choice of yarn, colour, jacquard details, labels and retail packaging.', product:'Low Twist Ring Spun'},
  {title:'Bathrobes & spa', label:'Bathrobes', image:'assets/product-13.webp', alt:'Blue terry bathrobe with belt and shawl collar', copy:'Terry, velour and waffle constructions for hotel rooms, spas and retail collections.', product:'Bathrobes'},
  {title:'Baby & kids', label:'Baby collection', image:'assets/product-20.webp', alt:'Soft blue hooded baby towel', copy:'Hooded towels, ponchos, bibs and robes for nursery and children’s ranges.', product:'Baby Hooded Towels'}
];
let rangeIndex = 0;
const rangeButtons = [];
let rangePhoto = byId('range-image');
function chooseRange(index) {
  if (index === rangeIndex) return;
  rangeIndex = index;
  const item = ranges[index];
  rangePhoto = replacePhoto(rangePhoto, item.image, item.alt);
  byId('range-label').textContent = item.label.toUpperCase();
  rangeButtons.forEach((button, i) => {
    const active = index === i;
    button.setAttribute('aria-expanded', String(active));
    button.closest('.range-item').classList.toggle('selected', active);
    button.querySelector('.indicator').textContent = active ? '−' : '+';
    byId('range-description-' + i).hidden = !active;
  });
}
ranges.forEach((item, index) => {
  const row = document.createElement('article');
  row.className = index === 0 ? 'range-item selected' : 'range-item';
  const title = document.createElement('h3');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'range-toggle';
  button.setAttribute('aria-expanded', String(index === 0));
  button.setAttribute('aria-controls', 'range-description-' + index);
  const thumb = new Image();
  thumb.src = item.image;
  thumb.alt = '';
  thumb.loading = 'lazy';
  const name = document.createElement('strong');
  name.textContent = item.title;
  const indicator = document.createElement('span');
  indicator.className = 'indicator';
  indicator.setAttribute('aria-hidden','true');
  indicator.textContent = index === 0 ? '−' : '+';
  button.append(thumb, name, indicator);
  button.addEventListener('click', () => chooseRange(index));
  rangeButtons.push(button);
  title.append(button);
  const detail = document.createElement('div');
  detail.id = 'range-description-' + index;
  detail.className = 'range-text';
  detail.hidden = index !== 0;
  const description = document.createElement('p');
  description.textContent = item.copy;
  const action = document.createElement('button');
  action.type = 'button';
  action.className = 'text-link';
  action.textContent = 'Request samples';
  action.addEventListener('click', () => openInquiry(item.product));
  detail.append(description, action);
  row.append(title, detail);
  byId('range-list').append(row);
});

const inquiry = byId('inquiry');
const catalog = byId('catalog');
const select = byId('inquiry-product');
for (const product of products) select.add(new Option(product.name,product.name));
select.add(new Option('General inquiry','General inquiry'));
function openInquiry(product) {
  if (catalog.open) catalog.close();
  select.value = product || 'General inquiry';
  inquiry.showModal();
}
for (const button of document.querySelectorAll('[data-inquire]')) {
  button.addEventListener('click', () => openInquiry());
}
for (const dialog of [inquiry, catalog]) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}
byId('inquiry-form').addEventListener('submit', event => {
  event.preventDefault();
  const lines = [...new FormData(event.currentTarget)].map(([key, value]) => key + ': ' + value.trim());
  const subject = 'Sourcing inquiry — ' + select.value;
  location.href = 'mailto:info@tuliptowel.com.pk?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\r\n'));
});
const search = byId('search');
function renderIndex() {
  const query = search.value.trim().toLowerCase();
  const matches = products.filter(product => (product.name + ' ' + product.desc).toLowerCase().includes(query));
  byId('found').textContent = matches.length ? matches.length + ' product' + (matches.length === 1 ? '' : 's') + ' · Select a product to request samples.' : 'No matching products. Try another search.';
  const rows = matches.map(product => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'index-row';
    const thumb = new Image();
    thumb.src = product.img;
    thumb.alt = '';
    thumb.loading = 'lazy';
    const name = document.createElement('strong');
    name.textContent = product.name;
    const arrow = document.createElement('i');
    arrow.className = 'arrow';
    button.append(thumb, name, arrow);
    button.addEventListener('click', () => openInquiry(product.name));
    return button;
  });
  byId('index-list').replaceChildren(...rows);
}
search.addEventListener('input', renderIndex);
byId('open-catalog').addEventListener('click', () => {
  search.value = '';
  renderIndex();
  catalog.showModal();
  search.focus();
});

const deck = document.querySelector('.process-deck');
const cards = [...deck.querySelectorAll('.process-card')];
let deckVisible = false;
let pending = false;
function updateDeck() {
  pending = false;
  if (!deckVisible || reducedMotion.matches) return;
  const boxes = cards.map(card => card.getBoundingClientRect());
  cards.slice(0,-1).forEach((card, index) => {
    const progress = Math.max(0,Math.min(1,(boxes[index].bottom - boxes[index+1].top) / boxes[index].height));
    card.style.setProperty('--card-scale', String(1 - progress * .065));
    card.style.setProperty('--card-angle', -progress * 2 + 'deg');
    card.style.setProperty('--photo-scale', String(1.02 + progress * .08));
  });
}
function queueDeck() {
  if (pending || !deckVisible) return;
  pending = true;
  requestAnimationFrame(updateDeck);
}
new IntersectionObserver(([entry]) => {
  deckVisible = entry.isIntersecting;
  queueDeck();
}).observe(deck);
addEventListener('scroll', queueDeck, {passive:true});
addEventListener('resize', queueDeck);

const thread = byId('thread');
const ctx = thread.getContext('2d');
let threadVisible = false;
let animation = 0;
let lastDraw = -Infinity;
function drawThread(time) {
  animation = 0;
  const width = thread.clientWidth;
  const height = thread.clientHeight;
  if (!width || !height || !ctx) return;
  if (time - lastDraw >= 32 || reducedMotion.matches) {
    lastDraw = time;
    const density = Math.min(devicePixelRatio || 1,2);
    if (thread.width !== Math.round(width*density) || thread.height !== Math.round(height*density)) {
      thread.width = Math.round(width*density);
      thread.height = Math.round(height*density);
    }
    ctx.setTransform(density,0,0,density,0,0);
    ctx.clearRect(0,0,width,height);
    const phase = reducedMotion.matches ? 0 : time * .00024;
    for (let strand = 0; strand < 38; strand++) {
      const v = (strand / 37 - .5) * 2;
      ctx.beginPath();
      ctx.strokeStyle = strand % 4 === 0 ? '#126345' : 'rgba(43,98,65,.47)';
      ctx.lineWidth = .7;
      for (let x = 0; x <= width; x += 2) {
        const u = x / width;
        const twist = u * Math.PI * 2.4 + phase;
        const y = height * .5 + Math.sin(twist) * height * .16 + v * Math.cos(twist) * height * .32;
        if (x === 0) ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
  }
  if (threadVisible && !document.hidden && !reducedMotion.matches) animation = requestAnimationFrame(drawThread);
}
function refreshThread() {
  cancelAnimationFrame(animation);
  if (threadVisible && !document.hidden) animation = requestAnimationFrame(drawThread);
}
new IntersectionObserver(([entry]) => {
  threadVisible = entry.isIntersecting;
  refreshThread();
}).observe(thread);
reducedMotion.addEventListener('change', refreshThread);
document.addEventListener('visibilitychange', refreshThread);
addEventListener('resize', refreshThread);
