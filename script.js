/**
 * María & Wilder - Script completo
 * Sistema de álbum interactivo con múltiples páginas y navegación
 */

/* =====================================================
   RECUERDOS — ahora vienen de Firebase (o del modo demo
   en memories.js). Ya no se editan aquí.
   ===================================================== */

let MEMORIES = []; // se llena en tiempo real vía MemoriesAPI.subscribe()

/* =====================================================
   CONFIGURACIÓN DE PLAYLIST
   ===================================================== */

const AUDIO_PLAYLIST = [
  "canciones/cancion1.mp3",
];

/* =====================================================
   ESTADO GLOBAL
   ===================================================== */

let bookState = {
  currentSpread: 0, // índice del spread (pareja izquierda/derecha) visible
  totalSpreads: 0,  // total de spreads del libro abierto
  pages: [],        // lista plana de páginas de contenido
  isMuted: false,
  currentSongIdx: 0
};

let audioPlayer = null;

/* =====================================================
   STARFIELD
   ===================================================== */

const canvas = document.getElementById('starfield');
const ctx = canvas.getContext('2d');
let stars = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function initStars() {
  stars = [];
  const starColors = [
    'rgba(200,220,255,',
    'rgba(255,240,200,',
    'rgba(220,220,255,',
    'rgba(255,255,255,',
    'rgba(200,240,220,',
  ];
  for (let i = 0; i < 420; i++) {
    stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.8 + 0.2,
      a: Math.random(),
      speed: Math.random() * 0.007 + 0.002,
      phase: Math.random() * Math.PI * 2,
      color: starColors[Math.floor(Math.random() * starColors.length)]
    });
  }
}

function drawStars(t) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  skyGrad.addColorStop(0, 'rgba(2,5,18,0.15)');
  skyGrad.addColorStop(0.5, 'rgba(4,8,25,0.08)');
  skyGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const mw = ctx.createLinearGradient(
    canvas.width * 0.1, canvas.height * 0.0,
    canvas.width * 0.9, canvas.height * 0.7
  );
  mw.addColorStop(0, 'transparent');
  mw.addColorStop(0.3, 'rgba(80,100,180,0.05)');
  mw.addColorStop(0.5, 'rgba(100,120,200,0.09)');
  mw.addColorStop(0.7, 'rgba(80,100,180,0.05)');
  mw.addColorStop(1, 'transparent');
  ctx.fillStyle = mw;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const moonGlow = ctx.createRadialGradient(
    canvas.width * 0.82, canvas.height * 0.12, 0,
    canvas.width * 0.82, canvas.height * 0.12, canvas.width * 0.18
  );
  moonGlow.addColorStop(0, 'rgba(240,220,150,0.06)');
  moonGlow.addColorStop(1, 'transparent');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  stars.forEach(s => {
    s.a = 0.35 + 0.65 * Math.sin(t * s.speed + s.phase);
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `${s.color}${s.a.toFixed(2)})`;
    ctx.fill();
    if (s.r > 1.2) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = `${s.color}${(s.a * 0.15).toFixed(2)})`;
      ctx.fill();
    }
  });

  requestAnimationFrame(drawStars);
}

resizeCanvas();
initStars();
requestAnimationFrame(drawStars);
window.addEventListener('resize', () => {
  resizeCanvas();
  initStars();
});

/* =====================================================
   FAIRY LIGHTS
   ===================================================== */

const fairyContainer = document.getElementById('fairy-lights');
for (let i = 0; i < 28; i++) {
  const l = document.createElement('div');
  l.className = 'fairy-light';
  l.style.setProperty('--dur', (1.5 + Math.random() * 2) + 's');
  l.style.setProperty('--delay', (Math.random() * 2) + 's');
  fairyContainer.appendChild(l);
}

/* =====================================================
   FLOATING PARTICLES
   ===================================================== */

const particlesWrap = document.getElementById('particles');
for (let i = 0; i < 20; i++) {
  const p = document.createElement('div');
  p.className = 'particle';
  const size = Math.random() * 3 + 1;
  p.style.cssText = `
    width:${size}px; height:${size}px;
    left:${Math.random() * 100}vw;
    --dur:${8 + Math.random() * 10}s;
    --delay:${Math.random() * 10}s;
    opacity:0;
  `;
  particlesWrap.appendChild(p);
}

/* =====================================================
   INTRO → MAIN TRANSITION
   ===================================================== */

