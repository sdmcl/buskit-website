(() => {
  const chat = document.getElementById('whatsapp-directo');
  const destination = chat.href;
  const scene = document.querySelector('.wa-scene');
  const bubble = scene.querySelector('.wa-bubble');
  const preview = bubble.querySelector('.wa-text');
  const messages = {
    general: preview.textContent,
    flota: 'Hola, me interesa el control de flota con GPS de BUSKIT.',
    pasajes: 'Hola, quiero conocer el sistema de venta de pasajes de BUSKIT.',
    klap: 'Hola, quiero vender pasajes a bordo con BUSKIT y KLAP.',
    encomiendas: 'Hola, quiero conocer el sistema de encomiendas de BUSKIT.',
    convenios: 'Hola, quiero gestionar convenios de empresas con BUSKIT.',
    medida: 'Hola, necesito un desarrollo a medida para mi empresa de buses.'
  };
  function prepare(topic) {
    const message = messages[topic] || messages.general;
    preview.textContent = message;
    chat.href = bubble.href = destination + '?text=' + encodeURIComponent(message);
  }
  prepare('general');
  document.querySelector('.quick-chat').href = chat.href;
  for (const link of document.querySelectorAll('[data-consulta]')) {
    link.addEventListener('click', event => {
      if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) prepare(link.dataset.consulta);
    });
  }

  const qr = document.getElementById('wa-qr');
  const trigger = document.querySelector('.wa-show-qr');
  if (qr.showModal) {
    trigger.hidden = false;
    trigger.addEventListener('click', () => qr.showModal());
    qr.querySelector('button').addEventListener('click', () => qr.close());
    qr.addEventListener('click', event => {
      if (event.target !== qr) return;
      const box = qr.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) qr.close();
    });
  }

  // Estela en perspectiva sobre el carril, desde los faros hacia el primer plano.
  const canvas = scene.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const glow = document.createElement('canvas');
  glow.width = glow.height = 48;
  const brush = glow.getContext('2d');
  const light = brush.createRadialGradient(24, 24, 0, 24, 24, 24);
  light.addColorStop(0, '#e4fffe');
  light.addColorStop(.16, '#69fff4');
  light.addColorStop(.42, '#2ce3d786');
  light.addColorStop(1, '#1ad3cb00');
  brush.fillStyle = light;
  brush.fillRect(0, 0, 48, 48);

  function draw(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 190; i++) {
      const t = (i / 190 + time * .078) % 1;
      const x = 1850 - 1920 * t;
      const y = 114 + 212 * t + 26 * Math.sin(t * 10 + time * .72);
      const depth = 1 + t * .85;
      const fade = Math.min(1, t * 12, (1 - t) * 5, (canvas.height - y) / 45);
      if (fade <= 0) continue;
      for (let j = -6; j <= 6; j++) {
        const wave = Math.sin(t * 14 + time * 1.2 + j * .16);
        const size = (5.7 + 1.6 * wave) * depth;
        const py = y + j * 3.6 * depth + wave * 14;
        ctx.globalAlpha = fade * (.62 - Math.abs(j) * .067);
        ctx.drawImage(glow, x + j * 3.8, py, size, size);
      }
      const flicker = Math.sin(i * 63.4 + time * 1.9);
      ctx.globalAlpha = fade * (.42 + .34 * flicker);
      ctx.drawImage(glow, x, y + 58 * Math.cos(i * 41 + time * .8), 11, 11);
    }
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, frame = 0, last = 0, elapsed = 0;
  function update(now) {
    if (now - last >= 1000 / 30) {
      elapsed += Math.min(100, now - last) / 1000;
      last = now;
      draw(elapsed);
    }
    frame = requestAnimationFrame(update);
  }
  function sync() {
    cancelAnimationFrame(frame);
    const moving = visible && !document.hidden && !qr.open && !reduced.matches;
    scene.classList.toggle('moving', moving);
    if (moving) {
      last = performance.now();
      frame = requestAnimationFrame(update);
    } else if (visible) draw(elapsed);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(scene);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  qr.addEventListener('close', sync);
  trigger.addEventListener('click', sync);
})();
