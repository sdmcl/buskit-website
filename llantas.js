'use strict'
// Los tres encuadres usan el mismo bus. El centro y los semiejes de la llanta
// se miden en cada foto, por separado del radio exterior del neumático.
window.llantasBus = (() => {
  const eje = (x, y, rx, ry, pendiente, radio) => ({ x, y, rx, ry, pendiente, radio })
  const recta = [
    eje(1361.05, 670.9, 14.53, 28.03, -.05, 44),
    eje(1423.2, 665.39, 12.97, 26.81, -.01, 41),
    eje(1657.36, 645.29, 9.25, 21.91, .05, 35),
    eje(1691.43, 642.8, 9, 21.38, .06, 34)
  ]
  const curva = [
    eje(1170.61, 686.43, 10.72, 21.03, -.18, 33),
    eje(1216.28, 673.4, 9.72, 20.38, -.18, 32),
    eje(1383.79, 623.88, 6.91, 16.84, -.09, 27),
    eje(1409.72, 616.05, 6.66, 16.63, -.1, 26)
  ]
  const lago = [
    eje(1324.07, 639.32, 11.34, 21.59, -.36, 34),
    eje(1371.11, 620.31, 9.78, 20.63, -.3, 33),
    eje(1536.08, 554.51, 6.56, 18.13, -.47, 28),
    eje(1560.3, 543.52, 6.25, 16.06, -.34, 26)
  ]

  // Se preparan una vez en un plano circular. La luz del cielo y del asfalto
  // queda fija sobre el cromo. Solo las ventilaciones y los pernos giran.
  function capa() {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 128
    const g = canvas.getContext('2d')
    g.setTransform(64, 0, 0, 64, 64, 64)
    return g
  }
  function disco(g, r, color, x = 0) {
    g.fillStyle = color
    g.beginPath()
    g.arc(x, 0, r, 0, Math.PI * 2)
    g.fill()
  }
  function metal(g, r, sesgo) {
    const grad = g.createLinearGradient(-sesgo, -r, sesgo, r)
    for (const [pos, color] of [
      [0, '#393846'], [.17, '#9f9ca1'], [.32, '#f4ebe2'], [.39, '#eeeef3'],
      [.46, '#655958'], [.50, '#2c2530'], [.72, '#5c606b'], [.91, '#bfc8d4'], [1, '#393946']
    ]) grad.addColorStop(pos, color)
    return grad
  }
  function preparar(trasera) {
    const aro = capa(), giro = capa(), reflejo = capa()
    disco(aro, .965, '#302c38')
    disco(aro, .927, metal(aro, 1, -.35))
    disco(aro, .87, '#423e45')
    disco(aro, .84, metal(aro, .83, .24))
    disco(aro, .61, metal(aro, -.62, .42))
    disco(aro, .54, '#463e40')
    // El labio de la llanta trasera proyecta una sombra sobre la cara interior.
    const luz = reflejo.createLinearGradient(-.85, -.38, .85, .38)
    const bandas = trasera
      ? [[0, '#272430c9'], [.45, '#271e2273'], [.76, '#ffe9c924'], [.86, '#ffffffb5'], [1, '#e6e4ef63']]
      : [[0, '#ffefd105'], [.42, '#fff0d610'], [.67, '#38281f39'], [.79, '#ffefd75c'], [1, '#12101c91']]
    for (const [pos, color] of bandas) luz.addColorStop(pos, color)
    disco(reflejo, .88, luz)
    // Conservar la maza y el labio originales de cada foto, sin un corte duro.
    const borde = aro.createRadialGradient(0, 0, 0, 0, 0, 1)
    borde.addColorStop(trasera ? .42 : .34, '#0000')
    borde.addColorStop(.65, '#000')
    borde.addColorStop(.88, '#000')
    borde.addColorStop(.97, '#0000')
    aro.globalCompositeOperation = 'destination-in'
    disco(aro, 1, borde)
    for (let i = 0; i < 8; i++) {
      giro.save()
      giro.rotate(i * Math.PI / 4)
      // El borde suave en dirección tangencial evita el parpadeo entre cuadros.
      giro.scale(1, 1.44)
      const hueco = giro.createRadialGradient(.725, 0, .045, .725, 0, .128)
      hueco.addColorStop(0, '#0d0c15f5')
      hueco.addColorStop(.6, '#16131acb')
      hueco.addColorStop(1, '#110f1800')
      disco(giro, .128, hueco, .725)
      giro.restore()
    }
    for (let i = 0; i < 10; i++) {
      giro.rotate(Math.PI / 5)
      disco(giro, .076, '#160f1790', .435)
      disco(giro, .05, '#ebe9e986', .452)
    }
    return [aro.canvas, giro.canvas, reflejo.canvas]
  }

  let capas
  function pintar(ctx, ejes, angulo) {
    if (!capas) capas = [preparar(false), preparar(true)]
    for (const [i, { x, y, rx, ry, pendiente }] of ejes.entries()) {
      const [aro, giro, reflejo] = capas[i < 2 ? 0 : 1]
      ctx.save()
      ctx.imageSmoothingQuality = 'medium'
      ctx.transform(rx, rx * pendiente, 0, ry, x, y)
      ctx.drawImage(aro, -1, -1, 2, 2)
      const giroActual = angulo + i * .29
      ctx.rotate(giroActual)
      ctx.drawImage(giro, -1, -1, 2, 2)
      ctx.rotate(-giroActual)
      ctx.drawImage(reflejo, -1, -1, 2, 2)
      ctx.restore()
    }
  }
  return { recta, curva, lago, pintar }
})()
