// Caicai Vilú. La cabeza sigue al cuello, las ondas atraviesan el lomo y cada
// intersección con la superficie del canal levanta su propia estela de espuma.
function createChiloe(ctx) {
  const bridge = createChacao(ctx);
  const { PI, cos, sin } = Math;
  const ease = x => .5 - .5 * cos(PI * Math.max(0, Math.min(1, x)));
  const sea = 399;
  const reflection = document.createElement('canvas');
  reflection.width = 520;
  reflection.height = 105;
  const mirror = reflection.getContext('2d');

  function gradient(g, colors) {
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }

  // Cabeza en perfil, con el brillo cálido del ocaso en la cresta y el ojo.
  const skull = document.createElement('canvas');
  skull.width = 350;
  skull.height = 198;
  const pen = skull.getContext('2d');
  pen.scale(3, 3);
  pen.translate(61, 40);
  const paint = (path, fill, stroke, width = 1) => {
    const shape = new Path2D(path);
    if (fill) {
      pen.fillStyle = fill;
      pen.fill(shape);
    }
    if (stroke) {
      pen.lineWidth = width;
      pen.strokeStyle = stroke;
      pen.stroke(shape);
    }
  };
  const skin = gradient(pen.createLinearGradient(0,-17,0,17),
    ['#ffc588','#2cb3a9','#07404b','#041f32','#10898a','#a9ffea']);
  const fin = gradient(pen.createLinearGradient(10,-27,15,2),
    ['#ffd993','#dd7040','#113945','#031d2e']);
  paint('M-18 -9Q-1 -22 2 -34L5 -20L20 -32L16 -21L37 -25L24 -15L44 -14L14 0Z', fin, '#edbc87', .8);
  paint('M-45 5Q-34 19 -17 18L8 15Q21 1 12 -11Q-8 -24 -23 -13L-32 -7L-49 -5Q-56 -5 -55 1L-52 5Z',skin,'#092735',1.3);
  paint('M-53 0Q-45 -1 -43 -3L-31 -5L-13 -14Q-5 -14 4 -9L-11 -7L-24 -1L-28 -4L-42 1Z','#119596');
  paint('M-51 5Q-37 11 -18 6L-10 4Q-15 13 -29 12Q-47 12 -51 5Z','#001320');
  paint('M-47 9Q-22 16 -8 5Q-24 24 -47 9Z','#bdccae');
  paint('M-56 -1Q-54 -7 -48 -5L-30 -7L-22 -14Q-13 -21 -4 -17L9 -12',null,'#ffe0ab',1.4);
  paint('M-45 -1l-5 2q2 -6 5 -2M-29 -5Q-23 -8 -10 -6Q-23 5 -29 -5','#032033');
  paint('M-28 -5Q-21 -7 -15 -5Q-22 2 -28 -5Z','#ffb328');
  paint('M-24 -6L-21 -6L-22 -1Z','#2a2109');
  paint('M-28 -6L-19 -6M-38 -3L-33 -4M-9 -11L-4 -12',null,'#fff7d7',1.2);
  paint('M-6 -6Q10 -5 35 -10Q16 2 28 7Q10 4 2 12Z',skin);
  paint('M-6 -6Q10 -5 35 -10M-4 -3L21 -5M-3 -1L15 1M0 1L9 5',null,'#86fbde',.85);

  function spine(t, rise) {
    const points = [];
    // El cuello emerge antes que el resto del cuerpo.
    const lift = 64 + 9 * sin(2.2 * t);
    for (let i = 0; i < 30; i++) {
      const v = i / 30;
      const a = 1 - v;
      points.push({
        x: 3 * v * a * a * (39 + 8 * sin(t * 2)) + 3 * v * v * a * 4 + v ** 3 * 44,
        y: -lift * a ** 3 - 3 * v * a * a * (lift - 6) - 3 * v * v * a * 19 + 17 * v ** 3,
        radius: 13.6 + 3 * v
      });
    }
    for (let i = 0; i <= 92; i++) {
      const v = i / 92;
      const crest = 2 * PI * v * 2.53 - t * 3.25;
      const wave = (35 + 3 * sin(2 * t)) * sin(crest) * (1 - .6 * v);
      points.push({ x: 44 + 342 * v, y: 17 + ease(v * 8) * (wave - 12), radius: 16.6 - 14 * v });
    }
    for (const p of points) p.y += (1 - rise) * 134;
    return points;
  }

  function ripple(x, t, width, alpha) {
    ctx.save();
    ctx.translate(x, 0);
    ctx.scale(width, 1);
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 23; i++) {
      const phase = (i * .37 + t * .76) % 1;
      ctx.globalAlpha = alpha * (1 - phase) * .8;
      ctx.strokeStyle = i % 3 ? '#50ffe7' : '#f2f7ec';
      const dx = 30 * sin(i * 17) + 18 * phase;
      const dy = cos(i * 8) * (1 + 8 * phase);
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.quadraticCurveTo(dx + 8, dy + 2, dx + 12 + phase * 13, dy);
      ctx.stroke();
    }
    ctx.restore();
  }

  function swim(t, rise) {
    const points = spine(t, rise);
    const wake = [];
    ctx.save();
    ctx.beginPath();
    ctx.rect(-90, -180, 540, 182);
    ctx.clip();
    // Los anillos se orientan con la tangente local. El perfil se afina hacia la cola.
    const palette = ['#ffe1a3','#169e9f','#073648','#00172b','#034c5c','#65dfce','#f5d395'];
    for (let i = points.length - 1; i > 0; i--) {
      const p = points[i], prev = points[i - 1];
      const angle = Math.atan2(p.y - prev.y, p.x - prev.x);
      const radius = p.radius;
      if (p.y * prev.y <= 0) wake.push(p.x);
      if (p.y > radius + 12) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(angle);
      ctx.scale(1, radius / 16);
      if (i % 2 === 0) {
        ctx.fillStyle = '#d79052';
        ctx.beginPath();
        ctx.moveTo(-6, -14);
        ctx.lineTo(4, -21 - 4 * sin(i * .7));
        ctx.lineTo(3, -12);
        ctx.fill();
      }
      ctx.fillStyle = gradient(ctx.createLinearGradient(0, -16, 0, 16), palette);
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 16, 0, 0, PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8cffe6';
      ctx.fillRect(1, -9 + 1.8 * sin(i * .67), 2.2, 2);
      ctx.fillStyle = '#ffc88c';
      ctx.fillRect(1, 7 + 1.5 * cos(i * .8), 1.7, 1.6);
      ctx.restore();
    }
    ctx.translate(0, points[0].y);
    ctx.rotate(.1 * sin(t * 1.8) + .38 * (1 - rise));
    ctx.drawImage(skull, -61, -40, skull.width / 3, skull.height / 3);
    ctx.restore();

    // Reflejo quebrado en las ondulaciones del agua, siempre debajo del animal.
    const { e, a } = ctx.getTransform();
    const edge = Math.round(e - 64 * a);
    const span = Math.round(469 * a);
    ctx.save();
    ctx.resetTransform();
    mirror.clearRect(0, 0, span, 105);
    mirror.drawImage(ctx.canvas, edge, sea - 105, span, 105, 0, 0, span, 105);
    for (let i = 1; i < 35; i++) {
      const shift = sin(t * 4.5 + i * 1.8) * (2 + i * .24);
      ctx.globalAlpha = .32 * rise * (1 - i / 35);
      ctx.drawImage(reflection, 0, 105 - 3 * i, span, 3, edge + shift, sea + 2 * i, span, 1.6);
    }
    ctx.restore();
    ripple(34, t, 1.6, .84);
    for (const x of wake) ripple(x, t + x * .07, .83, .76);
    const width = 70 + t * 24;
    for (let i = 0; i < 85; i++) {
      const phase = (i * .376 + t * 1.22) % 1;
      const x = 19 + (i * 389 % 83) / 83 * width;
      ctx.globalAlpha = .78 * (1 - phase);
      ctx.fillStyle = i % 4 ? '#baffee' : '#ffcb92';
      ctx.fillRect(x, sin(i) * 4 - 4 * phase * (1 - phase) * (i % 19), 1.7, 1.7);
    }
    ctx.globalAlpha = 1;
  }

  return function chiloe(time, { left, right, sx }) {
    ctx.save();
    ctx.translate(510, 101);
    bridge(time);
    ctx.restore();
    const rise = ease((time - .54) / 1.68) * ease((10.2 - time) / 1.4);
    const pad = Math.max(890, left + 79);
    const start = Math.max(1160, pad + 70);
    ctx.translate(Math.min(right - 190, start + (pad - start) * time / 10.8), sea);
    const scale = sx < .52 ? 1.09 : 1;
    ctx.scale(scale, scale);
    swim(time, rise);
  };
}