document.getElementById('enter-btn').addEventListener('click', () => {
  document.getElementById('intro').classList.add('hidden');
  const main = document.getElementById('main');
  main.style.display = 'block';
  setTimeout(() => main.classList.add('visible'), 50);
});

/* =====================================================
   BUILD CAROUSEL
   ===================================================== */

const track = document.getElementById('carousel-track');
let carouselBuilt = false;

function buildCarousel(memoryList) {
  track.innerHTML = '';
  // Lista visual = recuerdos reales + 1 marco vacío al final para agregar uno nuevo
  const visualList = [...memoryList, { isAddCard: true }];
  const doubled = [...visualList, ...visualList];

  doubled.forEach((item, idx) => {
    const rot = (Math.random() * 6 - 3).toFixed(1);
    const realIdx = idx % visualList.length;

    const frame = document.createElement('div');
    frame.className = 'photo-frame';
    frame.style.setProperty('--rot', rot + 'deg');
    frame.dataset.idx = realIdx;

    const ropes = document.createElement('div');
    ropes.className = 'frame-ropes';
    ropes.innerHTML = `
      <svg viewBox="0 0 100 92" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M 15 88 C 28 68, 55 64, 48 44 C 40 28, 60 18, 50 4" stroke="#4a3820" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M 15 88 C 28 68, 55 64, 48 44 C 40 28, 60 18, 50 4" stroke="#9a8050" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-dasharray="5 6" opacity="0.6"/>
        <path d="M 85 88 C 72 68, 45 64, 52 44 C 60 28, 40 18, 50 4" stroke="#5a4428" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M 85 88 C 72 68, 45 64, 52 44 C 60 28, 40 18, 50 4" stroke="#8b7552" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-dasharray="5 6" opacity="0.55"/>
        <line x1="46" y1="8" x2="38" y2="2" stroke="#8b7552" stroke-width="1.3" stroke-linecap="round" opacity="0.7"/>
        <line x1="54" y1="9" x2="62" y2="3" stroke="#8b7552" stroke-width="1.3" stroke-linecap="round" opacity="0.7"/>
        <line x1="50" y1="6" x2="50" y2="0" stroke="#7a6040" stroke-width="1.6" stroke-linecap="round" opacity="0.75"/>
        <ellipse cx="15" cy="88" rx="4" ry="3" fill="#5a4428"/>
        <ellipse cx="85" cy="88" rx="4" ry="3" fill="#5a4428"/>
      </svg>`;

    const border = document.createElement('div');
    border.className = 'frame-border';

    const inner = document.createElement('div');
    inner.className = 'frame-inner';

    const memory = item.isAddCard ? null : item;
    const coverSrc = memory ? (memory.coverImage || '') : '';

    if (coverSrc) {
      const img = document.createElement('img');
      img.src = coverSrc;
      img.alt = memory.caption || '';
      img.draggable = false;
      inner.appendChild(img);
    } else if (item.isAddCard) {
      inner.innerHTML = `
        <div class="frame-placeholder frame-placeholder-add">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          <span>Agrega un<br/>nuevo recuerdo</span>
        </div>`;
    } else {
      inner.innerHTML = `
        <div class="frame-placeholder">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <path d="M21 15l-5-5L5 21"/>
          </svg>
          <span>Agrega tu<br/>foto aquí</span>
        </div>`;
    }

    const caption = document.createElement('div');
    caption.className = 'frame-caption';
    caption.innerHTML = `<span>${memory ? (memory.caption || '') : 'Nuevo recuerdo'}</span>`;

    inner.appendChild(caption);
    border.appendChild(inner);
    frame.appendChild(ropes);
    frame.appendChild(border);
    track.appendChild(frame);

    frame.addEventListener('click', () => {
      if (item.isAddCard) {
        openFormModal();
      } else {
        openBook(memory);
      }
    });
  });
}

function refreshCarousel(memoryList) {
  MEMORIES = memoryList;
  const wasNearStart = !carouselBuilt;
  buildCarousel(memoryList);
  carouselBuilt = true;
}

MemoriesAPI.subscribe(refreshCarousel);

/* =====================================================
   DRAG-TO-SCROLL CAROUSEL CON MOMENTUM PROPORCIONAL
   ===================================================== */

let carouselOffset = 0;
let carouselVelocity = 0;
let isDragging = false;
let dragStartX = 0;
let dragLastX = 0;
let dragLastTime = 0;
let dragRawVelocity = 0;
let rafId = null;

function getHalfWidth() {
  return track.scrollWidth / 2;
}

