// Una máscara conserva el perfil de las Torres y otra limita el reflejo al agua.
function createAurora(ctx) {
  const { sin, cos, min, max, PI } = Math;
  const sky = new Path2D('M0 0H1817V200L1770 208 1718 224 1660 230 1620 239 1574 228 1535 231 1477 238 1420 257 1385 244 1359 246 1341 212 1324 163 1306 152 1288 169 1272 217 1245 158 1222 121 1195 114 1179 131 1156 175 1137 211 1112 174 1086 157 1069 185 1052 166 1026 190 995 245 962 254 925 237 881 251 833 242 775 272 688 251 610 247 540 268 486 244 416 250 331 208 263 238 205 246 145 196 0 158Z');
  const water = new Path2D('M361 332L680 329L1177 338L1410 340L1270 352L500 360L549 372L487 390L360 389Z');
  const twilight = ctx.createLinearGradient(0,0,0,620);
  twilight.addColorStop(0,'#030c26ef');
  twilight.addColorStop(.42,'#10183692');
  twilight.addColorStop(.65,'#14254956');
  twilight.addColorStop(1,'#0c16323d');
  const stars = Array.from({length:490},(_,i)=>[1817*(i*.618034%1),312*(i*.42439%1),.55+1.8*(i*.179%1)**5]);

  // Tiras verticales con distintas alturas para el borde ondulante y sus pliegues.
  const curtain = document.createElement('canvas');
  curtain.width = 1100;
  curtain.height = 280;
  const g = curtain.getContext('2d');
  const colors = ['#76ff8b','#3cffba','#4debff'];
  const strips = colors.map(color=>{
    const strip = document.createElement('canvas');
    strip.width = 5;
    strip.height = 170;
    const pen = strip.getContext('2d');
    const light = pen.createLinearGradient(0,0,0,170);
    light.addColorStop(0,'#8341b000');
    light.addColorStop(.28,'#ba65fc55');
    light.addColorStop(.53,color+'70');
    light.addColorStop(.82,color+'ae');
    light.addColorStop(.87,color+'fe');
    light.addColorStop(.89,color+'cc');
    light.addColorStop(1,color+'00');
    pen.fillStyle = light;
    pen.fillRect(0,0,5,170);
    return strip;
  });
  function ribbon(t,layer) {
    for (let i=0;i<1100;i++) {
      const x = i+21*t+120*layer;
      const a = x*.013+1.46*sin(x*.011+t*.51);
      const fold = sin(x*.025+t*.53) + .45*cos(x*.057+t*.73);
      const y = 166 + 39*cos(a) + 32*sin(x*.006+t*.77) + 10*fold - layer*59;
      const height = 164+48*sin(x*.024+.3*t)+18*fold+7*cos(x*.36);
      const pulse = .68+.17*cos(x*.37+t)+.08*sin(i*1.31)+.12*cos(x*.053-t);
      g.globalAlpha = (.74-.38*layer)*pulse;
      const k = 1+Math.round(.96*cos(x*.007));
      g.drawImage(strips[k],i,y-.87*height,1.4,height);
    }
  }
  return function aurora(t) {
    const progress = min(1,max(0,(t-1.45)/5.25));
    const night = (.5-.5*cos(PI*progress))*min(1,(10.8-t)/1.1);
    if (night<=0) return;
    g.clearRect(0,0,1100,280);
    g.globalCompositeOperation = 'lighter';
    ribbon(t,0);
    ribbon(t,1);
    ctx.save();
    ctx.globalAlpha = night;
    ctx.fillStyle = twilight;
    ctx.fillRect(0,0,1817,866);
    ctx.save();
    ctx.clip(sky);
    ctx.fillStyle = '#061c35';
    ctx.globalAlpha = .62*night;
    ctx.fillRect(0,0,1817,330);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#cbe4ff';
    for (let i=0;i<stars.length;i++) {
      const [x,y,r] = stars[i];
      ctx.globalAlpha = night*(.47+.39*sin(i*.73+t*1.8));
      ctx.fillRect(x,y,r,r);
    }
    ctx.globalAlpha = night;
    ctx.save();
    ctx.transform(1,0,-.28,1,49,0);
    ctx.drawImage(curtain,-76,0,1969,305);
    ctx.restore();
    ctx.restore();
    ctx.clip(water);
    ctx.globalCompositeOperation = 'lighter';
    for (let i=0;i<35;i++) {
      ctx.globalAlpha = night*(.18+.08*cos(i*3.17+t*1.21));
      ctx.drawImage(curtain,0,224-i*6,1100,6,8*sin(i+t*2)-10,326+2*i,1837,2);
    }
    ctx.restore();
  };
}
