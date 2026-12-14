// Miniatura del bus de dos pisos. Coordenadas locales: frente +X, costado +Y, altura +Z.
(() => {
  const axles = [-34, -25, 24, 33];
  const roof = new Path2D('M-48 -11H40Q47 -11 48 -6V6Q47 11 40 11H-48Q-50 11 -50 9V-9Q-50 -11 -48 -11Z');
  const shell = new Path2D('M-48 -.2H45Q48 -.2 48 5L50 16V21Q50 23 48 23H-48Z');
  const stripe = new Path2D('M-48 7.4H25Q32 7.4 36 10L29 14L28 12H-38L-40 16H-48Z');
  const skirt = new Path2D('M-48 16H35L42 19L50 17V21Q50 23 48 23H-48Z');
  const paint = new Path2D('M-44 16.3H33Q37 16.3 42 20L32 17H24L17 19Z');
  const glints = new Path2D('M-38 1H-24L-31 7H-44ZM8 1H19L12 7H2ZM13 12H21L17 16H9Z');
  const windshield = new Path2D('M38 1H44Q47 1 48 6L49.7 16H38Z');
  const cap = new Path2D('M38 -11H41Q48 -11 48 -6V6Q48 11 41 11H38Q42 0 38 -11Z');

  function fade(ctx, x, y, x2, y2, ...stops) {
    const color = ctx.createLinearGradient(x, y, x2, y2);
    stops.forEach((stop, i) => color.addColorStop(i / (stops.length - 1), stop));
    return color;
  }

  function flare(ctx, x, y, r, color) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, color);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function ground(ctx) {
    ctx.fillStyle = '#00112870';
    ctx.fillRect(-52, -9, 101, 22);
    ctx.fillStyle = '#000918b3';
    ctx.fillRect(-49, -10, 98, 21);
    ctx.save();
    ctx.scale(3, 1);
    for (const y of [-7, 7]) {
      flare(ctx, 18, y, 8, '#c4f8ff9c');
      flare(ctx, 16, y, 4, '#fffed9fa');
    }
    ctx.restore();
  }

  function lounge(ctx, start, count, y, h) {
    ctx.fillStyle = fade(ctx, 0, y, 0, y + h, '#734228', '#f9ad50', '#4f3424', '#182b37');
    for (let i = 0; i < count; i++) ctx.fillRect(start + i * 7, y, 6, h);
    ctx.fillStyle = '#ffebbd';
    for (let i = 0; i < count; i++) ctx.fillRect(start + i * 7, y + .6, 5.7, .7);
  }

  function side(ctx) {
    ctx.fillStyle = fade(ctx, 0, 0, 0, 17, '#132b40', '#06101b', '#173a4f', '#030f20');
    ctx.fill(shell);
    lounge(ctx, -46, 12, 2, 4.6);
    lounge(ctx, -37, 9, 12, 3.5);
    ctx.fillStyle = '#c8f5ff35';
    ctx.fill(glints);
    ctx.fillStyle = fade(ctx, 0, 7, 0, 12, '#abc5d6', '#fff', '#e0f1fa');
    ctx.fill(stripe);
    ctx.font = '900 5px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#052f65';
    ctx.fillText('BUS', -12, 11.55);
    ctx.fillStyle = '#008d9c';
    ctx.fillText('KIT', -1.5, 11.55);
    ctx.fillStyle = fade(ctx, 38, 2, 48, 16, '#94d7ee', '#133752', '#001528');
    ctx.fill(windshield);
    ctx.fillStyle = '#97bfd4';
    ctx.fillRect(37, 1, .6, 16);
    ctx.fillStyle = fade(ctx, 0, 16, 0, 23, '#17598a', '#0a386c', '#05162f');
    ctx.fill(skirt);
    ctx.fillStyle = '#11deea';
    ctx.fill(paint);
    ctx.fillStyle = '#dff7ff';
    ctx.fillRect(-42, 15.7, 77, .6);
    for (const x of axles) {
      ctx.beginPath();
      ctx.arc(x, 22, 4.2, 0, 2 * Math.PI);
      ctx.fillStyle = '#020d19';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, 22, 2.7, 0, 2 * Math.PI);
      ctx.fillStyle = fade(ctx, x, 19, x, 25, '#f2ffff', '#486986', '#d2f3ff');
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, 22, 1.25, 0, 2 * Math.PI);
      ctx.fillStyle = '#14314c';
      ctx.fill();
    }
    ctx.fillStyle = '#ffb25c';
    for (const x of [-45, -15, 13, 40]) ctx.fillRect(x, 20, 1.7, .9);
    ctx.fillStyle = '#ff5246';
    ctx.fillRect(-48, 13, 1.4, 8);
    ctx.fillStyle = '#ecffff';
    ctx.fillRect(44, 18, 5.5, 1.5);
  }

  function back(ctx) {
    ctx.fillStyle = '#14335a';
    ctx.fillRect(-9.5, 0, 19, 23);
    ctx.fillStyle = fade(ctx, -9, 0, 9, 0, '#7a99b5', '#ecfaff', '#7394ab');
    ctx.fillRect(-9.5, 1, 19, 16);
    ctx.fillStyle = '#071a2a';
    ctx.fillRect(-8, 1.8, 16, 6);
    ctx.fillRect(-6, 12.6, 12, 3.8);
    ctx.fillStyle = '#ff543f';
    ctx.fillRect(-6, 1.4, 12, 1.2);
    for (const x of [-9, 7]) {
      ctx.fillRect(x, 11.8, 2, 9.6);
      flare(ctx, x + 1, 18, 5, '#ff3614ad');
    }
    ctx.fillStyle = '#fff0c0';
    ctx.fillRect(-9, 18, 2, 1.4);
    ctx.fillRect(7, 18, 2, 1.4);
    ctx.fillRect(-2, 19, 4, 1.7);
  }

  function top(ctx) {
    ctx.fillStyle = fade(ctx, 0, -11, 0, 11, '#00afce', '#d8eaf3', '#f5ffff', '#aad0de', '#05dfec');
    ctx.fill(roof);
    ctx.fillStyle = fade(ctx, 40, -11, 42, 11, '#215373', '#0c2d4b', '#0d2134');
    ctx.fill(cap);
    ctx.fillStyle = '#00dce7';
    ctx.fillRect(-47, 8.5, 86, 2.5);
    ctx.fillRect(-47, -11, 86, 1.6);
    ctx.fillStyle = '#ccffff';
    ctx.fillRect(-46, 8.7, 83, .7);
    // Unidad de climatización y dos escotillas.
    ctx.fillStyle = '#668ea4';
    ctx.fillRect(-40, -6, 22, 13);
    ctx.fillStyle = '#bad0de';
    ctx.fillRect(-41, -7, 22, 12);
    ctx.fillStyle = '#476479';
    for (let x = -39; x < -21; x += 2) ctx.fillRect(x, -5, 1.15, 8);
    ctx.fillStyle = '#33546e';
    for (const x of [-10, 22]) ctx.fillRect(x, -3.5, 6, 7);
    ctx.fillStyle = '#6598ac';
    for (const x of [-10, 22]) ctx.fillRect(x, -3.5, 6, 2.2);
  }

  window.dibujarBusFlota = function (ctx, rumbo) {
    const c = Math.cos(rumbo), s = Math.sin(rumbo);
    // Cada cara comparte la proyección ortográfica del suelo y la misma escala vertical.
    const k = .62, h = .7846;
    ctx.save();
    ctx.transform(c, k * s, -s, k * c, 0, 0);
    ground(ctx);
    ctx.restore();

    ctx.save();
    ctx.transform(-s, k * c, 0, h, -50 * c, -50 * k * s - 26 * h);
    back(ctx);
    ctx.restore();

    // Chaflán entre panel trasero y costado.
    ctx.save();
    ctx.transform(2 * (c - s), 2 * k * (s + c), 0, h, -50 * c - 9 * s, k * (9 * c - 50 * s) - 26 * h);
    ctx.fillStyle = '#607d9b';
    ctx.fillRect(-.15, -.5, 1.3, 23.5);
    ctx.fillStyle = '#ff453e';
    ctx.fillRect(0, 12, 1, 9);
    ctx.restore();

    ctx.save();
    ctx.transform(c, k * s, 0, h, -11 * s, 11 * k * c - 26 * h);
    side(ctx);
    ctx.restore();

    ctx.save();
    ctx.transform(c, k * s, -s, k * c, 0, -26 * h);
    top(ctx);
    ctx.restore();

    ctx.save();
    flare(ctx, 48 * c - 11 * s, k * (48 * s + 11 * c) - 7 * h, 5, '#d7fbffd9');
    flare(ctx, -49 * c - 10 * s, k * (10 * c - 49 * s) - 9 * h, 5, '#ff391a87');
    ctx.restore();
  };
})();