function carouselLoop() {
  const halfW = getHalfWidth();

  if (!isDragging) {
    carouselOffset += 0.45;

    if (Math.abs(carouselVelocity) > 0.05) {
      carouselOffset -= carouselVelocity;
      carouselVelocity *= 0.91;
    } else {
      carouselVelocity = 0;
    }
  }

  if (halfW > 0 && carouselOffset >= halfW) {
    carouselOffset -= halfW;
  } else if (carouselOffset < 0) {
    carouselOffset += halfW;
  }

  track.style.transform = `translateX(${-carouselOffset}px)`;
  rafId = requestAnimationFrame(carouselLoop);
}

carouselLoop();

track.addEventListener('mousedown', (e) => {
  isDragging = true;
  dragStartX  = e.clientX;
  dragLastX   = e.clientX;
  dragLastTime = performance.now();
  dragRawVelocity = 0;
  track.style.cursor = 'grabbing';
  e.preventDefault();
});

window.addEventListener('mousemove', (e) => {
  if (!isDragging) return;
  const now = performance.now();
  const dt  = now - dragLastTime;
  if (dt > 0) {
    dragRawVelocity = (dragLastX - e.clientX) / dt;
  }
  dragLastX   = e.clientX;
  dragLastTime = now;
  carouselOffset += (e.movementX === undefined ? 0 : -e.movementX);
});

window.addEventListener('mouseup', () => {
  if (!isDragging) return;
  isDragging = false;
  track.style.cursor = 'grab';
  const velocityMagnitude = Math.abs(dragRawVelocity);
  const amplification = 12 + Math.min(velocityMagnitude * 8, 16);
  carouselVelocity = -dragRawVelocity * amplification;
});

track.addEventListener('touchstart', (e) => {
  isDragging = true;
  dragLastX   = e.touches[0].clientX;
  dragLastTime = performance.now();
  dragRawVelocity = 0;
}, { passive: true });

track.addEventListener('touchmove', (e) => {
  if (!isDragging) return;
  const now = performance.now();
  const dt  = now - dragLastTime;
  const cx  = e.touches[0].clientX;
  if (dt > 0) {
    dragRawVelocity = (dragLastX - cx) / dt;
  }
  const movX = cx - dragLastX;
  carouselOffset -= movX;
  dragLastX   = cx;
  dragLastTime = now;
}, { passive: true });

track.addEventListener('touchend', () => {
  isDragging = false;
  const velocityMagnitude = Math.abs(dragRawVelocity);
  const amplification = 12 + Math.min(velocityMagnitude * 8, 16);
  carouselVelocity = -dragRawVelocity * amplification;
});

/* =====================================================
   LIBRO — SISTEMA DE "SPREADS" (sin páginas repetidas)

   MODELO:
   - "pages[]" es la lista plana de TODAS las páginas de contenido:
       pages[0]            = portada (foto + título)
       pages[1..N]         = páginas de texto/fotos intercaladas
   - Un "spread" es la pareja {left, right} que se ve a la vez.
   - spread 0   = { left: null (cubierta cerrada), right: pages[0] }
   - spread s≥1 = { left: pages[2s-1], right: pages[2s] }
   - Cada página de pages[] se usa UNA sola vez en toda la
     secuencia de spreads, así que nunca se repite una hoja.
   - El título solo aparece en pages[0] (la portada). Las páginas
     de texto que siguen no llevan encabezado, solo continúan
     la historia.
   - En móvil no se usan spreads: todo el contenido se muestra en
     un solo scroll continuo, con la portada fija arriba.
   ===================================================== */

const modal = document.getElementById('book-modal');
const bookEl = document.getElementById('book');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function isMobileBook() {
  return window.matchMedia('(max-width: 768px)').matches;
}

/**
 * Convierte los "blocks" de un recuerdo (párrafos y fotos intercaladas)
 * en páginas de libro, midiendo el espacio real disponible en el DOM
 * (igual que antes), pero ahora soportando fotos intercaladas.
 */
