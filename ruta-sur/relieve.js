// Maqueta de la Ruta 5 Sur. El terreno se proyecta una sola vez, al entrar en pantalla.
window.dibujarRelieve = function (ctx) {
  let seed = 9527;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const { sin, cos, exp, hypot, max, min, round } = Math;
  function polygon(points, color, edge) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = .65;
      ctx.stroke();
    }
  }
  function glow(x, y, r, color) {
    const g = ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(x-r, y-r, 2*r, 2*r);
  }
  const coast = x => 407 - .53*x + 17*sin(x*.023) + 12*sin(x*.077) + 4*cos(x*.29) + 2*cos(x*.93);
  const ground = x => 516 - x*.594;
  const base = ctx.createLinearGradient(0,0,350,520);
  base.addColorStop(0,'#031726');
  base.addColorStop(.58,'#06435a');
  base.addColorStop(1,'#021929');
  ctx.fillStyle = base;
  ctx.fillRect(0,0,800,548);
  // Batimetría, retícula y destellos sobre el Pacífico.
  for (let i = 0; i < 17; i++) {
    ctx.beginPath();
    for (let x = 0; x <= 800; x += 3) {
      const y = coast(x) - 5 - i * (5 + .94*i);
      ctx.lineTo(x, y + 9*sin(x*.031+i*.64));
    }
    ctx.lineWidth = .8;
    ctx.strokeStyle = i < 2 ? '#66fffc55' : '#5ae3f727';
    ctx.stroke();
  }
  for (let j = -14; j < 30; j++) {
    for (const s of [-1,1]) {
      ctx.beginPath();
      ctx.moveTo(0, j*34);
      ctx.lineTo(800,j*34+s*363);
      ctx.strokeStyle = '#8dd8ff14';
      ctx.stroke();
    }
  }
  for (let i = 0; i < 2200; i++) {
    const x = random()*800, y = random()*450;
    ctx.fillStyle = i % 5 ? '#75d8ef21' : '#b6ffff56';
    ctx.fillRect(x,y,random()*4+.4,.6);
  }
  // Curva costera en capas sobre el mar.
  const shore = [[-10,600]];
  for (let x = -10; x <= 810; x += 2) shore.push([x,coast(x)]);
  shore.push([810,600]);
  ctx.save();
  ctx.shadowColor = '#0afff2';
  ctx.shadowBlur = 16;
  polygon(shore, '#0c3544', '#c2fff9');
  ctx.restore();
  ctx.save();
  ctx.clip();

  // Malla triangular en el plano del mapa. Las cumbres elevan los vértices
  // hacia la cámara, dejando una franja más llana para la carretera y las ciudades.
  const peaks = [
    [258,568,107,76,60], [394,525,124,94,67], [486,437,95,100,70],
    [537,415,78,69,54], [614,414,139,95,68], [657,337,105,71,62],
    [741,300,144,79,64], [793,224,122,90,63], [778,476,103,125,107]
  ];
  function vertex(x,y) {
    const d = y-ground(x);
    let ridge = 0;
    for (const [cx,cy,h,rx,ry] of peaks) {
      ridge = max(ridge, h * (1 - hypot((x-cx)/rx,(y-cy)/ry)));
    }
    const folds = sin(x/12+y/14)*.05 + cos(x/17-y/11)*.075;
    const rock = max(0,min(1,(d-18)/75));
    const height = (ridge*(1+folds*.68) + rock*(25 + folds*95 + random()*9))*.86;
    const z = height + random()*3.2 + 7*(1+sin(x/40+y/17))*min(1,Math.abs(d)/90);
    return {x,y,z,screen:[x, y-z*.7846]};
  }
  function facet(a,b,c) {
    const dx = b.x-a.x, dy = b.y-a.y, dz = b.z-a.z;
    const vx = c.x-a.x, vy = c.y-a.y, vz = c.z-a.z;
    const nx = dy*vz-dz*vy, ny = dz*vx-dx*vz, nz = dx*vy-dy*vx;
    if (ny*.7846 + nz < 0) return;
    const light = max(0, (.58*nz - .77*nx - .28*ny)/hypot(nx,ny,nz));
    const h = (a.z+b.z+c.z)/3;
    const mix = min(1,max(0,(h-39)/43));
    const snow = min(1,max(0,(h-64+random()*9)/18));
    const v = .18 + light*.82;
    const r = round(3 + v*(12 + mix*65 + snow*145));
    const g = round(33 + v*(42 + mix*76 + snow*82));
    const blue = round(43 + v*(44 + mix*134 + snow*48) + mix*24);
    const color = 'rgb(' + [r,g,blue] + ')';
    polygon([a.screen,b.screen,c.screen],color,color);
  }
  let previous;
  for (let y = -70; y < 720; y += 7) {
    const row = [];
    for (let x = -10; x < 823; x += 9) {
      const i = row.length;
      row.push(vertex(x+random()*6,y+random()*4));
      if (!previous || !i) continue;
      facet(previous[i-1],previous[i],row[i-1]);
      facet(row[i-1],previous[i],row[i]);
    }
    previous = row;
  }
  // Lagos y bosques.
  function lake(x,y,w,h) {
    const outline = [];
    for (let a = 0; a < 6.28; a += .12) {
      const r = 1 + .13*sin(a*6) + random()*.16;
      outline.push([x+w*r*cos(a),y+h*sin(a)*r-w*.25*cos(a)]);
    }
    const gradient = ctx.createLinearGradient(x,y-h,x,y+h);
    gradient.addColorStop(0,'#011c33');
    gradient.addColorStop(1,'#0e91a7');
    polygon(outline,gradient,'#78c7da91');
  }
  lake(295,454,40,20);
  lake(365,402,22,10);
  lake(186,498,31,12);
  function tree(x,y,h) {
    ctx.fillStyle = '#01182485';
    ctx.fillRect(x,y-1,h*.63,h*.18);
    polygon([[x-.31*h,y],[x,y-h],[x+.35*h,y]],'#022431');
    polygon([[x-.31*h,y],[x,y-h],[x-.04*h,y-.14*h]],'#18736d');
  }
  for(let i=0;i<1600;i++){
    const x = random()*800, y = random()*550;
    const d = y-ground(x);
    if (d < -39 || (d>26 && d<54)) {
      tree(x,y,3+random()*10);
    }
  }
  ctx.restore();

  // Pequeñas manzanas y edificios, con dos fachadas y una cubierta.
  function building(x,y,w,h,tower) {
    const top = y-h, k = w*.32;
    polygon([[x,y],[x-w,y-k],[x-w,top-k],[x,top]], tower ? '#4a96ae' : '#2e6479');
    polygon([[x,y],[x+w,y-k],[x+w,top-k],[x,top]],'#072333');
    polygon([[x,top],[x-w,top-k],[x,top-2*k],[x+w,top-k]],tower ? '#c7ffff' : '#7696a2');
    for (let i = 2; i < h-1; i += 3) {
      for (let j = 1; j<w; j+=2.4) {
        for (const sign of [-1,1]) {
          ctx.fillStyle = random() < .32 ? '#ffdf9d' : sign === 1 ? '#1d4a60':'#12384b';
          ctx.fillRect(x+j*sign-.4,top+i-j*.32,1.4,1.6);
        }
      }
    }
  }
  function town(x,y,w,h,n,scale) {
    glow(x,y,w*1.3,'#ffa95442');
    const lots = [];
    for (let i=0;i<n;i++) {
      const a=random()*6.28, r=Math.sqrt(random());
      const left = x + cos(a)*r*w;
      const base = y + sin(a)*r*h - .29*(left-x);
      if (base < coast(left)) continue;
      const width = (2 + random()*4)*scale;
      lots.push([left,base,width,width*(.75+random()*2.1)]);
    }
    if (scale>1) lots.push([x-4,y+4,12,82,true],[x-23,y-6,7,43],[x+19,y+9,8,51]);
    lots.sort((a,b)=>a[1]-b[1]);
    for(const lot of lots) building(...lot);
    for (let i=0;i<n*5;i++) {
      const a=random()*6.28, r=random()*1.25;
      const left = x + cos(a)*r*w;
      const base = y + sin(a)*r*h - .29*(left-x);
      if (base<coast(left)) continue;
      const size = random()*1.7;
      ctx.fillStyle = '#ffce7d';
      ctx.fillRect(left,base,size,size*.8);
      if (i%6===0) glow(left,base,6,'#ff994244');
    }
  }
  town(119,425,61,21,103,.85);
  town(324,288,55,20,73,.96);
  town(618,135,87,31,114,1.34);
  const shade = ctx.createLinearGradient(0,0,0,548);
  shade.addColorStop(0,'#02132177');
  shade.addColorStop(.25,'#02132100');
  shade.addColorStop(.83,'#02132100');
  shade.addColorStop(1,'#021321aa');
  ctx.fillStyle = shade;
  ctx.fillRect(0,0,800,548);
};
