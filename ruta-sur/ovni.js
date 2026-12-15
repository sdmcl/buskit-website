// El mismo reloj de la ruta gobierna el vuelo y cada partícula de la nave.
function createOvni(ctx) {
  const { sin, cos, PI, sqrt } = Math;
  const clamp = x => Math.min(1, Math.max(0, x));
  const smooth = t => t * t * (3 - 2 * t);
  const surface = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 416;
    canvas.height = 168;
    const c = canvas.getContext('2d');
    c.setTransform(2, 0, 0, 2, 208, 84);
    return c;
  };
  const hull = surface();
  const ship = surface();
  function paint(gradient, colors) {
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  }
  function oval(c, x, y, rx, ry, fill) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, PI * 2);
    c.fillStyle = fill;
    c.fill();
  }
  const metal = paint(hull.createLinearGradient(-87, 0, 87, 0),
    ['#b994fc','#28295b','#386686','#d7ffff','#5986a1','#151932','#11142b','#60588d','#bff8ff']);
  const glass = paint(hull.createRadialGradient(-10,-31,1,-6,-27,28),
    ['#edffff','#76ecff','#18496b','#07172e','#6553a6']);
  const shell = paint(hull.createLinearGradient(-86,-6,86,-6),
    ['#8677bf','#172d52','#4285a2','#e0fbff','#a2ccdf','#83a8c1','#304d73','#15183d','#b4d3fe']);
  // Cúpula de cristal, corona, fuselaje y anillos concéntricos vistos desde abajo.
  hull.fillStyle = glass;
  hull.fill(new Path2D('M-30 -12 Q-22 -28 0 -28 Q22 -28 30 -12 Z'));
  hull.fillStyle = '#ceffff';
  hull.fill(new Path2D('M-25 -18 Q-15 -29 2 -27 Q-12 -26 -19 -18 Z'));
  oval(hull, 0,-13,37,5,metal);
  const crown = new Path2D('M-87 6 Q-86 -2 -63 -8 L-36 -15 Q0 -23 36 -15 L63 -8 Q86 -2 87 6 Z');
  hull.fillStyle = shell;
  hull.fill(crown);
  hull.save();
  hull.translate(0,5);
  oval(hull, 0,1,87,12,metal);
  oval(hull, 0,2,85,11,'#adfffe');
  oval(hull, 0,4,84,12,'#031529');
  oval(hull, 0,7,74,12,metal);
  oval(hull, 0,8,73,11,'#18183b');
  oval(hull, 0,10,64,11,'#849ed4');
  oval(hull, 0,11,63,11,'#030f21');
  oval(hull, 0,14,45,9,metal);
  oval(hull, 0,15,43,8,'#062d40');
  oval(hull, 0,17,35,6,'#3bfaff');
  oval(hull, 0,18,31,6,'#103458');
  oval(hull, 0,19,26,6,'#06182c');
  oval(hull, 0,21,19,4,'#6af7ff');
  oval(hull, 0,21,13,3,'#f6ffff');
  hull.restore();

  // Grabado sobre la chapa. La marca sigue el arco de la corona y el brillo
  // se mueve sobre ambos antes de aplicar la máscara de partículas.
  const logo = document.querySelector('.brand img');
  function engrave() {
    if (!logo.naturalWidth) return;
    const stamp = document.createElement('canvas');
    stamp.width = 152;
    stamp.height = 36;
    const ink = stamp.getContext('2d');
    ink.drawImage(logo, 0, 0, 152, 36);
    ink.globalCompositeOperation = 'source-in';
    for (const [color, relief] of [['#d9fcff', .48], ['#0d3850', 0]]) {
      ink.fillStyle = color;
      ink.fillRect(0, 0, 152, 36);
      for (let x = -19; x < 19; x++) {
        const arc = .0023 * (x + .5) ** 2;
        hull.drawImage(stamp, (x+19)*4, 0, 4, 36, x, -17 + arc + relief, 1, 9);
      }
    }
  }
  if (logo.complete) engrave();
  else logo.addEventListener('load', engrave, { once: true });
  const glint = paint(ship.createLinearGradient(-18,0,18,0),
    ['#c7fbff00','#dbfdff14','#e1faff48','#a7efff0d','#e7fcff00']);

  // Texturas pequeñas reutilizadas en las luces de posición y los fragmentos.
  const sprites = ['#35fff2', '#ac89ff', '#71cdff'].map(color => {
    const s = document.createElement('canvas');
    s.width = s.height = 32;
    const c = s.getContext('2d');
    c.fillStyle = paint(c.createRadialGradient(16,16,0,16,16,16),
      ['#ffffff',color,color+'56',color+'19',color+'00']);
    c.fillRect(0,0,32,32);
    return s;
  });
  function light(c, index, x, y, w, h) {
    c.drawImage(sprites[index], x - w, y - h, w * 2, h * 2);
  }
  function saucer(time, edge, arriving) {
    ship.clearRect(-104,-42,208,84);
    ship.drawImage(hull.canvas,-104,-42,208,84);
    ship.save();
    ship.clip(crown);
    ship.translate(57*sin(time*1.32),-10);
    ship.rotate(.34);
    ship.fillStyle = glint;
    ship.fillRect(-18,-30,36,60);
    ship.restore();
    ship.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 22; i++) {
      const a = time * .93 + i * PI / 11;
      const x = cos(a) * 79;
      const y = 9 + sin(a) * 10;
      const r = 2.2 + 1.3 * Math.abs(sin(a));
      light(ship, i % 4 ? 0 : 1, x, y, 2.9*r, 2*r);
      oval(ship, x, y, r * .8, 1.35, i % 4 ? '#96fffa' : '#ddb6ff');
    }
    for (let i = 0; i < 14; i++) {
      const a = -time * 1.4 + i * PI / 7;
      const pulse = .6 + .4 * cos(4*a+time);
      light(ship, 1, 54*cos(a), 16+9*sin(a), 7*pulse, 4);
    }
    light(ship, 0, 0, 27, 44+6*cos(time*4), 15);
    light(ship, 2, -16, -24, 16, 6);
    light(ship, 1, 75, 3, 16, 8);
    if (edge < 104 && edge > -104) {
      const dir = arriving ? 1 : -1;
      ship.globalCompositeOperation = 'destination-in';
      ship.fillStyle = paint(ship.createLinearGradient(edge-16*dir,0,edge+16*dir,0),
        ['#fff','#fff0']);
      ship.fillRect(-104,-42,208,84);
    }
    ship.globalCompositeOperation = 'source-over';
    ctx.drawImage(ship.canvas,-104,-42,208,84);
  }

  // La semilla fija evita que la nube cambie al pausar, redimensionar o repetir.
  let seed = 7369;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const particles = Array.from({length: 560}, (_, i) => {
    const u = random()*2 - 1;
    const height = sqrt(1-u*u) * (Math.abs(u) < .3 ? 25 : 17);
    return {
      x: 86*u, y: 2 + height*(random()*2-1),
      phase: random()*PI*2, distance: 58 + 156*random(),
      start: clamp(.5+.43*u+.14*(random()-.5)),
      radius: 1.5 + 4*random()**2, color: i%5 < 3 ? 0 : i%2 + 1
    };
  });

  return function ovni(time, x, y, scale = 1) {
    if (time <= 1.4 || time >= 9.4) return;
    const arriving = time < 5;
    const age = arriving ? time - 1.4 : 9.4 - time;
    const travel = arriving ? 1.35 : 1.75;
    const sweep = (age-travel)/.95;
    const edge = (arriving ? 1 : -1) * (sweep-.5) * 208;
    const opacity = ctx.globalAlpha;
    ctx.save();
    ctx.translate(x, y + 3*scale*sin(time*1.75));
    ctx.scale(scale,scale);
    ctx.rotate(-.07 + .066*sin(time*1.57));
    if (sweep > 0) saucer(time,edge,arriving);
    if (sweep < 1) {
      ctx.globalCompositeOperation = 'lighter';
      for (const p of particles) {
        const progress = (age-.95*(arriving ? p.start : 1-p.start))/travel;
        if (progress <= 0 || progress >= 1) continue;
        const scatter = (1-progress)**2;
        const radius = scatter*p.distance;
        const angle = p.phase + scatter*(arriving ? 1.45 : -1.1);
        const px = p.x + cos(angle)*radius;
        const py = p.y + sin(angle)*radius*.63;
        const fade = smooth(clamp(progress*4))*smooth(clamp((1-progress)*5));
        ctx.globalAlpha = opacity * fade * (.7+.3*sin(8*time+p.phase));
        light(ctx,p.color,px,py,p.radius,p.radius);
      }
    }
    ctx.restore();
  };
}
