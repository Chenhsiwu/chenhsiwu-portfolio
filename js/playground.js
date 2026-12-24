// Pixel objects based on the portfolio: each is a native project link and a toy.
(() => {
  const playground = document.querySelector('[data-playground]');
  if (!playground) return;
  const field = playground.querySelector('[data-play-field]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pieces = [];
  const artRoot = new URL('../assets/images/project-pieces/', document.currentScript.src);
  const hint = playground.querySelector('.play-hint');
  const defaultHint = 'Click a piece to explore · Drag to play.';
  const projects = [
    ['familysearch', 'FamilySearch Places', 'Places map marker'],
    ['1984-book-covers', '1984 — Conceptual Book Covers', '1984 book'],
    ['swapstyle', 'SwapStyle', 'Sunglasses flower'],
    ['flowfinder', 'Flowfinder', 'Focus timer'],
    ['save-food', 'Save Food', 'Food lifebuoy'],
    ['5aboa', '5aboa', 'Breakfast burger logo'],
    ['ournest', 'OurNest', 'Little Sprout'],
    ['mindful-adventure', 'Mindful Adventure', 'Bud flower'],
    ['kalorietrak', 'KalorieTrak', 'Nutrition dashboard'],
    ['green-and-sun', 'Green & Sun', 'Glass bottle'],
    ['handled-fan', 'Handled Fan', 'Pumpkin fan'],
    ['printmaking', 'Printmaking', 'Sun and stars print'],
    ['portraits', 'Couple Portraits', 'Portrait camera'],
    ['the-blue', 'The Blue', 'Blue pixel camera'],
  ].map(([slug, name, motif]) => ({ slug, name, motif,
    href: (document.getElementById(`work-${slug}`)?.querySelector('.project-link') || field.querySelector(`[data-project="${slug}"]`)).href,
    art: new URL(`${slug}.svg?v=blue-camera-5`, artRoot).href,
  }));
  let width = field.clientWidth;
  let height = field.clientHeight;
  let serial = 0;
  let frame = 0;
  let lastTime = 0;
  let elapsed = 0;
  let quietFrames = 0;
  let visible = false;
  let dragged = null;
  let focusedPiece = null;
  let suppressedClick = null;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function paint() {
    pieces.forEach((p) => {
      p.element.style.transform = `translate(${p.x - p.r}px, ${p.y - p.r}px) rotate(${p.angle}rad)`;
    });
  }

  function stillLife() {
    const columns = Math.max(1, Math.floor(width / 56));
    pieces.forEach((p, i) => {
      const row = Math.floor(i / columns);
      const count = Math.min(columns, pieces.length - row * columns);
      p.x = (width - count * 56) / 2 + (i % columns) * 56 + 28;
      p.y = height - p.r - row * 56;
      p.vx = p.vy = p.spin = 0;
    });
    paint();
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function wake() {
    elapsed = quietFrames = 0;
    if (motion.matches) { stop(); stillLife(); return; }
    if (!frame && visible && !document.hidden && !focusedPiece && !dragged?.pending) {
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function addPiece() {
    if (pieces.length >= 12) {
      // Keep at least one link to every project, even after many extra drops.
      const index = pieces.findIndex((p) => p !== dragged?.piece && p !== focusedPiece &&
        pieces.some((other) => other !== p && other.project === p.project));
      pieces.splice(index, 1)[0].element.remove();
    }
    const i = serial++;
    const r = 24 + (i % 3) * 2;
    const project = projects[i % projects.length];
    const element = document.createElement('a');
    element.className = 'play-piece';
    element.dataset.project = project.slug;
    element.href = project.href;
    element.title = `${project.name} — ${project.motif}`;
    element.setAttribute('aria-label', `${project.name} — ${project.motif}`);
    element.draggable = false;
    const image = document.createElement('img');
    image.className = 'piece-art';
    image.src = project.art;
    image.alt = '';
    image.draggable = false;
    element.append(image);
    element.style.width = element.style.height = `${r * 2}px`;
    field.append(element);
    pieces.push({ element, project, r,
      x: r + Math.random() * Math.max(0, width - 2 * r),
      y: -r - (i % 4) * 38,
      vx: (Math.random() - .5) * 110, vy: 0,
      angle: (Math.random() - .5) * .5, spin: (Math.random() - .5) * 1.2,
    });
    wake();
    paint();
  }

  function boundaries(p) {
    if (p.x < p.r || p.x > width - p.r) {
      p.x = clamp(p.x, p.r, width - p.r);
      p.vx *= -.45;
    }
    if (p.y > height - p.r) {
      p.y = height - p.r;
      p.vy = -Math.abs(p.vy) * .38;
      p.vx *= .94;
      p.spin *= .92;
    }
  }

  function step(dt) {
    for (const p of pieces) {
      if (p === dragged?.piece) continue;
      p.vy += 1150 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle += p.spin * dt;
      p.vx *= .998;
      p.spin *= .997;
      boundaries(p);
    }
    // Circular collision envelopes keep the toy light and stable on phones.
    for (let pass = 0; pass < 5; pass++) {
      for (let i = 0; i < pieces.length; i++) {
        for (let j = i + 1; j < pieces.length; j++) {
          const a = pieces[i], b = pieces[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const distance = Math.hypot(dx, dy);
          const overlap = a.r + b.r - distance;
          if (overlap <= 0) continue;
          const nx = distance > .001 ? dx / distance : 1;
          const ny = distance > .001 ? dy / distance : 0;
          const aWeight = a === dragged?.piece ? 0 : 1;
          const bWeight = b === dragged?.piece ? 0 : 1;
          const total = aWeight + bWeight;
          a.x -= nx * overlap * aWeight / total;
          a.y -= ny * overlap * aWeight / total;
          b.x += nx * overlap * bWeight / total;
          b.y += ny * overlap * bWeight / total;
          const speed = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (speed < 0) {
            const impulse = -1.35 * speed / total;
            a.vx -= impulse * nx * aWeight;
            a.vy -= impulse * ny * aWeight;
            b.vx += impulse * nx * bWeight;
            b.vy += impulse * ny * bWeight;
          }
          a.spin *= .985;
          b.spin *= .985;
        }
      }
      pieces.forEach((p) => { if (p !== dragged?.piece) boundaries(p); });
    }
  }

  function tick(time) {
    const delta = Math.min((time - lastTime) / 1000, .04);
    lastTime = time;
    elapsed += delta;
    const steps = Math.max(1, Math.ceil(delta * 120));
    for (let i = 0; i < steps; i++) step(delta / steps);
    paint();
    const resting = !dragged && pieces.every((p) => p.y > 0 && Math.hypot(p.vx, p.vy) < 14);
    quietFrames = resting ? quietFrames + 1 : 0;
    if (!visible || document.hidden || focusedPiece || motion.matches || quietFrames > 45 || (!dragged && elapsed > 10)) {
      frame = 0;
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function restart() {
    stop();
    dragged = null;
    focusedPiece = null;
    hint.textContent = defaultHint;
    pieces.length = 0;
    field.replaceChildren();
    serial = 0;
    field.classList.add('is-live');
    for (let i = 0; i < projects.length; i++) addPiece();
  }

  function localPoint(event) {
    const rect = field.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  field.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || dragged || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    suppressedClick = null;
    const link = event.target.closest('.play-piece');
    const piece = pieces.find((p) => p.element === link);
    if (!piece) return;
    const point = localPoint(event);
    focusedPiece = null;
    dragged = { piece, id: event.pointerId, dx: point.x - piece.x, dy: point.y - piece.y,
      startX: point.x, startY: point.y, pending: true,
      time: performance.now(), vx: 0, vy: 0 };
    piece.vx = piece.vy = 0;
    stop(); // A click target stays still until click versus drag is resolved.
  });

  field.addEventListener('pointermove', (event) => {
    if (!dragged || event.pointerId !== dragged.id) return;
    const point = localPoint(event), p = dragged.piece;
    if (dragged.pending) {
      if (Math.hypot(point.x - dragged.startX, point.y - dragged.startY) < 7) return;
      dragged.pending = false;
      p.element.classList.add('is-dragging');
      field.setPointerCapture(event.pointerId);
      wake();
    }
    const dt = Math.max(.016, (performance.now() - dragged.time) / 1000);
    const x = clamp(point.x - dragged.dx, p.r, width - p.r);
    const y = clamp(point.y - dragged.dy, p.r, height - p.r);
    dragged.vx = clamp((x - p.x) / dt, -500, 500);
    dragged.vy = clamp((y - p.y) / dt, -500, 500);
    p.x = x; p.y = y;
    dragged.time = performance.now();
    paint();
  });

  function release(event) {
    if (!dragged || event.pointerId !== dragged.id) return;
    const { piece, vx, vy, pending } = dragged;
    piece.element.classList.remove('is-dragging');
    piece.vx = vx; piece.vy = vy; piece.spin = vx / 110;
    if (!pending || event.type === 'pointercancel') {
      suppressedClick = { element: piece.element, until: performance.now() + 500 };
    }
    dragged = null;
    if (field.hasPointerCapture(event.pointerId)) field.releasePointerCapture(event.pointerId);
    wake();
  }
  field.addEventListener('pointerup', release);
  field.addEventListener('pointercancel', release);
  field.addEventListener('lostpointercapture', release);
  document.addEventListener('pointerup', release);
  document.addEventListener('pointercancel', release);
  field.addEventListener('dragstart', (event) => event.preventDefault());
  field.addEventListener('click', (event) => {
    const link = event.target.closest('.play-piece');
    if (event.detail !== 0 && suppressedClick && performance.now() < suppressedClick.until &&
        (!link || link === suppressedClick.element)) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);

  field.addEventListener('pointerover', (event) => {
    const piece = pieces.find((p) => p.element === event.target.closest('.play-piece'));
    if (piece) hint.textContent = `${piece.project.name} ↗`;
  });
  field.addEventListener('pointerleave', () => {
    hint.textContent = focusedPiece ? `${focusedPiece.project.name} ↗` : defaultHint;
  });
  field.addEventListener('focusin', (event) => {
    const piece = pieces.find((p) => p.element === event.target.closest('.play-piece'));
    if (!piece) return;
    hint.textContent = `${piece.project.name} ↗`;
    if (piece.element.matches(':focus-visible')) {
      focusedPiece = piece;
      stop();
      if (piece.y < piece.r) stillLife();
    }
  });
  field.addEventListener('focusout', () => {
    focusedPiece = null;
    hint.textContent = defaultHint;
    wake();
  });

  playground.querySelector('[data-drop]').addEventListener('click', addPiece);
  playground.querySelector('[data-restart]').addEventListener('click', restart);
  playground.querySelector('.play-controls').hidden = false;
  hint.textContent = defaultHint;
  restart();

  playground.addEventListener('playroom:open', () => {
    width = field.clientWidth; height = field.clientHeight; restart();
  });

  new ResizeObserver(() => {
    if (!field.clientWidth) return;
    const previousWidth = width || 1;
    width = field.clientWidth;
    height = field.clientHeight;
    pieces.forEach((p) => {
      p.x = clamp(p.x * width / previousWidth, p.r, width - p.r);
      p.y = Math.min(p.y, height - p.r);
    });
    wake();
  }).observe(field);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
    else stop();
  }, { threshold: .1 }).observe(field);

  document.addEventListener('visibilitychange', () => document.hidden ? stop() : wake());
  motion.addEventListener('change', wake);
})();