function paginateBlocksToFit(blocks) {
  const items = (blocks || [])
    .filter(b => (b.type === 'paragraph' && b.text && b.text.trim()) || (b.type === 'photo' && b.url))
    .map(b => b.type === 'paragraph'
      ? { kind: 'paragraph', text: b.text.replace(/\s+/g, ' ').trim(), continued: false }
      : { kind: 'photo', url: b.url });

  if (items.length === 0) return [];

  // Sonda: clon de una página real para medir cuánto contenido cabe
  const probeSheet = document.createElement('div');
  probeSheet.className = 'book-page-probe';
  probeSheet.style.cssText = `
    position: absolute;
    visibility: hidden;
    pointer-events: none;
    width: 50%;
    height: 100%;
    padding: 2rem;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
  `;
  probeSheet.innerHTML = `<div class="book-text-content" id="__probe_text" style="flex:1 1 auto; min-height:0; overflow:hidden;"></div>`;
  bookEl.appendChild(probeSheet);
  const probeText = probeSheet.querySelector('#__probe_text');

  function itemHtml(it) {
    if (it.kind === 'photo') {
      return `<img class="book-block-img" src="${it.url}" alt="">`;
    }
    return `<p style="margin:0 0 1em 0; font-family:'Cormorant Garamond',serif; font-style:italic; line-height:1.8; color:#3a2a10; font-size:1rem;">${escapeHtml(it.text)}</p>`;
  }
  function fits(trialItems) {
    probeText.innerHTML = trialItems.map(itemHtml).join('');
    return probeText.scrollHeight <= probeText.clientHeight + 2;
  }

  const pages = [];
  let pageItems = [];
  let queue = [...items];

  while (queue.length > 0) {
    const next = queue.shift();
    const trial = [...pageItems, next];

    if (fits(trial)) {
      pageItems = trial;
      continue;
    }

    if (pageItems.length > 0) {
      pages.push(pageItems);
      pageItems = [];
      queue.unshift(next);
      continue;
    }

    if (next.kind === 'photo') {
      // La foto sola no cabe en una página vacía (caso extremo): la
      // dejamos pasar igual para no perderla, el navegador la ajustará.
      pages.push([next]);
      continue;
    }

    // Partir el párrafo por palabras con búsqueda binaria
    const words = next.text.split(' ');
    let lo = 1, hi = words.length, best = 1;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      const candidate = { kind: 'paragraph', text: words.slice(0, mid).join(' '), continued: next.continued };
      if (fits([candidate])) { best = mid; lo = mid + 1; }
      else { hi = mid - 1; }
    }
    const firstPart = { kind: 'paragraph', text: words.slice(0, best).join(' '), continued: next.continued };
    const restText = words.slice(best).join(' ');
    pages.push([firstPart]);
    if (restText) queue.unshift({ kind: 'paragraph', text: restText, continued: true });
  }

  if (pageItems.length > 0) pages.push(pageItems);

  bookEl.removeChild(probeSheet);
  return pages;
}

/**
 * Renderiza el HTML interno de una página de contenido.
 */
function renderPageHTML(data) {
  if (!data) {
    return `<div style="display:flex;height:100%;align-items:center;justify-content:center;color:#5a3a1a;font-size:2rem;">✦</div>`;
  }
  if (data.type === 'cover') {
    if (data.src) {
      return `
        <h3 class="book-story-title">${escapeHtml(data.title)}</h3>
        <img src="${data.src}" class="book-img" alt="${escapeHtml(data.title)}">`;
    }
    return `
      <h3 class="book-story-title">${escapeHtml(data.title)}</h3>
      <div class="book-img-placeholder">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width:60px;height:60px;opacity:0.3;color:#5a3a1a;">
          <rect x="3" y="3" width="18" height="18" rx="2"/>
          <circle cx="8.5" cy="8.5" r="1.5"/>
          <path d="M21 15l-5-5L5 21"/>
        </svg>
        <p style="color:#5a3a1a;opacity:0.5;font-style:italic;margin-top:0.5rem;">Sin foto aún</p>
      </div>`;
  }
  // type === 'content' (texto y/o fotos intercaladas, SIN título)
  const html = data.items
    .map(it => it.kind === 'photo'
      ? `<img class="book-block-img" src="${it.url}" alt="">`
      : `<p${it.continued ? ' class="continued"' : ''}>${escapeHtml(it.text)}</p>`)
    .join('');
  return `<div class="book-text-content">${html}</div>`;
}

/* ---------- Spreads ---------- */

function getTotalSpreads(pages) {
  if (pages.length <= 1) return 1;
  return 1 + Math.ceil((pages.length - 1) / 2);
}

function getSpread(spreadIndex, pages) {
  if (spreadIndex === 0) return { left: null, right: pages[0] || null };
  const leftIdx = 2 * spreadIndex - 1;
  const rightIdx = 2 * spreadIndex;
  return { left: pages[leftIdx] || null, right: pages[rightIdx] || null };
}

/**
 * openBook — abre el libro para un recuerdo dado.
 */
