// Chajnantor. Los haces de luz son una licencia artística de la escena.
// Los puntos de partida corresponden a los focos elevados de las cuatro antenas.
function createAlma(ctx) {
  const ovni = createOvni(ctx);
  const { sin, cos, PI, min, max } = Math;
  const clamp = x => max(0,min(1,x));
  const smooth = x => x*x*(3-2*x);
  const beams = [
    [980,282,-177,'#70eaff',0],
    [1235,273,-117,'#67ffed',.36],
    [1480,242,-68,'#ffaa51',.68],
    [1658,320,-36,'#95aeff',1.02]
  ];
  const meteors = [
    [.42,1520,36,-318,139], [1.26,1150,92,-192,87],
    [4.16,1730,124,-253,91], [5.65,932,84,209,103],
    [8.12,1495,44,-345,151], [8.55,1280,52,-235,116]
  ];

  // Los destellos se preparan una vez para no crear degradados por estrella.
  function sprite(color) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const pen = c.getContext('2d');
    const g = pen.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'#fff');
    g.addColorStop(.095,color);
    g.addColorStop(.3,color+'70');
    g.addColorStop(1,color+'00');
    pen.fillStyle = g;
    pen.fillRect(0,0,64,64);
    return c;
  }
  const glows = beams.map(b=>sprite(b[3]));
  const stars = ['#e2f7ff','#b5caff','#ffe1c9'].map(sprite);
  const field = Array.from({length:580}, (_,i) => ({
    x: 1817*((.618034*i)%1),
    y: 245*((i*.317837)%1),
    r: 1.3+5.5*((i*.15531)%1)**4,
    rate: 1.1+2.6*((i*.127)%1),
    phase: i*2.69
  }));
  function glow(img,x,y,r,h=r) {
    ctx.drawImage(img,x-r,y-h,r*2,h*2);
  }
  function stroke(x,y,u,v,color,width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(u,v);
    ctx.stroke();
  }
  function starField(t) {
    let i = 0;
    for (const s of field) {
      const pulse = (.5+.5*sin(s.phase+t*s.rate))**4;
      ctx.globalAlpha = .07+.9*pulse;
      const star = stars[i%3];
      glow(star,s.x,s.y,s.r);
      if (i%27===0) {
        glow(star,s.x,s.y,13,1.5);
        glow(star,s.x,s.y,1.4,10);
      }
      i++;
    }
    for (const [start,x,y,dx,dy] of meteors) {
      const u = (t-start)/1.12;
      if (u<=0 || u>=1) continue;
      const hx = x+u*dx, hy = y+u*dy;
      const tx = hx-.54*dx, ty = hy-.54*dy;
      const line = ctx.createLinearGradient(hx,hy,tx,ty);
      line.addColorStop(0,'#ffffff');
      line.addColorStop(.21,'#bfeaffca');
      line.addColorStop(1,'#7a9eff00');
      ctx.globalAlpha = sin(u*PI)**1.3;
      stroke(hx,hy,tx,ty,line,2.1);
      glow(stars[0],hx,hy,11);
      for (let j=1;j<17;j++) {
        const v = j/42;
        glow(stars[1],hx-v*dx,hy-v*dy+sin(j*7.5)*v*11,2.8-j*.12);
      }
    }
  }
  function laser(t,i) {
    const [x,y,lean,color,delay] = beams[i];
    const reach = smooth(clamp((t-delay)/.76));
    if (!reach) return;
    const dx = (lean + 29*sin(t*.64+i*.9))*reach, dy = (-y-28)*reach;
    const power = .78+.16*cos(t*3+i);
    const ray = ctx.createLinearGradient(x,y,x+dx,y+dy);
    ray.addColorStop(0,color);
    ray.addColorStop(.64,color+'cb');
    ray.addColorStop(1,color+'40');
    for (const [width,alpha] of [[19,.055],[8,.18],[2.4,.98]]) {
      ctx.globalAlpha = alpha*power;
      stroke(x,y,x+dx,y+dy,ray,width);
    }
    ctx.globalAlpha = power*reach;
    glow(glows[i],x,y,29);
    glow(glows[i],x,y,43,3.6);
    // Cada pulso alcanza una región distinta del cielo y deja un halo tenue.
    const u = (t*.47+i*.36)%1;
    glow(glows[i],x+dx*u,y+dy*u,6);
    ctx.globalAlpha = power*.45;
    glow(glows[i],x+dx*.66,y+dy*.66,58,25);
    ctx.globalAlpha = power*.5;
    glow(glows[i],x+3,y+53,52,19);
  }

  return function alma(time,frame) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    starField(time);
    for (let i=0; i<beams.length; i++) laser(time,i);
    ctx.restore();

    // Vuelo entre el borde de la barra superior y los receptores de ALMA.
    const travel = smooth(clamp((time-2)/6.6));
    const right = min(1490,frame.right-155);
    const left = min(right-75,max(984,frame.left+106));
    const x = left+(right-left)*(.25+.58*travel);
    const y = min(204,max(159,frame.skyTop+55))+12*sin(time*.93);
    const scale = (frame.small ? 1.26 : 1)*(.92+.15*travel);
    ovni(time,x,y,scale);
  };
}
