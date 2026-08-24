// ============ NAV ============
const nav = document.getElementById('nav');
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 8);
}, { passive: true });

navToggle.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', open);
  navToggle.classList.toggle('active', open);
});

mobileMenu.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// ============ SCROLL REVEALS ============
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.reveal, .reveal-stagger').forEach(el => {
  if (reduceMotion) {
    el.classList.add('in');
  } else {
    revealObserver.observe(el);
  }
});

// ============ ANIMATED COUNTERS ============
function animateCount(el) {
  const target = parseInt(el.dataset.count, 10);
  const suffix = el.dataset.suffix || '';
  const duration = 1400;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(target * eased);
    el.textContent = value + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const countObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      if (reduceMotion) {
        entry.target.textContent = entry.target.dataset.count + (entry.target.dataset.suffix || '');
      } else {
        animateCount(entry.target);
      }
      countObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });

document.querySelectorAll('.impact-num').forEach(el => countObserver.observe(el));

// ============ SCROLL PROGRESS BAR ============
const progressBar = document.getElementById('scrollProgress');
function updateProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = pct + '%';
}
window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

// ============ SUBTLE CARD TILT ============
if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.tilt').forEach(card => {
    card.style.transformStyle = 'preserve-3d';
    card.style.perspective = '800px';
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `translateY(-4px) rotateX(${(-y * 3.5).toFixed(2)}deg) rotateY(${(x * 3.5).toFixed(2)}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// ============ BOOT SEQUENCE ============
const bootEl = document.getElementById('boot');
if (bootEl) {
  const bootDuration = reduceMotion ? 0 : 2100;
  setTimeout(() => {
    bootEl.classList.add('hide');
    setTimeout(() => bootEl.remove(), 700);
  }, bootDuration);
  document.body.style.overflow = reduceMotion ? '' : 'hidden';
  setTimeout(() => { document.body.style.overflow = ''; }, bootDuration + 50);
}

// ============ HUD: coords + gate toast ============
const hudPct = document.getElementById('hudPct');
const hudStop = document.getElementById('hudStop');
const hudToast = document.getElementById('hudToast');

const gateStops = [
  { at: 0.10, label: 'DATA ENGINEER · TCS' },
  { at: 0.30, label: 'BA & DESIGNER · TCS' },
  { at: 0.55, label: 'SUPPLY CHAIN · PGD' },
  { at: 0.80, label: 'ASSOC. PM · TVS SCS' },
];
let lastGateShown = -1;
let toastTimer = null;

function updateHud() {
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  const p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;

  if (hudPct) hudPct.textContent = Math.round(p * 100) + '%';

  let currentStop = null;
  let currentIdx = -1;
  gateStops.forEach((g, i) => { if (p >= g.at) { currentStop = g; currentIdx = i; } });
  if (hudStop) hudStop.textContent = currentStop ? currentStop.label.split(' · ')[0] : '—';

  if (currentIdx !== -1 && currentIdx !== lastGateShown) {
    lastGateShown = currentIdx;
    if (hudToast) {
      hudToast.textContent = 'REACHED — ' + gateStops[currentIdx].label;
      hudToast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => hudToast.classList.remove('show'), 2600);
    }
  }
}
window.addEventListener('scroll', updateHud, { passive: true });
updateHud();

// ============ HUD: live shipment tracker (radar + list) ============
const radarCanvas = document.getElementById('hudRadar');
const trackerList = document.getElementById('trackerList');

const shipments = [
  { id: 'ORD-4471', route: 'Chennai → Coimbatore', angle: 0.6,  dist: 0.7, status: 'In Transit' },
  { id: 'ORD-4488', route: 'Bengaluru → Chennai',   angle: 2.3,  dist: 0.45, status: 'In Transit' },
  { id: 'ORD-4502', route: 'Madurai → Trichy',       angle: 3.8,  dist: 0.85, status: 'Delayed' },
  { id: 'ORD-4519', route: 'Chennai → Hyderabad',    angle: 5.2,  dist: 0.6, status: 'In Transit' },
];

if (trackerList) {
  trackerList.innerHTML = shipments.map((s, i) =>
    `<div class="tracker-item" id="tItem${i}"><span class="tdot"></span>${s.id} · ${s.status}</div>`
  ).join('');
}

if (radarCanvas && !reduceMotion) {
  const ctx = radarCanvas.getContext('2d');
  const size = radarCanvas.width;
  const cx = size / 2, cy = size / 2, r = size / 2 - 4;
  let angle = 0;
  const pings = shipments.map(() => 0); // ping flash strength per shipment

  function angleDiff(a, b) {
    let d = Math.abs(a - b) % (Math.PI * 2);
    return d > Math.PI ? Math.PI * 2 - d : d;
  }

  function drawRadar() {
    ctx.clearRect(0, 0, size, size);

    // rings
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1;
    [0.33, 0.66, 1].forEach(f => {
      ctx.beginPath();
      ctx.arc(cx, cy, r * f, 0, Math.PI * 2);
      ctx.stroke();
    });
    // crosshair
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();

    // sweep wedge
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle - 0.55, angle);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,138,61,0.3)';
    ctx.fill();
    ctx.restore();

    // sweep line
    ctx.strokeStyle = '#FF8A3D';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
    ctx.stroke();

    // shipment blips — ping when the sweep passes them
    shipments.forEach((s, i) => {
      const bx = cx + Math.cos(s.angle) * r * s.dist;
      const by = cy + Math.sin(s.angle) * r * s.dist;

      const passing = angleDiff(angle % (Math.PI * 2), s.angle) < 0.12;
      if (passing) pings[i] = 1;
      pings[i] *= 0.94;

      const pulse = pings[i];
      const baseColor = s.status === 'Delayed' ? '255,122,41' : '111,140,255';

      if (pulse > 0.05) {
        ctx.beginPath();
        ctx.arc(bx, by, 3 + pulse * 9, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${baseColor},${pulse * 0.7})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(bx, by, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${baseColor},${0.7 + pulse * 0.3})`;
      ctx.fill();

      const row = document.getElementById('tItem' + i);
      if (row) row.classList.toggle('active', pulse > 0.35);
    });

    angle += 0.028;
    requestAnimationFrame(drawRadar);
  }
  drawRadar();
} else if (radarCanvas) {
  // reduced motion: draw a single static frame, no animation
  const ctx = radarCanvas.getContext('2d');
  const size = radarCanvas.width, cx = size / 2, cy = size / 2, r = size / 2 - 4;
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  [0.33, 0.66, 1].forEach(f => { ctx.beginPath(); ctx.arc(cx, cy, r * f, 0, Math.PI * 2); ctx.stroke(); });
  shipments.forEach(s => {
    ctx.beginPath();
    ctx.arc(cx + Math.cos(s.angle) * r * s.dist, cy + Math.sin(s.angle) * r * s.dist, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = s.status === 'Delayed' ? '#FF7A29' : '#6C86FF';
    ctx.fill();
  });
}