function openBook(memory) {
  const storyPages = paginateBlocksToFit(memory.blocks);

  bookState.pages = [];
  bookState.pages.push({ type: 'cover', src: memory.coverImage, title: memory.title });
  storyPages.forEach(items => bookState.pages.push({ type: 'content', items }));

  bookState.totalSpreads = getTotalSpreads(bookState.pages);
  bookState.currentSpread = 0;

  if (isMobileBook()) {
    renderMobileBook(memory, bookState.pages);
  } else {
    bookEl.innerHTML = `
      <div class="book-spread">
        <div class="book-left-panel" id="book-left-panel">
          <div class="book-cover-left"></div>
        </div>
        <div class="book-spine-bar"></div>
        <div class="book-right-panel" id="book-right-panel"></div>
      </div>
      <div class="book-flip-sheet" id="book-flip-sheet" style="display:none;">
        <div class="flip-front" id="flip-front"></div>
        <div class="flip-back"  id="flip-back"></div>
      </div>`;
    renderCurrentSpread();
  }

  updateNavButtons();
  modal.classList.add('open');
}

/**
 * Modo móvil: todo el contenido en un solo scroll, foto de portada fija arriba.
 */
function renderMobileBook(memory, pages) {
  const contentHtml = pages.slice(1).map(p => renderPageHTML(p)).join('');
  bookEl.innerHTML = `
    <div class="book-mobile-scroll">
      <div class="book-mobile-cover">
        ${memory.coverImage
          ? `<img src="${memory.coverImage}" alt="${escapeHtml(memory.title)}">`
          : `<div class="book-img-placeholder" style="height:100%;"><p style="color:#cbb88a;opacity:0.6;font-style:italic;">Sin foto aún</p></div>`}
        <h3 class="book-story-title book-mobile-title">${escapeHtml(memory.title)}</h3>
      </div>
      <div class="book-mobile-text">${contentHtml || '<p style="opacity:0.5;">Esta historia aún no tiene texto.</p>'}</div>
    </div>`;
}

/**
 * Pinta el spread actual (izquierda + derecha) sin animación. Solo PC.
 */
function renderCurrentSpread() {
  const leftPanel  = document.getElementById('book-left-panel');
  const rightPanel = document.getElementById('book-right-panel');
  if (!leftPanel || !rightPanel) return;

  const spread = getSpread(bookState.currentSpread, bookState.pages);

  leftPanel.innerHTML = spread.left
    ? `<div class="page-surface page-left">${renderPageHTML(spread.left)}</div>`
    : `<div class="page-surface page-left book-cover-left"></div>`;

  rightPanel.innerHTML = spread.right
    ? `<div class="page-surface page-right">${renderPageHTML(spread.right)}</div>`
    : `<div class="page-surface page-right book-cover-right"></div>`;
}

/**
 * Avanza un spread completo (dos páginas nuevas) con animación de volteo.
 */
function nextPage() {
  if (isMobileBook()) return;
  if (bookState.currentSpread >= bookState.totalSpreads - 1) return;

  const flipSheet  = document.getElementById('book-flip-sheet');
  const flipFront  = document.getElementById('flip-front');
  const flipBack   = document.getElementById('flip-back');
  const rightPanel = document.getElementById('book-right-panel');

  const curSpread = getSpread(bookState.currentSpread, bookState.pages);
  const newSpread = getSpread(bookState.currentSpread + 1, bookState.pages);

  flipFront.innerHTML = `<div class="page-surface page-right">${renderPageHTML(curSpread.right)}</div>`;
  flipBack.innerHTML  = `<div class="page-surface page-left">${renderPageHTML(newSpread.left)}</div>`;

  rightPanel.style.visibility = 'hidden';
  flipSheet.style.display = 'block';
  flipSheet.classList.remove('flipping-forward', 'flipping-back');
  void flipSheet.offsetWidth;
  flipSheet.classList.add('flipping-forward');

  flipSheet.addEventListener('animationend', () => {
    flipSheet.style.display = 'none';
    flipSheet.classList.remove('flipping-forward');
    rightPanel.style.visibility = '';

    bookState.currentSpread += 1;
    renderCurrentSpread();
    updateNavButtons();
  }, { once: true });
}

/**
 * Retrocede un spread completo con animación de volteo inverso.
 */
