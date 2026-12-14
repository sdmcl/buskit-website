// El texto original sigue disponible para lectores de pantalla y sin canvas.
(() => {
  const panel = document.querySelector('.milestone');
  if (!panel) return;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const years = document.createElement('div');
  years.className = 'journey-years';
  years.innerHTML = '<time datetime="2007">2007</time><i></i><span>Rumbo a los 20 años</span><i></i><time datetime="2027">2027</time>';
  const figure = document.createElement('div');
  figure.className = 'journey-volume';
  figure.setAttribute('aria-hidden', 'true');
  figure.append(canvas, 'millones de pasajes vendidos');

  // Perfiles del signo, del seis y del cero. El interior se recorre en sentido inverso
  // para que la luz incida en la pared opuesta dentro de cada abertura.
  function contour(d, inside = false) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    const length = path.getTotalLength();
    const count = Math.ceil(length / 4.5);
    const points = Array.from({ length: count }, (_, i) => path.getPointAtLength(length * i / count));
    let area = 0;
    for (const [i, point] of points.entries()) {
      const next = points[(i + 1) % count];
      area += point.x * next.y - next.x * point.y;
    }
    if ((area < 0) !== inside) points.reverse();
    return points;
  }
  const profiles = [
    contour('M-322 -79h51q5 0 5 5v63h64q5 0 5 5v50q0 5 -5 5h-64v64q0 5 -5 5h-51q-5 0 -5 -5V49h-64q-5 0 -5 -5V-6q0 -5 5 -5h64v-63q0 -5 5 -5Z'),
    contour('M81 -79C74 -131 31 -160 -28 -160C-110 -160 -157 -99 -157 5C-157 107 -113 160 -31 160C40 160 89 114 89 51C89 -9 47 -52 -14 -52Q-59 -52 -87 -21C-84 -78 -64 -101 -29 -101Q3 -101 11 -73Z'),
    contour('M-33 7C29 7 31 100 -32 100C-97 100 -97 7 -33 7Z', true),
    contour('M260 -160C176 -160 129 -96 129 0S176 160 260 160S391 96 391 0S344 -160 260 -160Z'),
    contour('M260 -96C300 -96 317 -60 317 0S300 96 260 96S203 60 203 0S220 -96 260 -96Z', true)
  ];

  // Luz fría sobre los cantos mecanizados. La paleta se calcula una vez.
  const edge = Array.from({ length: 128 }, (_, i) => {
    const a = i * Math.PI / 64;
    const light = .5 + .5 * Math.cos(a + 1.1);
    const highlight = Math.max(0, Math.cos(3 * a + 1.3)) ** 14;
    return 'hsl(' + (193 - 18 * light) + ' 78% ' + (16 + 29 * light + 29 * highlight) + '%)';
  });

  function paint(time) {
    const phase = time * Math.PI / 6;
    const tilt = .26 + .085 * Math.sin(phase + 1.2);
    const turn = -.19 + .16 * Math.sin(phase);
    const roll = -.045 + .032 * Math.sin(phase - .9);
    const ax = Math.cos(tilt), bx = Math.sin(tilt);
    const ay = Math.cos(turn), by = Math.sin(turn);
    const az = Math.cos(roll), bz = Math.sin(roll);
    function project(point, depth) {
      const x = point.x * ay + depth * by;
      const z = depth * ay - point.x * by;
      const y = point.y * ax - z * bx;
      const scale = 1650 / (1650 - point.y * bx - z * ax);
      return {
        x: 448 + (x * az - y * bz) * scale,
        y: 206 + (y * az + x * bz) * scale
      };
    }

    ctx.clearRect(0, 0, 900, 430);
    const face = new Path2D();
    const back = new Path2D();
    const walls = new Map();
    for (const profile of profiles) {
      let p = project(profile.at(-1), 0);
      let q = project(profile.at(-1), -74);
      face.moveTo(p.x, p.y);
      back.moveTo(q.x, q.y);
      for (const point of profile) {
        const next = project(point, 0);
        const far = project(point, -74);
        const dx = next.x - p.x, dy = next.y - p.y;
        if (dx * (q.y - p.y) < dy * (q.x - p.x)) {
          // Las caras detrás de la cifra se descartan antes de pintar.
          const angle = Math.atan2(-dx, dy) + turn + .23 * Math.sin(phase);
          const color = edge[Math.round(angle * 64 / Math.PI) & 127];
          if (!walls.has(color)) walls.set(color, new Path2D());
          const wall = walls.get(color);
          wall.moveTo(p.x, p.y);
          wall.lineTo(next.x, next.y);
          wall.lineTo(far.x, far.y);
          wall.lineTo(q.x, q.y);
          wall.closePath();
        }
        face.lineTo(next.x, next.y);
        back.lineTo(far.x, far.y);
        p = next;
        q = far;
      }
      face.closePath();
      back.closePath();
    }
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#073743';
    ctx.fill(back, 'evenodd');
    ctx.lineWidth = 1.1;
    for (const [color, wall] of walls) {
      ctx.strokeStyle = ctx.fillStyle = color;
      ctx.fill(wall);
      ctx.stroke(wall);
    }
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#8afbeb91';
    ctx.stroke(back);

    const silver = ctx.createLinearGradient(423 + 110 * by, 41, 494, 368);
    silver.addColorStop(0, '#ffffff');
    silver.addColorStop(.27, '#eaf7fb');
    silver.addColorStop(.48, '#b8ced8');
    silver.addColorStop(.56, '#eef9fd');
    silver.addColorStop(.8, '#ffffff');
    silver.addColorStop(1, '#a3c2cd');
    const bevel = ctx.createLinearGradient(360, 42, 452, 342);
    bevel.addColorStop(0, '#fbffff');
    bevel.addColorStop(.5, '#92aebd');
    bevel.addColorStop(.76, '#ffffff');
    bevel.addColorStop(1, '#79c0c1');
    ctx.strokeStyle = bevel;
    ctx.lineWidth = 8;
    ctx.stroke(face);
    ctx.fillStyle = silver;
    ctx.fill(face, 'evenodd');
    ctx.strokeStyle = '#ffffffed';
    ctx.lineWidth = 1.6;
    ctx.stroke(face);

    // Un reflejo se desplaza por el metal sin oscurecer la cifra.
    const x = -310 + (time % 6) * 252;
    const shine = ctx.createLinearGradient(x - 175, 125, x + 105, 219);
    shine.addColorStop(0, '#ffffff00');
    shine.addColorStop(.43, '#ffffff4a');
    shine.addColorStop(.55, '#ffffffed');
    shine.addColorStop(.64, '#ffffff60');
    shine.addColorStop(1, '#ffffff00');
    ctx.fillStyle = shine;
    ctx.fill(face, 'evenodd');
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = false, frame, last = 0, time = 0;
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now - last < 1000 / 36) return;
    time += Math.min(now - last, 80) / 1000;
    last = now;
    paint(time);
  }
  function sync() {
    cancelAnimationFrame(frame);
    const moving = active && !document.hidden && !reduced.matches;
    panel.classList.toggle('journey-moving', moving);
    if (moving) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function resize() {
    const width = Math.min(1800, Math.round(panel.clientWidth * Math.min(2, devicePixelRatio)));
    if (!width) return;
    canvas.width = width;
    canvas.height = Math.round(width * 430 / 900);
    ctx.setTransform(width / 900, 0, 0, canvas.height / 430, 0, 0);
    paint(time);
  }
  panel.append(figure, years);
  panel.classList.add('journey');
  resize();
  new ResizeObserver(resize).observe(panel);
  new IntersectionObserver(entries => {
    active = entries.at(-1).isIntersecting;
    sync();
  }).observe(panel);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
})();
