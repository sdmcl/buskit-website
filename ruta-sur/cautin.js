// El automotor y su imagen en el agua comparten la pendiente del puente del Cautín.
function createTrenCautin(ctx) {
  const { sin, cos, PI } = Math;
  const track = new Path2D('M876 338H1121V355L1117 361 1114 365 1112 362 1108 366 1104 374 1103 380 1096 382 1092 399H892L893 380 888 372 888 362 883 364 882 355 876 352Z');
  // Ventanas del río entre estribos, pilares y copas de los árboles cercanos.
  const river = new Path2D(
    'M925 393L959 386V412L949 411 939 405 929 407 925 406Z' +
    'M970 386L1011 387V415L1000 414 992 419 979 418 970 414Z' +
    'M1022 389L1062 390V425L1048 421 1036 423 1022 418Z' +
    'M1071 413L1112 420V432L1071 426Z'
  );
  const car = document.createElement('canvas');
  car.width = 720;
  car.height = 136;
  const pen = car.getContext('2d');
  pen.scale(4,4);
  pen.translate(90,28);

  function halo(x,y,r,color) {
    const glow = pen.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,color);
    glow.addColorStop(1,'transparent');
    pen.fillStyle = glow;
    pen.fillRect(x-r,y-r,2*r,2*r);
  }
  // Dos coches articulados dibujados una vez a cuatro veces su tamaño.
  function coach(front) {
    pen.fillStyle = '#28232a';
    pen.fillRect(1,-5,68,4);
    for (const x of [6,11,59,64]) {
      pen.beginPath();
      pen.arc(x,-2.1,2,0,PI*2);
      pen.fill();
    }
    pen.fillStyle = '#475062';
    pen.fillRect(12,-18.4,25,2.5);
    pen.fillRect(49,-18,9,2);
    const body = new Path2D('M1 -3V-16Q1 -17 4 -17H62C69 -17 71 -12 75 -9Q78 -7 76 -4L74 -3Z');
    const silver = pen.createLinearGradient(0,-17,0,-3);
    silver.addColorStop(0,'#fff9d4');
    silver.addColorStop(.18,'#c1c9cc');
    silver.addColorStop(.75,'#fff1d9');
    silver.addColorStop(1,'#627795');
    pen.fillStyle = silver;
    pen.fill(body);
    pen.fillStyle = '#224e76';
    pen.fill(new Path2D('M1 -4V-7H57Q62 -7 66 -10L70 -13L76 -7L74 -4Z'));
    pen.fillStyle = '#102d4a';
    pen.fillRect(1,-14.3,60,6.4);
    pen.fill(new Path2D('M63 -15.8L68 -15L74 -9L68 -9Q65 -10 63 -15.8'));
    pen.fillStyle = '#65b1c9';
    pen.fillRect(1,-7.9,58,1);
    for (let i=0;i<9;i++) {
      const x = 3 + i*6.4;
      if (i===1 || i===7) {
        pen.fillStyle = '#386789';
        pen.fillRect(x,-14.8,5.5,11.6);
        pen.fillStyle = '#ffe6ae';
        pen.fillRect(x+.7,-12.9,1.7,4.8);
        pen.fillRect(x+3.2,-12.9,1.7,4.8);
      } else {
        pen.fillStyle = i%3===0 ? '#ffc16f' : '#ffdfa1';
        pen.fillRect(x,-13,4.9,3.7);
        pen.fillStyle = '#aa6447';
        pen.fillRect(x+.6,-10.7,1.4,1.6);
      }
    }
    const light = front ? '#fff5d0' : '#ff4728';
    const gleam = pen.createLinearGradient(0,0,75,0);
    gleam.addColorStop(0,'#ffd9b000');
    gleam.addColorStop(front ? .78 : .25,'#ffd9b033');
    gleam.addColorStop(1,'#ffd9b000');
    pen.fillStyle = gleam;
    pen.fill(body);
    halo(75,-6,front ? 11 : 6,front ? '#ffb44ec2' : '#ff391398');
    pen.fillStyle = light;
    pen.fillRect(72.8,-7,3.7,2.1);
  }
  pen.fillStyle = '#2a2c37';
  pen.fillRect(-2,-15,4,12);
  coach(true);
  pen.scale(-1,1);
  coach(false);

  return function trenCautin(time, framing) {
    const scale = framing.small ? 1.18 : 1;
    const x = 1000 + (time - 5.1)*46;
    const y = 379.5 + (x - 1000)*.034;
    ctx.save();
    ctx.clip(river);
    // Reflejos rotos por pequeñas ondas, con un retardo de fase entre franjas.
    ctx.translate(x,y+27);
    ctx.transform(1,.071,0,1,0,0);
    for (let i=0;i<15;i++) {
      const drift = 3*sin(i*2.3+time*3.4) + 1.6*cos(i*1.9-time*4);
      ctx.globalAlpha = (.31+.13*sin(i*2.1+time*3))*(1-i/18);
      ctx.drawImage(car,0,106-i*6,720,6,drift-90*scale,i*1.14,180*scale,1.3);
      ctx.fillStyle = '#ffefad';
      ctx.fillRect(drift + 75*scale - 5,i*1.14,10,1);
    }
    ctx.restore();
    ctx.save();
    ctx.clip(river);
    ctx.fillStyle = '#fff7cc';
    for (let i=0;i<80;i++) {
      const u = 925 + (i*73.23)%154;
      const v = 390 + (i*37.7)%23 + (u-1000)*.055;
      const shimmer = sin(i*2.7 + time*(2+i%5));
      if (shimmer < .5) continue;
      ctx.globalAlpha = .74*(shimmer-.5);
      ctx.fillRect(u+2*shimmer,v,5*shimmer,1);
    }
    ctx.restore();

    ctx.save();
    ctx.clip(track);
    ctx.translate(x,y);
    ctx.transform(scale,.034*scale,0,scale,0,0);
    ctx.fillStyle = '#251c2bc9';
    ctx.fillRect(-74,-1.4,148,2.5);
    ctx.globalAlpha = .94;
    ctx.drawImage(car,-90,-28,180,34);
    ctx.restore();
  };
}
