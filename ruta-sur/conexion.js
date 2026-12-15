// Una sola línea de tiempo enlaza el pasaje, la ocupación y la recaudación.
(() => {
  const stage = document.querySelector('.connection-stage');
  if (!stage) return;

  const seats = Array.from({length: 20}, (_, i) =>
    `<i class="${i === 8 ? 'cx-nine' : [0, 6, 12, 16, 18].includes(i) ? 'cx-open' : ''}"></i>`
  ).join('');
  stage.innerHTML = `
    <canvas aria-hidden="true"></canvas>
    <div class="cx-stop">
      <div class="cx-model" aria-hidden="true">
        <div class="cx-desk">
          <div class="cx-stand"></div>
          <div class="cx-monitor">
            <img src="assets/marca.svg" alt="">
            <div class="cx-seats">${seats}</div>
            <div class="cx-total"><b>$18.000</b></div>
          </div>
        </div>
        <div class="cx-desk cx-foreground">
          <div class="cx-ticket">
            <img src="../assets/buskit-logo.svg" alt="">
            <img src="../assets/folio-09.svg" alt="">
            <b>09</b>
          </div>
        </div>
      </div>
      <div class="cx-detail">Venta en boletería<strong>$18.000</strong><span>Temuco → Santiago</span></div>
    </div>
    <div class="cx-stop">
      <div class="cx-model" aria-hidden="true">
        <div class="cx-coach">
          <img src="assets/perfil-buskit.webp" loading="lazy" width="2172" height="724" alt="">
          <div class="cx-marker">09</div>
        </div>
      </div>
      <div class="cx-detail">Ocupación del bus<strong><b>35</b> de 43</strong><span>Piso 2 · Asiento 09</span></div>
    </div>
    <div class="cx-stop">
      <div class="cx-model" aria-hidden="true">
        <div class="cx-fold">
          <div class="cx-leaf">
            <img src="assets/marca.svg" alt="">
            <svg viewBox="0 0 88 88" fill="none">
              <g stroke-width="7" transform="rotate(-90,44,44)">
                <circle cx="44" cy="44" r="36" stroke="#35637b"/>
                <circle cx="44" cy="44" r="36" stroke="#50e9d9" stroke-dasharray="189 227"/>
              </g>
              <path d="M28 45l10 10 21-22" stroke="white" stroke-width="5" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="cx-leaf">
            <svg viewBox="0 0 84 128" fill="none">
              <path d="M3 14H81M3 45H81M3 76H81M3 107H81" stroke="#a6fdf7" opacity=".25"/>
              <path d="M4 94L18 78 31 82 42 58 53 62 65 39 79 22V108H4Z" fill="#50e9d9" opacity=".15"/>
              <path d="M4 94L18 78 31 82 42 58 53 62 65 39 79 22" stroke="#65faee" stroke-linejoin="round" stroke-width="4"/>
              <circle cx="79" cy="22" r="4.8" fill="white"/>
            </svg>
          </div>
          <div class="cx-notice"><b>+$18.000</b></div>
        </div>
      </div>
      <div class="cx-detail">Gerencia<strong>$4.842.000</strong><span>Recaudación del día</span></div>
    </div>`;

  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const stations = [...stage.querySelectorAll('.cx-model')];
  const occupied = stage.querySelector('.cx-detail b');
  const sales = stage.querySelector('.cx-stop:last-child strong');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, frame = 0, elapsed = 0, last = 0, phase = -1;
  let links = [];
  function measure() {
    if (!ctx) return;
    const area = stage.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(area.width * dpr);
    canvas.height = Math.round(area.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const centers = stations.map(el => {
      const box = el.getBoundingClientRect();
      return { x: box.left + box.width / 2 - area.left, y: box.top + box.height * .55 - area.top };
    });
    links = centers.slice(1).map((end, i) => {
      const start = centers[i];
      const dx = end.x - start.x, dy = end.y - start.y;
      // El destello recorre el espacio visible, no el ancho oculto detrás del bus.
      const [from, to] = dy > dx ? [.22, .81] : i ? [.37, .84] : [.37, .66];
      return { start, from, to, length: Math.hypot(dx, dy), angle: Math.atan2(dy, dx) };
    });
    draw();
  }

  // Trabajar en el eje de cada enlace permite pasar a una ruta vertical en el celular.
  function signal({start, from, to, length, angle}, progress) {
    ctx.save();
    ctx.translate(start.x, start.y);
    ctx.rotate(angle);
    const bend = Math.min(27, length * .09);
    const wave = p => bend * Math.sin(p * Math.PI * 2);
    const head = from + progress * (to - from);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 1;
    for (let layer = -2; layer <= 2; layer++) {
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const p = i / 60;
        ctx.lineTo(p * length, wave(p + layer * .035) + layer * 3);
      }
      ctx.strokeStyle = layer ? '#43d7e34d' : '#66f9e79e';
      ctx.stroke();
    }
    for (let i = 0; i < 100; i++) {
      const p = (i * .618 + elapsed * .000067) % 1;
      const arm = 1 + Math.sin(i * 22) * .7;
      const y = wave(p) + arm * Math.sin(p * 17 + i * 5) * 10;
      ctx.fillStyle = '#6bfbee94';
      ctx.fillRect(p * length, y, arm, arm);
    }
    if (progress >= 0 && progress <= 1.25) {
      for (let j = 0; j < 36; j++) {
        const p = head - j * .008;
        if (p <= 0 || p >= 1) continue;
        const r = 1 - j / 36;
        ctx.globalAlpha = r * Math.min(1, (1 - p) * 10, (1.25 - progress) * 4);
        ctx.beginPath();
        ctx.arc(p * length, wave(p), 2.7 * r, 0, Math.PI * 2);
        ctx.fillStyle = '#65ffee';
        ctx.fill();
      }
      if (head < 1) {
        ctx.globalAlpha = Math.min(1, (1 - head) * 10);
        ctx.translate(head * length, wave(head));
        const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 22);
        glow.addColorStop(0, '#eaffff');
        glow.addColorStop(.23, '#65ffeebe');
        glow.addColorStop(1, '#34efef00');
        ctx.fillStyle = glow;
        ctx.fillRect(-22, -22, 44, 44);
      }
    }
    ctx.restore();
  }
  function draw() {
    const time = reduced.matches ? 6500 : elapsed;
    const next = time < 450 ? 0 : time < 2700 ? 1 : time < 5100 ? 2 : 3;
    if (phase !== next) {
      phase = next;
      stage.classList.toggle('cx-paid', phase >= 1);
      stage.classList.toggle('cx-seated', phase >= 2);
      stage.classList.toggle('cx-reported', phase === 3);
      occupied.textContent = phase >= 2 ? '36' : '35';
      sales.textContent = phase === 3 ? '$4.860.000' : '$4.842.000';
    }
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (links.length) {
      signal(links[0], (time - 1000) / 1700);
      signal(links[1], (time - 3100) / 2000);
    }
  }
  function tick(now) {
    if (last) elapsed = (elapsed + Math.min(now - last, 100)) % 8200;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    const animate = visible && !document.hidden && !reduced.matches;
    stage.classList.toggle('cx-running', animate);
    cancelAnimationFrame(frame);
    last = 0;
    draw();
    if (animate) frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(measure).observe(stage);
  new IntersectionObserver(entries => {
    visible = entries.at(-1).intersectionRatio >= .15;
    sync();
  }, { threshold: .15 }).observe(stage);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();