function prevPage() {
  if (isMobileBook()) return;
  if (bookState.currentSpread <= 0) return;

  const flipSheet = document.getElementById('book-flip-sheet');
  const flipFront = document.getElementById('flip-front');
  const flipBack  = document.getElementById('flip-back');
  const leftPanel = document.getElementById('book-left-panel');

  const curSpread = getSpread(bookState.currentSpread, bookState.pages);
  const newSpread = getSpread(bookState.currentSpread - 1, bookState.pages);

  flipBack.innerHTML  = `<div class="page-surface page-right">${renderPageHTML(curSpread.left)}</div>`;
  flipFront.innerHTML = `<div class="page-surface page-left">${renderPageHTML(newSpread.left)}</div>`;

  leftPanel.style.visibility = 'hidden';
  flipSheet.style.display = 'block';
  flipSheet.classList.remove('flipping-forward', 'flipping-back');
  void flipSheet.offsetWidth;
  flipSheet.classList.add('flipping-back');

  flipSheet.addEventListener('animationend', () => {
    flipSheet.style.display = 'none';
    flipSheet.classList.remove('flipping-back');
    leftPanel.style.visibility = '';

    bookState.currentSpread -= 1;
    renderCurrentSpread();
    updateNavButtons();
  }, { once: true });
}

function updateNavButtons() {
  const prevBtn = document.getElementById('book-prev-btn');
  const nextBtn = document.getElementById('book-next-btn');
  const nav = document.querySelector('.book-nav');
  const mobile = isMobileBook();
  if (nav) nav.style.display = mobile ? 'none' : 'flex';
  if (prevBtn) prevBtn.disabled = bookState.currentSpread <= 0;
  if (nextBtn) nextBtn.disabled = bookState.currentSpread >= bookState.totalSpreads - 1;
}

/* =====================================================
   AUDIO
   ===================================================== */

function initAudioPlayer() {
  audioPlayer = document.getElementById('main-audio');
  if (!audioPlayer) return;

  if (AUDIO_PLAYLIST.length > 0) {
    audioPlayer.src = AUDIO_PLAYLIST[0];
  }

  audioPlayer.addEventListener('ended', () => {
    bookState.currentSongIdx = (bookState.currentSongIdx + 1) % AUDIO_PLAYLIST.length;
    audioPlayer.src = AUDIO_PLAYLIST[bookState.currentSongIdx];
    audioPlayer.play().catch(err => console.error("Error al saltar de canción:", err));
  });
}

document.getElementById('playlist-btn').addEventListener('click', () => {
  if (!audioPlayer) return;

  if (audioPlayer.paused) {
    audioPlayer.play().then(() => {
      document.getElementById('playlist-btn').innerText = "Reproduciendo... ♪";
    }).catch(err => {
      console.error("Error al reproducir:", err);
      alert("No se pudo reproducir. Verifica que tus archivos MP3 estén en la carpeta 'canciones' y que los nombres en script.js sean exactos.");
    });
  } else {
    audioPlayer.pause();
    document.getElementById('playlist-btn').innerText = "Nuestras Canciones ✦";
  }
});

/* =====================================================
   FORMULARIO — Agregar recuerdo (PIN + título + portada +
   párrafos/fotos intercalados, en orden libre)
   ===================================================== */

const formModal       = document.getElementById('form-modal');
const stepPin         = document.getElementById('form-step-pin');
const stepMemory      = document.getElementById('form-step-memory');
const stepSuccess     = document.getElementById('form-step-success');
const pinInput        = document.getElementById('pin-input');
const pinError        = document.getElementById('pin-error');
const blocksContainer = document.getElementById('memory-blocks');
const memoryError     = document.getElementById('memory-error');
const coverInput      = document.getElementById('memory-cover');
const coverPreview    = document.getElementById('memory-cover-preview');

let formBlocks = []; // [{kind:'paragraph', text:''} | {kind:'photo', file:File, previewUrl:''}]
let formCoverFile = null;

function resetFormModal() {
  pinInput.value = '';
  pinError.style.display = 'none';
  document.getElementById('memory-title').value = '';
  document.getElementById('memory-caption').value = '';
  coverInput.value = '';
  coverPreview.innerHTML = '';
  formCoverFile = null;
  formBlocks = [];
  memoryError.style.display = 'none';
  blocksContainer.innerHTML = '';
  stepPin.style.display = 'block';
  stepMemory.style.display = 'none';
  stepSuccess.style.display = 'none';
  addParagraphBlock(); // siempre arranca con un párrafo listo para escribir
}

function openFormModal() {
  resetFormModal();
  formModal.classList.add('open');
}

