// El reloj y las pausas pertenecen a la portada. Coordenadas del paisaje original.
function createSouthernEffects(ctx, invalidate) {
  const tren = createTrenCautin(ctx);
  const launch = new Image();
  launch.onload = invalidate;
  launch.src = 'assets/lancha-puerto-montt.svg';

  // Deja fuera los muelles, los mástiles y las embarcaciones amarradas.
  const bay = new Path2D('M1188 205H1620L1580 278H1460L1444 245H1435V232H1423V241H1387V230H1374V240L1349 248 1306 242 1282 223H1247L1240 230H1188Z');
  const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  pool.addColorStop(0, '#041f35');
  pool.addColorStop(1, '#041f3500');
  const mist = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  mist.addColorStop(0, '#ffe0bc');
  mist.addColorStop(.55, '#ffe2cb6b');
  mist.addColorStop(1, '#ffeddb00');

  function haze(gradient, x, y, width, height, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width, height);
    ctx.fillStyle = gradient;
    ctx.globalAlpha = alpha;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  // Reflejos fijos en el agua, con destellos que se encienden en fases distintas.
  const ripples = Array.from({ length: 108 }, (_, i) => ({
    x: 1354 + 247 * ((i * .618034) % 1),
    y: 213 + 60 * ((i * .34752) % 1),
    phase: i * 4.17,
    rate: 2.8 + (i % 8) * .29
  }));

  function puertoMontt(time, framing) {
    const t = time / 10.8;
    const x = 1218 + (Math.min(1540, framing.right - 38) - 1218) * t;
    const y = 216 + 8 * t + 13 * t ** 3 + .5 * Math.sin(time * 3.1);
    const width = 59 + 16 * t;
    ctx.save();
    ctx.clip(bay);
    ctx.fillStyle = '#fffce7';
    for (const wave of ripples) {
      const light = Math.sin(time * wave.rate + wave.phase);
      if (light < .46) continue;
      ctx.globalAlpha = (light - .46) * 1.4;
      ctx.fillRect(wave.x, wave.y, 4.4 * light, 1);
      if (light > .975) ctx.fillRect(wave.x + 1.6, wave.y - 1.2, .9, 3.4);
    }
    if (!launch.naturalWidth) {
      ctx.restore();
      return;
    }

    // La estela se abre desde popa. Las franjas del reflejo se desplazan
    // por separado para romper la imagen invertida sobre las ondulaciones.
    ctx.translate(x, y);
    ctx.scale(width / 120, width / 120);
    haze(pool, -3, 2, 73, 9, .9);
    ctx.fillStyle = '#e9ffff';
    for (let i = 0; i < 90; i++) {
      const age = (time * .37 + i * .618034) % 1;
      const side = i % 2 ? 1 : -1;
      const spread = 3 + age * (14 + 9 * Math.sin(i * 1.7));
      ctx.globalAlpha = (.85 - .78 * age) * Math.min(1, age * 14);
      ctx.fillRect(-42 - age * 154, spread * side - age * 5 + Math.sin(i + time * 4),
        4 + age * 9, 1.5);
    }
    ctx.scale(1, -1);
    for (let i = 0; i < 8; i++) {
      ctx.globalAlpha = .45 - .05 * i;
      const offset = Math.sin(3 * time + i * 2.5) * (i + 1);
      ctx.drawImage(launch, 0, 50 - i * 6, 120, 6, -60 + offset, -3 - i * 2.6, 120, 2.25);
    }
    ctx.restore();

    ctx.translate(x, y);
    ctx.scale(width / 120, width / 120);
    ctx.rotate(.012 * Math.sin(3.1 * time + 1));
    ctx.drawImage(launch, -60, -57, 120, 60);
    ctx.fillStyle = '#ebffff';
    for (let i = 0; i < 20; i++) {
      const age = (time * 1.5 + i * .37) % 1;
      ctx.globalAlpha = .85 * Math.sin(Math.PI * age);
      ctx.fillRect(50 - 40 * age, -2 + Math.sin(time * 7 + i) * 2, 6, 1.35);
    }
  }

  // Dos filas irregulares en perspectiva. Cada ave alterna batidos y planeos.
  const flock = [
    [0, 0, .97], [-49, -8, .83], [-93, -18, .76], [-151, -25, .69],
    [-53, 16, 1.08], [-119, 24, 1.15], [-165, 45, .98], [-225, 49, .88]
  ];
  function bird(x, y, size, time, index) {
    const phase = index * 2.46;
    const beat = time * (11.5 + index * .32) + phase;
    const effort = Math.min(1, Math.max(0, .7 + Math.sin(time * 1.7 + phase)));
    // El extremo flexible del ala sigue al hombro con un pequeño retardo.
    const joint = -3 + 5 * Math.sin(beat) * effort;
    const tip = -1.5 + 10 * Math.sin(beat - .53) * effort;
    ctx.save();
    ctx.translate(x, y - .85 * Math.sin(beat) * effort);
    ctx.scale(size, size);
    ctx.rotate(-.06 + .12 * Math.sin(time + phase));
    ctx.globalAlpha = Math.min(.95, .61 + .32 * size);
    ctx.beginPath();
    ctx.moveTo(-7, 1);
    ctx.lineTo(-2, -.4);
    ctx.quadraticCurveTo(-7, joint - 2.7, -15, tip);
    ctx.quadraticCurveTo(-9, joint + 1.6, -.9, 1.2);
    ctx.quadraticCurveTo(2, 2.2, 5.3, .2);
    ctx.lineTo(8.3, -.2);
    ctx.quadraticCurveTo(6.6, -2, 3.1, -.9);
    ctx.quadraticCurveTo(9, joint + .4, 13.6, tip * .76);
    ctx.quadraticCurveTo(8, joint - 2.7, .4, -.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function temuco(time, framing) {
    // Dos capas de bruma se deslizan a velocidades distintas sobre el valle.
    for (let i = 0; i < 18; i++) {
      const x = 752 + i * 59 + time * 10;
      const y = 298 + 10 * Math.sin(i * 1.72 + time * .46);
      haze(mist, x, y, 118 + 30 * Math.cos(i), 16 + 6 * Math.sin(i), .13);
      haze(mist, x - time * 4, y - 7, 69, 9, .17);
    }
    for (let i = 0; i < 8; i++) {
      haze(mist, 989 + i * 109 + time * 4, 228 + 10 * Math.sin(i * 1.6), 142, 14, .095);
    }

    // La luz cálida aparece entre los bancos de niebla al fondo del cauce.
    const sunrise = .5 - .5 * Math.cos(time * Math.PI / 5.4);
    for (let i=0; i<7; i++) {
      const x = 942 + i*57 + 50*Math.sin(time*.41+i);
      haze(mist, x, 351 - i*2.7, 87, 9 + 3*Math.cos(i+time), .12 + .15*sunrise);
    }
    tren(time,framing);
    const t = time / 10.8;
    const start = Math.max(1080, Math.min(framing.left + 173, 1190));
    const lead = start + (Math.min(framing.right - 28, 1485) - start) * t;
    const height = 165 - 45 * t + 2 * Math.sin(Math.PI * t);
    const apparentSize = 1 + Math.max(0, .68 - framing.sx);
    ctx.fillStyle = '#231d25';
    flock.forEach(([dx, dy, size], index) => {
      const x = lead + dx + 6 * Math.sin(time * .74 + index);
      const y = height + dy + 4 * Math.sin(time * 1.12 + index * 1.7);
      bird(x, y, size * apparentSize, time, index);
    });
  }

  return { 'Puerto Montt': puertoMontt, Temuco: temuco };
}
