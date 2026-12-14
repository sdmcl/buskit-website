// Recreación del proyecto del MOP. La vista mira desde el canal hacia el tablero,
// con la pila sur a la izquierda y la norte más alta y cercana a la derecha.
function createChacao(ctx) {
  const width = 1200;
  const towers = [
    { x: 124, top: 55, foot: 185, depth: 12, fork: 0 },
    { x: 543, top: 34, foot: 195, depth: 15, fork: 29 },
    { x: 1059, top: 9, foot: 203, depth: 18, fork: 0 }
  ];
  const deck = x => 133 + x * .007 + .000022 * (x - 600) ** 2;
  const size = x => .76 + x * .00024;
  const columns = towers.flatMap(t => {
    if (!t.fork) return [t.x];
    const joint = t.top + 56;
    const offset = t.fork * (deck(t.x) - joint) / (t.foot - joint);
    return [t.x - offset, t.x + offset];
  });
  const structure = document.createElement('canvas');
  structure.width = width * 2;
  structure.height = 422;
  const pen = structure.getContext('2d');
  pen.scale(2, 2);

  // Se reutilizan las mismas ópticas en el tablero, los vehículos y las balizas.
  function light(color, edge) {
    const stamp = document.createElement('canvas');
    stamp.width = stamp.height = 40;
    const p = stamp.getContext('2d');
    const glow = p.createRadialGradient(20, 20, 0, 20, 20, 20);
    glow.addColorStop(0, '#ffffea');
    glow.addColorStop(.12, color);
    glow.addColorStop(.31, edge + '95');
    glow.addColorStop(.65, edge + '24');
    glow.addColorStop(1, edge + '00');
    p.fillStyle = glow;
    p.fillRect(0, 0, 40, 40);
    return stamp;
  }
  const amber = light('#ffd293', '#ff862b');
  const red = light('#ff8162', '#ff2012');
  const white = light('#fffde9', '#bdddff');

  function stroke(path, color, thickness) {
    pen.lineWidth = thickness;
    pen.strokeStyle = color;
    pen.stroke(path);
  }
  function bar(ax, ay, bx, by, color, thickness) {
    const path = new Path2D();
    path.moveTo(ax, ay);
    path.lineTo(bx, by);
    stroke(path, color, thickness);
  }

  // Dos juegos de cables. Las péndolas tocan la misma parábola que dibuja el cable.
  function suspensions(front) {
    const supports = [
      [6, deck(6) - 2],
      ...towers.map(t => [t.x - (front ? 0 : t.depth), t.top + (front ? 0 : 2)]),
      [1193, deck(1193) - 1]
    ];
    for (let i = 1; i < supports.length; i++) {
      const [a, h] = supports[i - 1], [b, k] = supports[i];
      const mid = (a + b) / 2;
      const sag = b - a > 300 ? deck(mid) - (h + k) / 2 - 15 : 8;
      const cable = new Path2D();
      cable.moveTo(a, h);
      cable.quadraticCurveTo(mid, (h + k) / 2 + 2 * sag, b, k);
      const count = Math.round((b - a) / (9.3 * size(mid)));
      for (let j = 1; j < count; j++) {
        const u = j / count;
        const x = a + (b - a) * u;
        const y = h + (k - h) * u + 4 * sag * u * (1 - u);
        bar(x, y, x, deck(x), front ? '#30405ac4' : '#27405c85', size(x));
        if (front) {
          bar(x, y, x, y + 2.2, '#192737', 1.7);
          if (j % 4 === 0) pen.drawImage(amber, x - 3, y - 3, 6, 6);
        }
      }
      stroke(cable, front ? '#172736' : '#35475a', (front ? 3.2 : 2) * size(mid));
      pen.save();
      pen.translate(0, -.8);
      stroke(cable, front ? '#c2c8d3' : '#8796aa', front ? 1 : .6);
      pen.restore();
    }
  }

  function concrete(t, front) {
    const x = t.x - (front ? 0 : t.depth);
    const y = t.top + (front ? 0 : 2);
    const base = t.foot - (front ? 0 : 3);
    const scale = size(x);
    const edge = (x > 700 ? 1 : -1) * scale;
    const finish = pen.createLinearGradient(x, y, x, base);
    finish.addColorStop(0, '#bbc4d0');
    finish.addColorStop(.39, '#718099');
    finish.addColorStop(.58, '#eca775');
    finish.addColorStop(.8, '#52627b');
    finish.addColorStop(1, '#263746');

    function column(ax, ay, bx, by) {
      const w = (t.fork ? 8.4 : 7.2) * scale;
      bar(ax, ay, bx, by, '#172b43', w + 1);
      bar(ax + edge, ay, bx + edge, by, front ? finish : '#627089', w * .59);
      bar(ax + 3 * edge, ay, bx + 3 * edge, by, '#ffddb378', 1.2);
      for (let z = ay + 6; z < by; z += 5.5) {
        const c = ax + (bx - ax) * (z - ay) / (by - ay);
        bar(c - w / 2, z, c + w / 2, z, '#0b1c331e', .55);
      }
    }
    // La pila de Roca Remolino se bifurca en cuatro apoyos.
    const joint = t.fork ? y + 56 : base;
    column(x, y - 1, x, joint + 2);
    if (t.fork) {
      for (const side of [-1, 1]) column(x, joint, x + side * t.fork, base);
    }
    bar(x, y - 2, x, y + 2, '#253145', 10 * scale);
    bar(x - 3, y - 2, x + 3, y - 2, '#bfcad3', 1);
    if (!front) {
      bar(x, y + 7, t.x, y + 5, '#314259', 4.7);
      bar(x, y + 5, t.x, y + 3, '#d9ae8d', 1.2);
      bar(x, y + 43, t.x, y + 41, '#263649', 5);
      bar(x, y + 41, t.x, y + 39, '#788ca1', 1.35);
    }
  }

  function build() {
    suspensions(false);
    for (const t of towers) {
      const l = t.x - t.depth - t.fork - 7;
      const r = t.x + t.fork + 7;
      const y = t.foot;
      pen.fillStyle = '#0d263a';
      pen.fillRect(l, y - 6, r - l, 10);
      pen.fillStyle = '#81909a';
      pen.fillRect(l + 1, y - 6, r - l - 2, 2);
      pen.fillStyle = '#44576a';
      pen.fillRect(l + 2, y - 3, r - l - 8, 4);
      concrete(t, false);
    }
    const road = new Path2D();
    road.moveTo(0, deck(0));
    for (let x = 10; x <= width; x += 10) road.lineTo(x, deck(x));
    pen.save();
    pen.translate(0, 3.5);
    stroke(road, '#101c31', 10);
    stroke(road, '#932d2c', 5.2);
    pen.translate(0, -2.2);
    stroke(road, '#ff884b', 1.3);
    pen.translate(0, -2.9);
    stroke(road, '#273342', 3.3);
    pen.translate(0, -1.5);
    stroke(road, '#ffbd7a', .8);
    pen.restore();
    for (let x = 2; x < width; x += size(x) * 5) {
      bar(x, deck(x) - 4, x, deck(x) + 1, '#16263d', .8);
    }
    for (let x = 15; x < width; x += 32 * size(x)) {
      const y = deck(x) - 12 * size(x);
      bar(x, y, x, deck(x), '#1e3042', 1);
      pen.drawImage(amber, x - 7, y - 7, 14, 14);
      pen.drawImage(amber, x - 11, deck(x) - 3, 22, 5);
    }
    suspensions(true);
    for (const t of towers) concrete(t, true);
    // Ambos macizos de anclaje se funden con el perfil de las laderas.
    for (const x of [0, width]) {
      pen.save();
      pen.translate(x, deck(x));
      if (x) pen.scale(-1, 1);
      pen.fillStyle = '#122434';
      pen.fill(new Path2D('M0 -1H8L20 -6L28 -3L34 4V11L18 14L11 13L0 12Z'));
      pen.fillStyle = '#404e5c';
      pen.fill(new Path2D('M6 1L20 -6L24 -4L20 2L19 11H6Z'));
      pen.fillStyle = '#36485a';
      pen.fill(new Path2D('M19 2L24 -4L28 -3L27 10L19 11Z'));
      bar(6, 1, 20, -6, '#a79987', 1);
      pen.drawImage(amber, 18, -10, 12, 12);
      pen.restore();
    }
    const fade = pen.createLinearGradient(0, 0, width, 0);
    fade.addColorStop(0, '#0000');
    fade.addColorStop(.024, '#000');
    fade.addColorStop(.983, '#000');
    fade.addColorStop(1, '#0000');
    pen.globalCompositeOperation = 'destination-in';
    pen.fillStyle = fade;
    pen.fillRect(0, 0, width, 211);
  }
  build();

  return function bridge(time) {
    ctx.drawImage(structure, 0, 0, width, 211);
    ctx.save();
    // Velocidades distintas en cada sentido y luz más intensa al acercarse.
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 15; i++) {
        const distance = i * 80 + 19 * Math.sin(7 * i + dir);
        const x = (distance + width + dir * time * (dir > 0 ? 26 : 32)) % width;
        const y = deck(x) - (dir > 0 ? 2.8 : .5);
        if (columns.some(column => Math.abs(x - column) < 4)) continue;
        ctx.globalAlpha = size(x) * Math.min(1, x / 28, (width - x) / 28);
        const far = dir > 0;
        ctx.drawImage(far ? red : white, x - 11, y - 2.5, 22, 5);
        ctx.drawImage(far ? red : amber, x - 6, y - 4.5, 12, 9);
      }
    }
    for (const t of towers) {
      const phase = Math.sin(time * 3.75 + t.x * .004);
      ctx.globalAlpha = .34 + .65 * Math.max(0, phase) ** 4;
      ctx.drawImage(red, t.x - 10, t.top - 14, 20, 20);
      ctx.drawImage(red, t.x - t.depth - 7, t.top - 9, 14, 14);
      for (const x of [t.x - t.depth - t.fork - 4, t.x + t.fork + 4]) {
        ctx.globalAlpha = .9;
        ctx.drawImage(amber, x - 7, t.foot - 10, 14, 14);
        for (let i = 1; i < 22; i++) {
          const wave = Math.sin(i * 11 + time * 4 + x);
          ctx.globalAlpha = (.38 + wave * .28) * (1 - i / 22);
          ctx.drawImage(amber, x - 9 + wave * 3, t.foot + 3 + i * 1.75, 18 + 4 * wave, 3);
        }
      }
    }
    ctx.restore();
  };
}