function closeFormModal() {
  formModal.classList.remove('open');
}

document.getElementById('form-close').addEventListener('click', closeFormModal);
formModal.addEventListener('click', (e) => {
  if (e.target === formModal) closeFormModal();
});

/* ---------- Paso 1: PIN ---------- */
function submitPin() {
  if (MemoriesAPI.checkPin(pinInput.value.trim())) {
    pinError.style.display = 'none';
    stepPin.style.display = 'none';
    stepMemory.style.display = 'block';
  } else {
    pinError.style.display = 'block';
    pinInput.value = '';
    pinInput.focus();
  }
}
document.getElementById('pin-submit').addEventListener('click', submitPin);
pinInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') submitPin(); });

/* ---------- Paso 2: foto de portada ---------- */
coverInput.addEventListener('change', () => {
  const file = coverInput.files[0];
  if (!file) return;
  formCoverFile = file;
  const reader = new FileReader();
  reader.onload = () => {
    coverPreview.innerHTML = `<img src="${reader.result}" alt="Portada">`;
  };
  reader.readAsDataURL(file);
});

/* ---------- Paso 2: bloques de la historia (párrafo / foto) ---------- */
function renderBlocksList() {
  blocksContainer.innerHTML = '';
  formBlocks.forEach((block, idx) => {
    const row = document.createElement('div');
    row.className = 'form-block-row';

    if (block.kind === 'paragraph') {
      row.innerHTML = `
        <textarea class="form-textarea" placeholder="Escribe aquí esta parte de la historia..." rows="3"></textarea>
        <button type="button" class="form-block-remove" title="Quitar">✕</button>`;
      const textarea = row.querySelector('textarea');
      textarea.value = block.text || '';
      textarea.addEventListener('input', () => { block.text = textarea.value; });
    } else {
      row.innerHTML = `
        <div class="form-block-photo-preview">
          <img src="${block.previewUrl}" alt="Foto del recuerdo">
        </div>
        <button type="button" class="form-block-remove" title="Quitar">✕</button>`;
    }

    row.querySelector('.form-block-remove').addEventListener('click', () => {
      formBlocks.splice(idx, 1);
      renderBlocksList();
    });

    blocksContainer.appendChild(row);
  });
}

function addParagraphBlock() {
  formBlocks.push({ kind: 'paragraph', text: '' });
  renderBlocksList();
  // enfocar el último textarea agregado
  const textareas = blocksContainer.querySelectorAll('textarea');
  if (textareas.length) textareas[textareas.length - 1].focus();
}

function addPhotoBlock(file) {
  const reader = new FileReader();
  reader.onload = () => {
    formBlocks.push({ kind: 'photo', file, previewUrl: reader.result });
    renderBlocksList();
  };
  reader.readAsDataURL(file);
}

document.getElementById('add-paragraph-btn').addEventListener('click', addParagraphBlock);

document.getElementById('add-photo-btn').addEventListener('click', () => {
  const tempInput = document.createElement('input');
  tempInput.type = 'file';
  tempInput.accept = 'image/*';
  tempInput.addEventListener('change', () => {
    if (tempInput.files[0]) addPhotoBlock(tempInput.files[0]);
  });
  tempInput.click();
});

/* ---------- Paso 2: guardar ---------- */
const saveBtn = document.getElementById('memory-save-btn');

async function saveMemory() {
  const title = document.getElementById('memory-title').value.trim();
  const caption = document.getElementById('memory-caption').value.trim();

  if (!title) {
    memoryError.textContent = 'Ponle un título a tu recuerdo.';
    memoryError.style.display = 'block';
    return;
  }
  const hasContent = formBlocks.some(b =>
    (b.kind === 'paragraph' && b.text.trim()) || b.kind === 'photo'
  );
  if (!hasContent) {
    memoryError.textContent = 'Agrega al menos un párrafo o una foto a la historia.';
    memoryError.style.display = 'block';
    return;
  }

  memoryError.style.display = 'none';
  saveBtn.disabled = true;
  saveBtn.textContent = 'Guardando...';

  try {
    let coverImage = '';
    if (formCoverFile) {
      coverImage = await MemoriesAPI.uploadImage(formCoverFile);
    }

    const blocksToSave = [];
    for (const b of formBlocks) {
      if (b.kind === 'paragraph') {
        if (b.text.trim()) blocksToSave.push({ type: 'paragraph', text: b.text.trim() });
      } else {
        const url = await MemoriesAPI.uploadImage(b.file);
        blocksToSave.push({ type: 'photo', url });
      }
    }

    await MemoriesAPI.addMemory({
      title,
      caption,
      coverImage,
      blocks: blocksToSave
    });

    stepMemory.style.display = 'none';
    stepSuccess.style.display = 'block';
  } catch (err) {
    console.error('Error guardando recuerdo:', err);
    memoryError.textContent = 'Algo salió mal al guardar. Intenta de nuevo.';
    memoryError.style.display = 'block';
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Guardar recuerdo ✦';
  }
}

