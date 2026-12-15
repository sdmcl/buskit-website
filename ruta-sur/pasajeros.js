// Recorrido de ejemplo a escala. Ningún dato del pasajero sale de la maqueta.
function montarParadero(figure, recorrido = false) {
  const get = selector => figure.querySelector(selector);
  const canvas = get('.boarding-road');
  const ctx = canvas.getContext('2d');
  if (!ctx || !window.dibujarBusFlota) return;
  const hud = get('.boarding-hud');
  const timeLabel = get('.eta-time');
  const distance = get('.eta-distance');
  const caption = get('.eta-label');
  const stop = get('.boarding-stop');
  const pause = get('.boarding-motion');
  const tour = document.querySelector('.tour');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const { sin, cos, PI } = Math;
  const clamp = x => Math.min(1, Math.max(0, x));
  const ease = t => .5 - .5 * cos(PI * clamp(t));
  const duration = 17;
  let time = reduced.matches ? 7 : 0;
  let paused = reduced.matches;
  let visible = false;
  let frame, last, rendered;

  // El eje une la entrada a la pantalla del teléfono y el refugio iluminado.
  // La altura de las caras del vehículo se proyecta en dibujarBusFlota.
  const road = u => [452 + 525 * u, 1028 - 630 * u];
  const heading = Math.atan2(-630 / .62, 525);
  function glow(color) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 48;
    const c = tile.getContext('2d');
    const g = c.createRadialGradient(24,24,0,24,24,24);
    g.addColorStop(0,'#fff');
    g.addColorStop(.18,color);
    g.addColorStop(.45,color + '58');
    g.addColorStop(1,color + '00');
    c.fillStyle = g;
    c.fillRect(0,0,48,48);
    return tile;
  }
  const ice = glow('#4cffee');
  const gold = glow('#ffbd59');
  const red = glow('#ff4937');
  function shine(tile, x, y, w, h, alpha) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(tile,x-w,y-h,w*2,h*2);
  }

  const lamps = [[462,567],[684,419],[806,340],[1009,215],[1060,192],[1001,477],[885,646],[1158,268]];
  function city(t) {
    for (const [x,y] of lamps) {
      shine(gold,x,y,23,22,.47+.23*sin(x+t*2));
    }
    // Reflejos del agua en la bahía.
    for (let i=0; i<62; i++) {
      const v = (i*.618)%1;
      const x = 159+(i*89)%216;
      const y = 388+v*110;
      const value = (.5+.5*sin(i*3+t*2.6))**3;
      shine(i%3 ? gold : ice,x+3*sin(i+t),y,10,2.4,value*.82);
    }
    ctx.globalAlpha = 1;
  }

  function location(t, arrived) {
    const color = arrived ? '#ffcb70' : '#57fff0';
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.4;
    for (let i=0; i<3; i++) {
      const u = (t*.52+i/3)%1;
      ctx.beginPath();
      ctx.ellipse(1071,309,11+66*u,4+21*u,-.22,0,2*PI);
      ctx.globalAlpha = (1-u)**1.4;
      ctx.stroke();
    }
    shine(arrived ? gold : ice,1070,309,69,22,.92);
    ctx.globalAlpha = 1;
  }

  function signal(t, progress) {
    const u = .225+.65*progress;
    const [x,y] = road(u);
    const k = 4.28-1.48*progress;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(...road(.014));
    ctx.lineTo(...road(1));
    ctx.strokeStyle = '#16fff325';
    ctx.lineWidth = 17;
    ctx.stroke();
    ctx.strokeStyle = '#93fffad6';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([10,14]);
    ctx.lineDashOffset = -t*45;
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i=0; i<210; i++) {
      const a = (i*.618+t*(.083+.008*(i%9)))%1;
      const [px,py] = road(a);
      const width = (1-.45*a)*(8+18*sin(11*a-2*t)**2);
      const offset = sin(i*51+t*1.1)*width;
      const amplitude = (.55+.45*cos(i*7+t*3))*Math.min(1,a*13,(1-a)*16);
      const size = 3+(i%6);
      shine(ice,px+offset,py+.8*offset,size,size,amplitude*.9);
    }
    // Luces proyectadas sobre la calzada, delante y detrás del bus.
    ctx.translate(x,y);
    ctx.rotate(Math.atan2(-630,525));
    for (const side of [-1,1]) {
      shine(red,-40*k,side*7*k,16*k,4*k,.65);
      shine(gold,47*k,side*7*k,26*k,7*k,.58);
    }
    ctx.restore();

    ctx.save();
    ctx.translate(x,y);
    ctx.scale(k,k);
    window.dibujarBusFlota(ctx, heading);
    ctx.restore();
  }

  function show(node, value) {
    if (node.textContent !== value) node.textContent = value;
  }
  function draw() {
    const t = time;
    const progress = ease((t-2.5)/11.5);
    const here = progress >= 1;
    const meters = 3200 * (1-progress);
    const km = (meters/1000).toFixed(1).replace('.',',');
    show(caption, here ? 'En tu paradero' : 'Llegada estimada');
    show(timeLabel, here ? 'Ya llegó' : meters < 340 ? 'Llegando' : Math.ceil(meters/540)+' min');
    show(distance, here ? '' : meters >= 1000 ? km+' km' : Math.max(10,Math.round(meters/10)*10)+' m');
    hud.style.setProperty('--progress', .04+.96*progress);
    hud.style.setProperty('--flip', (180*(1-ease((t-1.85)/.82)+ease((t-15.8)/.86)))+'deg');
    hud.style.setProperty('--scan', (50-46*cos(t*3.8))+'%');
    stop.style.setProperty('--hover', (-.72+.68*sin(t*2.8))+'cqw');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    city(t);
    location(t,here);
    // El boleto gira mientras la siguiente demostración vuelve a empezar.
    ctx.save();
    ctx.globalAlpha = ease(t/.58)*ease((duration-t)/.66);
    signal(t,progress);
    ctx.restore();
  }

  if (recorrido) {
    return fraction => {
      time = .65 + 14.85 * fraction;
      draw();
    };
  }

  function tick(now) {
    time = (time + Math.min(.08, (now-last)/1000))%duration;
    last = now;
    if (now-rendered >= 1000/45) {
      draw();
      rendered = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    pause.setAttribute('aria-label', paused ? 'Reanudar seguimiento de ejemplo' : 'Pausar seguimiento de ejemplo');
    get('.boarding-motion use').setAttribute('href', paused ? '#i-play' : '#i-pause');
    if (!visible || document.hidden || tour.open || paused) return;
    last = rendered = performance.now();
    frame = requestAnimationFrame(tick);
  }
  pause.hidden = false;
  pause.addEventListener('click', () => { paused = !paused; sync(); });
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    if (paused) time = 7;
    draw();
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(sync).observe(tour, { attributes: true, attributeFilter: ['open'] });
  new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting;
    sync();
  }).observe(figure);
  draw();
  sync();
}

window.crearParaderoRecorrido = figure => montarParadero(figure, true);
montarParadero(document.querySelector('.passenger .boarding'));
