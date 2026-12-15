// La sombra y las articulaciones se proyectan desde las coordenadas del recorte (480 × 720).
function createNatales(ctx, invalidate) {
  const estancia = createEstancia(ctx);
  const aurora = createAurora(ctx);
  const natalio = new Image();
  natalio.onload = invalidate;
  natalio.src = 'assets/natalio.webp';

  const head = new Path2D('M145 0H330V179Q262 202 200 184L145 122Z');
  const arm = new Path2D('M0 125H140L154 256Q168 306 136 323L0 335Z');
  const body = new Path2D('M82 283L135 254L176 196L205 180H320L480 194V720H90Z');

  function joint(surface, shape, x, y, rotation) {
    surface.save();
    surface.translate(x, y);
    surface.rotate(rotation);
    surface.translate(-x, -y);
    surface.clip(shape);
    surface.drawImage(natalio, 0, 0);
    surface.restore();
  }

  const link = document.querySelector('.natalio-link');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let previousFrame, tilt, wave, snapshot, pieces, animation, restore;
  let progress = 0;
  function pose(surface) {
    joint(surface, body, 0, 0, 0);
    joint(surface, head, 256, 184, tilt);
    joint(surface, arm, 122, 287, wave);
  }

  // Se conserva la postura exacta del saludo al tocar la figura. Dibujar recortes
  // transparentes también funciona al abrir la página directamente con file://.
  function capture(small) {
    snapshot = document.createElement('canvas');
    snapshot.width = 480;
    snapshot.height = 720;
    pose(snapshot.getContext('2d'));
    pieces = [];
    const step = small ? 15 : 10;
    const spread = reduced.matches ? .12 : 1;
    for (let y=0; y<720; y+=step) {
      for (let x=0; x<480; x+=step) {
        const angle = Math.random()*Math.PI*2;
        const radius = (70 + Math.random()*345)*spread;
        pieces.push({
          x, y, step, delay: .36*y/720 + .12*Math.random(),
          dx: radius*Math.cos(angle)-120*spread,
          dy: radius*Math.sin(angle)-240*spread
        });
      }
    }
  }
  function disperse() {
    ctx.save();
    for (const point of pieces) {
      const { x,y,step,dx,dy,delay } = point;
      const t = Math.max(0,Math.min(1,(progress-delay)/.52));
      if (t >= 1) continue;
      const size = step*(1-.65*t);
      ctx.globalAlpha = 1-t*t;
      ctx.drawImage(snapshot,x,y,step,step,x+dx*t*t,y+dy*t,size,size);
    }
    ctx.globalCompositeOperation = 'lighter';
    for (let i=0; i<160; i++) {
      const t = (progress-i%13*.036)*1.84;
      if (t <= 0 || t >= 1) continue;
      const radius = reduced.matches ? 0 : t*t;
      const x = 235+80*Math.sin(i)-radius*(155+370*Math.cos(i*5));
      const y = i/160*685+25-radius*(280+170*Math.sin(i*7));
      ctx.fillStyle = i%3 ? '#80fff4' : '#ffbd65';
      ctx.globalAlpha = .18*Math.sin(t*Math.PI);
      ctx.fillRect(x-5,y-5,18,18);
      ctx.globalAlpha *= 5;
      ctx.fillRect(x,y,8,8);
    }
    ctx.restore();
  }
  function reset() {
    cancelAnimationFrame(animation);
    clearTimeout(restore);
    link.removeAttribute('aria-busy');
    link.classList.remove('retry');
    snapshot = pieces = previousFrame = null;
    progress = 0;
  }
  function openBusSur() {
    // Abrir únicamente tras pintar el último fotograma, sin ceder el control
    // de la página original a la ventana externa.
    const tab = window.open('about:blank','_blank');
    if (tab) {
      tab.opener = null;
      tab.location.replace(link.href);
      restore = setTimeout(() => { reset(); invalidate(); }, 450);
      return;
    }
    reset();
    link.classList.add('retry');
    invalidate();
  }
  link.addEventListener('click', event => {
    if (link.classList.contains('retry') || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (link.hidden || snapshot || !previousFrame) return;
    capture(previousFrame.small);
    link.setAttribute('aria-busy','true');
    const started = performance.now();
    function step(now) {
      progress = Math.min(1,Math.max(0,(now-started)/840));
      invalidate();
      animation = requestAnimationFrame(progress < 1 ? step : openBusSur);
    }
    animation = requestAnimationFrame(step);
  });
  function cancel() {
    if (!snapshot) return;
    reset();
    invalidate();
  }
  document.addEventListener('keydown', event => { if (event.key === 'Escape') cancel(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); });

  function shadow(x, y, radius, height) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radius, height);
    const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    fill.addColorStop(0, '#09070af7');
    fill.addColorStop(1, '#14091000');
    ctx.fillStyle = fill;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function natales(time, framing) {
    estancia(time, framing);
    aurora(time);
    if (!natalio.naturalWidth) return;
    // La posición de los cascos sigue el borde inclinado del camino.
    const x = Math.min(1710, framing.right - 56);
    const y = 664 + (1710 - x) * .38;
    const scale = .34;
    if (framing !== previousFrame) {
      previousFrame = framing;
      const percent = (value, total) => value*100/total + '%';
      link.style.left = percent(x - 210*scale, ctx.canvas.width);
      link.style.top = percent(y - 709*scale, ctx.canvas.height);
      link.style.width = percent(388*scale, ctx.canvas.width);
      link.style.height = percent(716*scale, ctx.canvas.height);
      link.hidden = false;
    }
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.translate(-245, -709);
    ctx.save();
    ctx.globalAlpha = 1-progress;
    shadow(265, 708, 210, 22);
    shadow(180, 707, 44, 9);
    shadow(298, 707, 49, 10);
    ctx.restore();
    if (snapshot) return disperse();

    const greeting = Math.sin(Math.PI * Math.min(1, time / 9.7)) ** 2;
    wave = .09 + (.07 + .24 * greeting) * Math.sin(5.6 * time);
    tilt = .085 * Math.sin(time * 1.65) - .045 * greeting;
    pose(ctx);
  }
  natales.reset = reset;
  return natales;
}