saveBtn.addEventListener('click', saveMemory);
document.getElementById('success-close-btn').addEventListener('click', closeFormModal);

/* =====================================================
   DOMContentLoaded
   ===================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const prevBtn = document.getElementById('book-prev-btn');
  const nextBtn = document.getElementById('book-next-btn');

  if (prevBtn) prevBtn.addEventListener('click', prevPage);
  if (nextBtn) nextBtn.addEventListener('click', nextPage);

  initAudioPlayer();
  adaptTextColorToPhoto();

  const musicToggle = document.getElementById('music-toggle');
  if (musicToggle) {
    musicToggle.addEventListener('click', () => {
      if (!audioPlayer) return;
      bookState.isMuted = !bookState.isMuted;
      audioPlayer.muted = bookState.isMuted;
      musicToggle.textContent = bookState.isMuted ? '🔇' : '🔊';
    });
  }
});

/* =====================================================
   COLOR ADAPTATIVO
   ===================================================== */

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  const d = max - min;
  if (d === 0) {
    h = 0; s = 0;
  } else {
    s = d / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case r: h = ((g - b) / d) % 6; break;
      case g: h = (b - r) / d + 2; break;
      default: h = (r - g) / d + 4; break;
    }
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: s * 100, l: l * 100 };
}

function adaptTextColorToPhoto() {
  // Con auroras boreales como fondo, usamos un color fijo elegante
  // ya que no hay foto de fondo que analizar
  const root = document.documentElement.style;
  root.setProperty('--adaptive-text', 'hsl(175, 60%, 80%)');
  root.setProperty('--adaptive-glow', 'hsla(175, 60%, 80%, 0.4)');
  root.setProperty('--adaptive-accent', 'hsl(280, 65%, 78%)');
}

/* =====================================================
   NAVEGACIÓN POR TECLADO
   ===================================================== */

document.addEventListener('keydown', (e) => {
  if (modal.classList.contains('open')) {
    if (e.key === 'ArrowRight') nextPage();
    else if (e.key === 'ArrowLeft') prevPage();
    else if (e.key === 'Escape') modal.classList.remove('open');
  }
});

document.getElementById('book-close').addEventListener('click', () => {
  modal.classList.remove('open');
});

modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.classList.remove('open');
});

let lastIsMobileBook = isMobileBook();
window.addEventListener('resize', () => {
  if (!modal.classList.contains('open')) { lastIsMobileBook = isMobileBook(); return; }
  const nowMobile = isMobileBook();
  if (nowMobile !== lastIsMobileBook) {
    lastIsMobileBook = nowMobile;
    const currentMemory = MEMORIES.find(m => m.title === bookState.pages?.[0]?.title);
    if (currentMemory) openBook(currentMemory);
  }
});

/* =====================================================
   CURSOR SPARKLE
   ===================================================== */

document.addEventListener('mousemove', (e) => {
  if (Math.random() > 0.88) {
    const spark = document.createElement('div');
    const randomX = (Math.random() * 20 - 10);
    const randomY = (Math.random() * 20 - 10);

    spark.style.cssText = `
      position:fixed; pointer-events:none; z-index:9999;
      left:${e.clientX}px; top:${e.clientY}px;
      width:4px; height:4px; border-radius:50%;
      background:rgba(240,208,128,0.8);
      transform:translate(-50%,-50%);
      animation:sparkFade 0.8s ease forwards;
    `;

    spark.style.setProperty('--randomX', randomX + 'px');
    spark.style.setProperty('--randomY', randomY + 'px');

    document.body.appendChild(spark);
    setTimeout(() => spark.remove(), 800);
  }
});

const sparkStyle = document.createElement('style');
sparkStyle.textContent = `
  @keyframes sparkFade {
    0% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
    100% { opacity: 0; transform: translate(calc(-50% + var(--randomX)), calc(-50% - 20px)) scale(0); }
  }
`;
document.head.appendChild(sparkStyle);

console.log('✓ Script de María & Wilder cargado correctamente');