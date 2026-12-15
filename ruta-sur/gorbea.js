// El vuelo solo reserva memoria y dibuja mientras la firma de Gorbea está activa.
(() => {
  'use strict';
  const origin = document.querySelector('footer .origin');
  const foot = document.getElementById('footer');
  const scene = document.getElementById('gorbea-escena');
  const message = document.getElementById('gorbea-relato');
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  let stop = null;
  origin.addEventListener('click', () => {
    if (stop) stop();
    else start();
  });
  function start() {
    const view = scene.content.firstElementChild.cloneNode(true);
    const backdrop = view.querySelector('.gorbea-fondo');
    const sky = view.querySelector('.gorbea-cielo');
    const wake = view.querySelector('.gorbea-estela');
    const p = view.querySelector('#avion488');
    const number = p.querySelector('text');
    const rotors = [p.querySelector('#rotor1'), p.querySelector('#rotor2')];
    const nearWing = p.querySelector('#alaCercana');
    const farWing = p.querySelector('#alaLejana');
    const beacon = p.querySelector('#luz488');
    const cloth = document.createElement('canvas');
    const c = wake.getContext('2d'),
      q = sky.getContext('2d'),
      fabric = cloth.getContext('2d');
    if (!c || !q || !fabric) return;
    const logo = new Image();
    logo.src = '../assets/buskit-logo.svg';
    const controls = new AbortController();
    const { signal } = controls;
    const scrollAtStart = window.scrollY;
    const covered = [...document.querySelectorAll('body > :is(.skip,.masthead,main):not([inert])')];
    const { sin, cos, PI, min, max, pow } = Math;
    const unit = (v) => max(0, min(1, v)),
      mix = (a, b, t) => a + (b - a) * t;
    function smooth(t, a = 0, b = 1) {
      let r = unit((t - a) / (b - a));
      return r * r * (3 - 2 * r);
    }
    let W,
      H,
      F,
      ox,
      oy,
      dpr,
      len,
      slim,
      elapsed = 0,
      request = 0,
      prev = 0;
    const duration = 10.1;
    function size() {
      let b = origin.querySelector('svg').getBoundingClientRect();
      W = innerWidth;
      H = innerHeight;
      F = max(0, Math.min(H, foot.getBoundingClientRect().top));
      if (F < 0.38 * H) F = H;
      ox = b.left + b.width * 0.52;
      oy = b.top + b.height * 0.46;
      slim = W / F < 1.1;
      len = min(W * (slim ? 0.413 : 0.312), F * 0.75, 740);
      dpr = min(2, devicePixelRatio || 1, 3200 / W, Math.sqrt(5000000 / (W * H)));
      backdrop.style.bottom = H - F + 'px';
      for (const [cv, ct, height] of [
        [sky, q, F],
        [wake, c, H]
      ]) {
        cv.width = Math.round(W * dpr);
        cv.height = Math.round(height * dpr);
        cv.style.width = W + 'px';
        cv.style.height = height + 'px';
        ct.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      paisaje(q, W, F);
    }
    function printLogo() {
      cloth.width = 1200;
      cloth.height = 364;
      const a = fabric.createLinearGradient(0, 0, 0, 364);
      [
        [0, '#d1dfea'],
        [0.046, '#fff'],
        [0.41, '#f8ffff'],
        [0.89, '#e0eff4'],
        [1, '#94adb9']
      ].forEach(([x, k]) => a.addColorStop(x, k));
      fabric.fillStyle = a;
      fabric.fillRect(0, 0, 1200, 364);
      fabric.fillStyle = '#023268';
      fabric.fillRect(0, 4, 1200, 11);
      fabric.fillRect(0, 346, 1200, 10);
      fabric.fillStyle = '#06b9b0';
      fabric.fillRect(0, 16, 1200, 6);
      fabric.fillRect(0, 337, 1200, 8);
      fabric.strokeStyle = '#809daa';
      fabric.lineWidth = 2;
      fabric.setLineDash([8, 7]);
      fabric.strokeRect(18, 29, 1154, 301);
      if (logo.complete && logo.naturalWidth) fabric.drawImage(logo, 119, 66, 960, 230);
      else {
        fabric.font = 'bold 205px Arial';
        fabric.fillStyle = '#073265';
        fabric.fillText('BUSKIT', 173, 257);
      }
      for (let n = 0; n < 364; n += 4) {
        fabric.fillStyle = '#3b525609';
        fabric.fillRect(0, n, 1200, 1);
      }
    }

    function trace(pts, col, width) {
      c.beginPath();
      c.moveTo(...pts[0]);
      if (pts.length === 3) c.quadraticCurveTo(...pts[1], ...pts[2]);
      else c.lineTo(...pts[1]);
      c.lineWidth = width;
      c.strokeStyle = col;
      c.stroke();
    }
    function dot(x, y, r, col) {
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, PI * 2);
      c.fill();
    }
    const light = document.createElement('canvas');
    light.width = light.height = 48;
    {
      let b = light.getContext('2d'),
        a = b.createRadialGradient(24, 24, 0, 24, 24, 24);
      [
        [0, '#ffffff'],
        [0.085, '#abfffa'],
        [0.2, '#52eee9bf'],
        [0.47, '#11cece58'],
        [1, '#0392cc00']
      ].forEach(([u, v]) => a.addColorStop(u, v));
      b.fillStyle = a;
      b.fillRect(0, 0, 48, 48);
    }
    function shine(x, y, r) {
      c.drawImage(light, x - r, y - r, r * 2, r * 2);
    }
    // La tela y el logo comparten la deformación de cada franja.
    function flutter(x, y, w, t, slope) {
      const L = w * 0.345,
        A = w * (slim ? 0.92 : 1.034),
        B = (A * 364) / 1200,
        phase = t * 4.65;
      const bx = x - L,
        by = y + L * (0.085 - slope) + sin(phase * 0.65) * B * 0.055;
      const uAmp = slim ? 0.62 : 0.78;
      const fold = (u) =>
        by +
        B *
          (u * (0.095 - slope * 1.8) +
            uAmp * (0.045 * (sin(u * 6.8 - phase) - sin(-phase)) + 0.062 * u * sin(u * 12.2 - phase * 1.25)));
      const deep = (u) => B * (1 + 0.026 * sin(phase - u * 7) - 0.022 * u);
      const ring = max(1, w * 0.0065);
      c.save();
      c.lineCap = 'round';
      let at = fold(0),
        v = deep(0) * 0.46,
        joint = [x - 0.215 * w, by - B * 0.018];
      trace([[x, y], [x - L * 0.32, y + 0.032 * w], joint], '#faead1', max(0.85, w * 0.004));
      for (let side of [-1, 1]) trace([joint, [bx, at + side * v]], '#ffeeda', max(0.85, w * 0.0038));
      trace(
        [
          [bx, at - v * 1.12],
          [bx, at + v * 1.12]
        ],
        '#68869c',
        ring * 2
      );
      trace(
        [
          [bx + ring * 0.3, at - v * 1.12],
          [bx + ring * 0.3, at + v * 1.12]
        ],
        '#eefcfe',
        ring * 0.95
      );
      let slices = Math.max(54, Math.round(A * dpr * 0.46)),
        sw = 1200 / slices,
        dx = A / slices;
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'medium';
      for (let i = slices - 1; i >= 0; i--) {
        let u = (i + 0.5) / slices,
          cy = fold(u),
          dt = deep(u),
          left = bx - (i + 1) * dx,
          top = cy - dt * 0.5;
        let bend = (fold((i + 1) / slices) - fold(i / slices)) / dx;
        c.save();
        c.translate(left, top + bend * dx * 0.5);
        c.transform(1, -bend, 0, 1, 0, 0);
        const pad = i ? Math.min(sw * 0.5, (1.17 * sw) / (dpr * dx)) : 0;
        c.drawImage(cloth, 1200 - (i + 1) * sw, 0, sw + pad, 364, 0, 0, dx * (1 + pad / sw), dt);
        let sha = uAmp * (0.075 * sin(phase - u * 6.8) + 0.076 * u * cos(u * 12.2 - phase * 1.25) - 0.075);
        c.fillStyle = sha < 0 ? 'rgba(9,38,79,' + -sha + ')' : 'rgba(255,255,255,' + sha + ')';
        c.fillRect(0, 0, dx + 0.15 / dpr, dt);
        c.restore();
      }
      for (let z of [at - v, at + v]) {
        dot(bx - ring, z, ring * 1.7, '#e8e8d7');
        dot(bx - ring, z, ring, '#446674');
      }
      c.restore();
    }
    // Primer plano del despegue desde los cerros, con rumbo según la posición del icono.
    function take(t) {
      let f = unit(t / 2.52),
        k = f * f;
      let goingLeft = ox > W * 0.66;
      let dest = goingLeft ? -W * 0.16 : W * 1.15;
      let x = ox + (dest - ox) * (0.43 * f + 0.57 * k),
        y = oy - (oy - F * 0.225) * (1 - (1 - f) ** 2.05);
      let width = mix(min(W * 0.063, 45), len * 0.45, smooth(f, 0, 0.42)) * (1 - 0.58 * smooth(f, 0.43, 1));
      let angle = Math.atan2(
        -(oy - F * 0.225) * 2.05 * pow(1 - f, 1.05),
        Math.abs(dest - ox) * (0.43 + 1.14 * f)
      );
      return { x, y, width, angle: (goingLeft ? -1 : 1) * angle * 0.84, goingLeft };
    }
    // Segunda pasada más cercana para leer la pancarta.
    function cruzar(t) {
      let u = t - 2.55,
        arrive = 2.73,
        out = 5.87;
      let a = 0.667,
        velocity = 0.048;
      if (slim) {
        a = 0.702;
        velocity = 0.024;
      }
      const width = len * (0.86 + 0.14 * smooth(u, 1.1, 3.8) - 0.16 * smooth(u, out, 6.97));
      let left = -0.22,
        q;
      if (u < arrive) {
        let b = unit(u / arrive);
        q = a - velocity * (arrive - u) - (a - left - velocity * arrive) * pow(1 - b, 1.8);
      } else if (u < out) q = a + velocity * (u - arrive);
      else {
        let z = (u - out) / 1.48;
        q = a + velocity * (u - arrive) + (0.76 + 0.15 * slim) * z * z;
      }
      const x = q * W;
      const y =
        F *
        ((slim ? 0.387 : 0.345) +
          0.028 * sin(u * 1.91 - 0.55) -
          0.075 * smooth(u, 0, 2.3) +
          0.045 * smooth(u, 2.6, 5.1) -
          0.2 * smooth(u, out + 0.03, out + 1.61));
      const angle = -0.067 + 0.055 * cos(u * 1.91 - 0.55) - 0.22 * smooth(u, out, out + 1.45);
      return { x, y, width, angle };
    }
    function polvo(t, phase, pose) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      if (phase === 1) {
        const ratio = unit(t / 2.52);
        c.globalAlpha = 1 - smooth(t, 1.93, 3.15);
        for (let j = 0; j < 4; j++) {
          c.beginPath();
          for (let i = 0; i <= 90; i++) {
            let a = i / 90,
              l = take(max(0, t - a * 1.34)),
              x = l.x,
              y = l.y + j * 1.6 + sin((l.x / W) * 16 + j) * 5 * a;
            if (i) c.lineTo(x, y);
            else c.moveTo(x, y);
          }
          c.lineWidth = 1 + j * 0.5;
          c.strokeStyle = ['#73fff3a3', '#25aeef52', '#6fffea26', '#40bfcc1b'][j];
          c.stroke();
        }
        for (let i = 0; i < 175; i++) {
          let a = i / 175,
            l = take(t - 1.24 * a);
          if (t - 1.24 * a < 0) break;
          c.globalAlpha = (1 - a) * (0.6 + 0.39 * sin(i * 35.221 + t * 9)) * (1 - smooth(t, 2.1, 3.22));
          shine(
            l.x + sin(i * 138) * a * 16,
            l.y + cos(i * 27.1) * a * 60 + 24 * a * a,
            2 + (1 + sin(i * 12.56 + 1)) * 4
          );
        }
        c.globalAlpha = 1 - smooth(ratio, 0.015, 0.32);
        shine(ox, oy, 45);
      } else {
        const { x, y, width: w, angle: r } = pose;
        let start = x - w * (slim ? 1.68 : 1.83),
          ty = y + w * (0.05 - r * 0.33);
        c.globalAlpha = 0.24;
        shine(x + w * 0.09, y - w * 0.13, w * 0.56);
        for (let i = 0; i < 93; i++) {
          const a = (i * 0.149 + t * 0.56) % 1;
          c.globalAlpha = (1 - a) * (0.32 + 0.2 * cos(4 * t + i * 43.82));
          shine(
            start - a * w * 1.17,
            ty + sin(i * 7.7 + t * 2) * w * (0.1 + 0.19 * a) + w * 0.16 * a,
            2 + w * 0.014 * (1 + sin(i * 256))
          );
        }
      }
      c.restore();
    }
    // La posición del remolque sigue el giro del fuselaje en su propio sistema de coordenadas.
    function draw(time) {
      let t = quiet.matches ? 6.1 : time;
      const opacity = quiet.matches ? 1 : smooth(t, 0.04, 0.98) * (1 - smooth(t, 9.35, duration));
      sky.style.opacity = String(opacity);
      sky.style.transform = 'scale(' + (1 + 0.046 * (1 - t / duration)) + ')';
      c.clearRect(0, 0, W, H);
      c.save();
      for (let i = 0; i < 43; i++) {
        let x = (0.5 + sin(i * 764.3) * 0.49) * W,
          y = (0.208 + sin(i * 91.71) * 0.19) * F;
        c.globalAlpha = opacity * (0.28 + 0.28 * sin(i * 8.4 + t * 2.35));
        shine(x, y, i % 5 === 0 ? 7 : 3.8);
      }
      c.restore();
      let phase = t < 2.55 ? 1 : 2,
        { x, y, width, angle } = phase === 1 ? take(t) : cruzar(t),
        k = width / 600;
      const dx = -244,
        dy = -19;
      const tipX = x + k * (dx * cos(angle) - dy * sin(angle)),
        tipY = y + k * (dx * sin(angle) + dy * cos(angle));
      if (t < 3.3) polvo(t, 1);
      if (phase === 2) {
        polvo(t, 2, { x, y, width, angle });
        flutter(tipX, tipY, width, t, -angle);
      }
      const flip = phase === 1 && ox > W * 0.66;
      number.setAttribute('transform', 'rotate(-5 133 135)' + (flip ? ' translate(293 0) scale(-1 1)' : ''));
      p.style.transform = `translate3d(${x}px,${y}px,0) rotate(${angle}rad) scale(${flip ? -k : k},${k}) translate(-300px,-170px)`;
      p.style.opacity = String(quiet.matches ? 1 : smooth(t, 0, 0.18));
      for (let n = 1; n <= 2; n++) {
        const rate = n === 1 ? 1110 : 1073;
        rotors[n - 1].setAttribute(
          'transform',
          'rotate(' + (quiet.matches ? n * 70 - 36 : rate * t + 71 * n) + ')'
        );
        rotors[n - 1].setAttribute('opacity', quiet.matches ? '1' : '.68');
      }
      let bank = quiet.matches ? 0 : sin(t * 1.91 - 0.75) * 3.7;
      nearWing.setAttribute('transform', 'rotate(' + bank + ' 354 188)');
      farWing.setAttribute('transform', 'rotate(' + bank + ' 401 150)');
      beacon.setAttribute('opacity', String(0.15 + 0.85 * pow(max(0, cos(5 * t)), 20)));
    }

    function finish() {
      if (signal.aborted) return;
      controls.abort();
      cancelAnimationFrame(request);
      clearTimeout(timeout);
      view.remove();
      for (const target of covered) target.inert = false;
      message.textContent = '';
      stop = null;
    }
    function tick(now) {
      if (signal.aborted) return;
      if (prev) elapsed += min(0.35, (now - prev) / 1000);
      prev = now;
      if (elapsed >= duration) return finish();
      draw(elapsed);
      request = requestAnimationFrame(tick);
    }
    let timeout;
    printLogo();
    size();
    draw(0);
    document.body.append(view);
    stop = finish;
    for (const target of covered) target.inert = true;
    message.textContent =
      'El avión 488 de Gorbea vuela sobre La Araucanía con un letrero de BUSKIT. Presiona Escape para volver.';
    logo.addEventListener(
      'load',
      () => {
        printLogo();
        if (quiet.matches) draw(0);
      },
      { signal }
    );
    backdrop.addEventListener('click', finish, { signal });
    foot.addEventListener(
      'click',
      (event) => {
        if (event.target.closest('a')) finish();
      },
      { signal }
    );
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape') finish();
      },
      { signal }
    );
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) finish();
      },
      { signal }
    );
    window.addEventListener(
      'scroll',
      () => {
        if (Math.abs(window.scrollY - scrollAtStart) > 12) finish();
      },
      { passive: true, signal }
    );
    window.addEventListener(
      'resize',
      () => {
        size();
        draw(elapsed);
      },
      { signal }
    );
    quiet.addEventListener('change', finish, { signal });
    if (quiet.matches) timeout = setTimeout(finish, 4000);
    else request = requestAnimationFrame(tick);
  }

  // Una ilustración de La Araucanía a la hora azul. La vista se compone por profundidad.
  function paisaje(c, w, h) {
    let seed = 488;
    function rand() {
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      return (seed >>> 0) / 4294967296;
    }
    const { sin, cos, PI } = Math,
      s = Math.min(h / 630, w / 980),
      big = w / h < 1.1;
    function grad(y1, y2, stops) {
      let g = c.createLinearGradient(0, y1, 0, y2);
      stops.forEach(([t, v]) => g.addColorStop(t, v));
      return g;
    }
    function poly(p, f, stroke, wide = 1) {
      c.beginPath();
      p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      if (f) {
        c.closePath();
        c.fillStyle = f;
        c.fill();
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = wide;
        c.stroke();
      }
    }
    function dot(x, y, r, color) {
      c.beginPath();
      c.arc(x, y, r, 0, PI * 2);
      c.fillStyle = color;
      c.fill();
    }
    function halo(x, y, r, col) {
      let g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(1, 'transparent');
      dot(x, y, r, g);
    }
    c.fillStyle = grad(0, h, [
      [0, '#031624'],
      [0.22, '#0b314a'],
      [0.4, '#235a79'],
      [0.54, '#777e9b'],
      [0.62, '#d18b91'],
      [0.68, '#ffa97c'],
      [0.725, '#ffe2a4'],
      [0.94, '#734e75']
    ]);
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'screen';
    halo(w * 0.31, h * 0.72, h * 0.46, '#fd7b49a1');
    halo(w * 0.235, h * 0.705, h * 0.17, '#ffd274ce');
    halo(w * 0.72, h * 0.22, h * 0.49, '#0c999c32');
    for (let i = 0; i < (w * h) / 2200; i++) {
      let x = w * rand(),
        y = h * rand() * 0.57,
        r = rand() ** 5 * 1.25 + 0.24;
      c.globalAlpha = (0.26 + rand() * 0.72) * (1 - (y / h) * 1.55);
      dot(x, y, r, '#edfff9');
      if (r > 1.4) {
        halo(x, y, 7, '#c8fffe7e');
        poly(
          [
            [x - 4, y],
            [x + 4, y]
          ],
          null,
          '#add9ee',
          0.45
        );
        poly(
          [
            [x, y - 5],
            [x, y + 5]
          ],
          null,
          '#cbeef2',
          0.45
        );
      }
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    function cloud(x, y, wd, ht, color) {
      let pts = [],
        p = rand() * 8;
      for (let i = 0; i <= 86; i++) {
        let t = i / 86;
        pts.push([
          x + wd * t,
          y -
            ht *
              Math.pow(sin(t * PI), 1.7) *
              (0.71 + 0.12 * sin(t * 25 + p) + 0.12 * sin(t * 41 + p) + 0.09 * rand()) +
            wd * 0.028 * t
        ]);
      }
      pts.push(
        [x + wd * 0.79, y + wd * 0.026],
        [x + wd * 0.46, y + ht * 0.09],
        [x + wd * 0.22, y + ht * 0.05]
      );
      poly(pts, color);
    }
    for (let j = 0; j < 74; j++) {
      let y = 0.48 + 0.24 * rand(),
        x = rand() * 1.15 - 0.2,
        l = (0.04 + 0.32 * rand()) * w;
      cloud(
        x * w,
        y * h,
        l,
        (1.6 + rand() * 10) * s,
        y < 0.55 ? '#ffc6c51a' : rand() < 0.5 ? '#5d608043' : '#ffdeb657'
      );
    }
    const vx = w * (big ? 0.66 : 0.71),
      vy = h * (big ? 0.523 : 0.506);
    // Pequeñas columnas de vapor, a contraluz.
    c.globalCompositeOperation = 'screen';
    for (let j = 0; j < 48; j++) {
      let t = j / 47;
      halo(
        vx + t * 125 * s,
        vy - (4 + 40 * Math.pow(t, 0.63) + sin(t * 8) * 5) * s,
        (6 + 18 * t + rand() * 5) * s,
        'rgba(248,211,212,' + 0.136 * (1 - t) + ')'
      );
    }
    c.globalCompositeOperation = 'source-over';
    function ridge(base, amp, tone, seed2, trees = false, slant = 0) {
      const points = [];
      let step = trees ? 1.4 : 2.2,
        n = 0;
      for (let x = -1; x <= w + step; x += step) {
        let a = x / w,
          b = a * 8 + seed2;
        n = n * 0.92 + rand() - 0.5;
        let y =
          h * (base + slant * (a - 0.5)) +
          amp *
            (sin(b) * 0.47 +
              sin(b * 3.3) * 0.22 +
              sin(b * 7.13) * 0.102 +
              sin(b * 14.87) * 0.05 +
              n * 0.029) +
          (trees ? rand() ** 4 * 6 * s : 0);
        points.push([x, y]);
      }
      poly([...points, [w, h], [0, h]], tone);
      return points;
    }
    ridge(0.679, h * 0.068, '#866587', 0.9);
    ridge(0.693, h * 0.061, '#645477', 2);
    c.save();
    c.translate(vx, vy);
    let m = Math.min(h / 680, w / 760);
    c.scale(m, Math.max(m, h / 940));
    const perfil = [
      [-436, 170],
      [-264, 124],
      [-218, 113],
      [-176, 97],
      [-142, 88],
      [-100, 69],
      [-84, 65],
      [-46, 42],
      [-27, 27],
      [-10, 4],
      [-4, 0],
      [14, 1],
      [38, 22],
      [55, 32],
      [67, 44],
      [94, 55],
      [131, 76],
      [153, 82],
      [221, 112],
      [361, 146],
      [420, 195],
      [-436, 195]
    ];
    perfil.splice(-2, 2, [564, 201], [820, 370], [820, 510], [-800, 510], [-800, 350], [-533, 226]);
    poly(
      perfil,
      grad(0, 189, [
        [0, '#b6c5e0'],
        [0.63, '#475987'],
        [1, '#304573']
      ])
    );
    c.save();
    c.clip();
    poly(
      [
        [-250, 143],
        [-2, -2],
        [11, -6],
        [-11, 30],
        [-40, 48],
        [-45, 61],
        [-112, 86],
        [-183, 117]
      ],
      '#edabab'
    );
    poly(
      [
        [-160, 89],
        [-75, 45],
        [-15, -1],
        [2, -2],
        [1, 5],
        [-20, 35],
        [-53, 51],
        [-78, 65],
        [-114, 74],
        [-104, 69]
      ],
      '#ffe4cf'
    );
    poly(
      [
        [0, 0],
        [24, -5],
        [97, 56],
        [114, 72],
        [67, 46],
        [73, 54],
        [21, 25],
        [54, 56],
        [30, 38],
        [5, 24],
        [17, 46],
        [-4, 23],
        [3, 12],
        [-23, 46]
      ],
      '#e4e8f6'
    );
    for (let j = 0; j < 185; j++) {
      let q = rand() * 2 - 1,
        base = 150 + rand() * 40,
        z = rand() ** 1.45,
        ex = q * 337 * z,
        ey = (base - 40 * Math.abs(q)) * z + 8;
      let mx = ex * 0.64 + rand() * 10 - 5,
        my = ey * 0.69;
      poly(
        [
          [q * 13 + rand() * 7, rand() * 10],
          [mx - 3, my],
          [ex, ey],
          [mx + rand() * 8, my - 3]
        ],
        q > 0 ? (rand() > 0.5 ? '#2e47715c' : '#a3b9e44a') : rand() > 0.62 ? '#ffccac7e' : '#574e7a4a'
      );
    }
    poly(
      [
        [-270, 132],
        [-183, 98],
        [-39, 51],
        [-95, 88],
        [-62, 74],
        [-116, 112],
        [-162, 126]
      ],
      '#6e668c9c'
    );
    c.restore();
    c.restore();
    ridge(0.743, h * 0.065, '#424e76', 1.3, false, -0.03);
    ridge(0.762, h * 0.072, '#293d63', 6.7, true, -0.04);
    ridge(
      0.802,
      h * 0.056,
      grad(h * 0.74, h * 0.9, [
        [0, '#162d4c'],
        [1, '#355573']
      ]),
      12.5,
      true,
      0.07
    );
    c.globalCompositeOperation = 'screen';
    halo(w * 0.26, h * 0.71, w * 0.29, '#e880612b');
    halo(w * 0.59, h * 0.9, h * 0.41, '#fc935135');
    c.globalCompositeOperation = 'source-over';
    let base = h * 0.882;
    // La ciudad y su estación, tejados y luces encendidas.
    for (let j = 0; j < 920; j++) {
      let x = rand() * w,
        y = base - (rand() ** 1.9 * 0.084 + 0.017 * cos((14 * x) / w)) * h;
      let n = (0.28 + rand() * 1.65) * s;
      if (j % 4 === 0) halo(x, y, 8 * n, '#ffa9635a');
      dot(x, y, n, rand() > 0.14 ? '#ffce89' : '#d5f7ff');
    }
    function casona(x, y, size, tower = false) {
      c.save();
      c.translate(x, y);
      c.scale(size, size);
      let ancho = tower ? 26 : rand() * 48 + 24,
        alto = tower ? 76 : rand() * 18 + 10;
      c.fillStyle = '#0a1f32';
      c.fillRect(0, -alto, ancho, alto + 84);
      poly(
        [
          [-5, -alto],
          [ancho * 0.54, -alto - (tower ? 37 : 9)],
          [ancho + 5, -alto]
        ],
        '#0c1d30'
      );
      if (tower) {
        poly(
          [
            [14, -111],
            [14, -124]
          ],
          null,
          '#0b1924',
          2
        );
        poly(
          [
            [10, -120],
            [18, -120]
          ],
          null,
          '#0b1924',
          2
        );
        dot(13, -64, 4, '#ffbf82');
      }
      for (let i = 4; i < ancho - 4; i += 8) {
        if (rand() < 0.4 && !tower) continue;
        c.fillStyle = rand() > 0.25 ? '#f29b61' : '#ffe294';
        c.fillRect(i, 5 - alto + (tower ? 20 : 0), 3, tower ? 12 : 4);
      }
      c.restore();
    }
    for (let i = 0; i < 100; i++) casona(w * rand(), h * (0.878 + rand() * 0.022), (0.36 + 0.5 * rand()) * s);
    casona(0.37 * w, h * 0.896, s * 0.74, true);
    ridge(0.915, 22 * s, '#092036', 7, true, 0.055);
    c.fillStyle = grad(0.878 * h, 0.945 * h, [
      [0, '#0d284000'],
      [0.41, '#10283c'],
      [1, '#092036']
    ]);
    c.fillRect(0, 0.878 * h, w, 0.122 * h);
    // Ruta sinuosa de faros entre lomajes.
    function road(col, dy, wd) {
      c.beginPath();
      c.moveTo(0.515 * w, 0.897 * h + dy);
      c.bezierCurveTo(0.74 * w, 0.91 * h + dy, 0.72 * w, 0.938 * h + dy, 0.52 * w, 0.942 * h + dy);
      c.bezierCurveTo(0.32 * w, 0.95 * h + dy, 0.29 * w, 0.971 * h + dy, 0.45 * w, 1.012 * h + dy);
      c.lineWidth = wd;
      c.strokeStyle = col;
      c.stroke();
    }
    c.save();
    c.beginPath();
    c.moveTo(0.51 * w, 0.896 * h);
    c.lineTo(0.85 * w, 0.911 * h);
    c.lineTo(0.91 * w, h);
    c.lineTo(0.16 * w, h);
    c.lineTo(0.18 * w, 0.937 * h);
    c.closePath();
    c.clip();
    road('#1a3851', 0, 10 * s);
    road('#ff9b67', 0, 1.6 * s);
    road('#75eff0', 3 * s, 1.3 * s);
    c.restore();
    for (let i = 0; i < 38; i++) {
      let t = i / 38,
        x = w * (0.515 + 0.675 * t - 0.735 * t * t + 0.065 * t * t * t),
        y = h * (0.897 + 0.039 * t + 0.045 * t * t - 0.039 * t * t * t);
      dot(x, y - 3 * s, 1.2 * s, '#ffda90');
      halo(x, y - 3 * s, 6 * s, '#ff993c8e');
    }
    // Araucarias en silueta, modeladas rama por rama.
    function araucaria(x, y, tall, dark) {
      c.save();
      c.translate(x, y);
      c.scale(tall / 300, tall / 300);
      poly(
        [
          [-4, 0],
          [-2, -260],
          [1, -298],
          [5, 0]
        ],
        dark
      );
      for (let i = 0; i < 14; i++)
        for (let side of [-1, 1]) {
          let z = -287 + i * 10.5 + rand() * 8,
            len = (27 + Math.sin(i * 0.21) * 30) * (1 - 0.45 * rand());
          if (i > 8 && rand() < 0.34) continue;
          let xend = side * len,
            yend = z - rand() * 15 - 5;
          c.beginPath();
          c.moveTo(0, z);
          c.quadraticCurveTo(xend * 0.85, z + 18, xend, yend);
          c.strokeStyle = dark;
          c.lineWidth = 2.7;
          c.stroke();
          for (let j = 0; j < 11; j++) {
            let xp = xend + rand() * 22 - 11,
              yp = yend - 4 + rand() * 11 - 4;
            poly(
              [
                [xend, yend + 4],
                [xp, yp],
                [xp + side * (7 + rand() * 6), yp - rand() * 9],
                [xp + 4, yp + 3]
              ],
              dark
            );
            dot(xp, yp, 2 + rand() * 3, dark);
          }
        }
      for (let j = 0; j < 42; j++) dot(rand() * 38 - 19, -291 + rand() * 13, rand() * 8, dark);
      c.restore();
    }
    for (let i = 0; i < 220; i++) {
      let x = rand() * w,
        tall = (rand() * 50 + 35) * s * (0.7 + Math.abs(0.5 - x / w) * 2),
        y = h * 1.025;
      if (x > 0.24 * w && x < 0.73 * w) continue;
      for (let k = 0; k < 10; k++) {
        let u = k / 10;
        poly(
          [
            [x, y - tall + u * tall * 0.92],
            [x - (4 + u * 14) * s, y - tall + (u + 0.3) * tall],
            [x + (5 + u * 11) * s, y - tall + (u + 0.3) * tall]
          ],
          '#071a2c'
        );
      }
    }
    araucaria(0.914 * w, h * 1.04, Math.min(h * 0.415, w * 0.37), '#031522');
    araucaria(0.976 * w, h * 1.04, Math.min(h * 0.31, w * 0.25), '#041625');
    araucaria(0.052 * w, h * 1.02, Math.min(h * 0.364, w * 0.38), '#041321');
    araucaria(0.108 * w, h * 1.03, Math.min(h * 0.248, w * 0.26), '#051724');
    c.fillStyle = grad(0.84 * h, h, [
      [0, '#071e2900'],
      [0.83, '#071e293c'],
      [1, '#071e29']
    ]);
    c.fillRect(0, 0.84 * h, w, h * 0.16);
  }
})();
