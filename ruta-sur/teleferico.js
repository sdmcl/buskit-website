// Teleférico de Santiago. El anclaje recorre el cable y la cabina cuelga
// de él. Los reflejos y los marcos se pintan una sola vez a doble resolución.
function createCableCar(ctx) {
  function cabin(colors) {
    const sprite = document.createElement('canvas');
    sprite.width = 192;
    sprite.height = 200;
    const pen = sprite.getContext('2d');
    pen.setTransform(2, 0, 0, 2, 96, 10);

    function glaze(x1, y1, x2, y2, stops) {
      const fill = pen.createLinearGradient(x1, y1, x2, y2);
      stops.forEach((color, i) => fill.addColorStop(i / (stops.length - 1), color));
      return fill;
    }
    function part(d, fill, line, width = 1) {
      const path = new Path2D(d);
      if (fill) {
        pen.fillStyle = fill;
        pen.fill(path);
      }
      if (line) {
        pen.strokeStyle = line;
        pen.lineWidth = width;
        pen.stroke(path);
      }
    }
    const frame = '#0d1425';
    const paint = glaze(-44, 40, 44, 46, colors);
    const glass = glaze(0, 31, 3, 70, ['#091127', '#396896', '#7596bc', '#2e4867', '#0d1527']);
    const metal = glaze(-9, 0, -2, 0, ['#f7b48e', '#788da3', '#2a3a4f']);

    // Horquilla, travesaño y techo con el filo iluminado por el poniente.
    part('M-2 0H3V5L-5 12V21H-11V11Z', metal, frame, 1.8);
    part('M-18 25V21L-13 18H9L15 20V26Z', frame);
    part('M-14 21H9', null, '#91b0be', 1.2);
    part('M-39 34Q-37 24-26 24L15 22Q32 22 39 31L42 42Q46 67 39 79Q36 86 23 88L-17 91Q-34 90-39 83Q-48 72-39 34Z', paint, frame, 2.4);
    part('M-39 35Q-36 27-27 26L15 24Q31 24 37 31', null, '#ffc7a4', 1.6);
    part('M-38 35L15 32Q33 32 38 35L40 64Q39 69 35 70L17 74L-21 77Q-39 76-41 70Q-44 56-38 35Z', glass, frame, 2.5);

    // Vidrios curvos. Cordillera, destellos del valle y perfiles de pasajeros.
    part('M-38 54L-28 47L-23 50L-15 43L-9 47L-5 45L9 51L15 49L24 51L39 47V66L16 72L-26 74L-40 68Z', '#16233896');
    part('M-39 59L-27 56L-15 55L14 49L10 54L-21 59L-40 62Z', '#ffb58b9e');
    part('M-32 73Q-31 62-23 62C-30 53-16 48-16 57V61Q-9 63-8 74ZM8 72Q8 62 14 60C6 49 22 47 21 56L20 60Q27 63 26 70Z', frame);
    part('M-31 36L-24 36L-39 65L-40 58ZM-10 36L1 35L-19 71L-24 72ZM7 35L13 34L-6 70L-9 71Z', '#c8ecff3d');
    part('M22 34L36 36L39 67L24 71Z', '#06172f9e');
    part('M-25 35Q-29 48-27 75M-4 34L-4 75M18 33Q22 50 20 73M32 34L35 70M-40 65L-25 68L20 65L39 61', null, frame, 2.8);
    part('M-23 38L-6 37M-1 37L16 36M-26 75L17 72M-40 71L-30 73', null, '#ffe7bf', 1.4);
    part('M-4 76V88M20 74L19 86', null, '#0815298a', 1.5);
    part('M-33 84L-17 87L19 84L36 79L30 86L-19 91L-29 89Z', '#081529ac');
    return sprite;
  }

  const blue = cabin(['#8be9ff', '#00b6ff', '#0386f7', '#015cae', '#062456']);
  const red = cabin(['#ffaf69', '#ff5839', '#fc3027', '#d70928', '#650a27']);
  const start = 560, span = 1817 - start;

  function line(time, near, lift) {
    const from = (near ? 141 : 131) - lift;
    const rise = from - (near ? 101 : 81);
    const sag = 16;
    const dir = near ? 1 : -1;
    // Misma parábola para la línea dibujada y el punto de suspensión.
    ctx.lineWidth = near ? 2.1 : 1.4;
    ctx.strokeStyle = near ? '#091225ee' : '#142036bd';
    ctx.beginPath();
    ctx.moveTo(start, from);
    ctx.quadraticCurveTo(start + span / 2, from - rise / 2 + sag / 2, 1817, from - rise);
    ctx.stroke();
    for (let i = -1; i <= 2; i++) {
      // La proyección aumenta el tamaño y el desplazamiento al aproximarse.
      const depth = (near ? .46 + .455 * i : .733 + .406 * i) + dir * time * .032;
      const u = depth * (.83 + .17 * depth);
      if (u < 0 || u > 1.05) continue;
      const x = start + span * u;
      const y = from - rise * u + sag * u * (1 - u);
      const scale = (.43 + .62 * u) * (near ? 1 : .77);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.globalAlpha *= Math.min(1, u * 9) * (near ? 1 : .92);
      const slope = Math.atan((sag * (1 - 2 * u) - rise) / span);
      ctx.rotate(slope);
      ctx.fillStyle = '#0a1220';
      ctx.fillRect(-13, -2.6, 26, 5);
      ctx.fillStyle = '#e4af88';
      ctx.fillRect(-10, -2.4, 20, 1);
      ctx.rotate(-slope + Math.sin(time * 2.7 + i * 5 + dir) * .023);
      ctx.drawImage(near ? red : blue, -48, -5, 96, 100);
      ctx.restore();
    }
  }

  return function santiago(time, framing) {
    // En tabletas el texto llega más lejos sobre el cerro.
    const lift = Math.max(0, Math.min(32, (framing.left - 975) * .4));
    line(time, false, lift);
    line(time, true, lift);
  };
}
