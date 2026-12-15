// Cuatro módulos alimentan un núcleo común. Cada regla se convierte en una vista.
(() => {
  const stage = document.querySelector('.bespoke-stage');
  if (!stage) return;

  const icon = name => `<svg class="icon"><use href="#i-${name}"/></svg>`;
  const modules = ['ticket', 'company', 'box', 'camera'].map(name =>
    `<div class="bm-module bm-${name}">${icon(name)}</div>`
  ).join('');
  const paths = ['M215 62H288Q301 62 313 74L378 139Q389 150 410 150H490',
                 'M127 292H269Q280 292 292 280L365 207Q377 195 396 195H490'];
  const circuit = paths.map((path, index) => `
    <g transform="translate(0 ${index ? -14 : 14})"><path d="${path}"/></g>
    <path d="${path}" />
    <path class="bm-signal" pathLength="100" d="${path}" style="animation-delay:-${index}.3s"/>
  `).join('');
  const sparks = Array.from({ length: 22 }, (_, i) =>
    `<i style="left:${6 + i * 4.2}%;animation-delay:-${(i * .67).toFixed(2)}s"></i>`
  ).join('');
  const sales = [['Santiago', '630.000', 100], ['Temuco', '450.000', 71.43], ['Puerto Montt', '324.000', 51.43]]
    .map(([city, total, amount]) => `
      <div><span>${city}</span><i style="width:${amount}%"></i><strong>$${total}</strong></div>`
    ).join('');

  stage.innerHTML = `
    <div class="bm-scene" aria-hidden="true">
      <div class="bm-board">
        <svg viewBox="0 0 1000 350" preserveAspectRatio="none">
          <g id="bm-traces">${circuit}</g>
          <use href="#bm-traces" transform="translate(1000 0) scale(-1 1)"/>
        </svg>
        ${modules}
        <div class="bm-chip"><img src="assets/marca.svg" alt=""></div>
      </div>
      <div class="bm-projector">${sparks}</div>
      <div class="bm-display">
        <div class="bm-glass">
          <div class="bm-report">
            <b>Ventas por agencia</b>
            ${sales}
          </div>
          <div class="bm-reception">
            <b>Recepción de encomiendas</b>
            <div><img src="assets/encomiendas-buskit.webp" loading="lazy" alt="">
              <div><strong>Envío 024</strong><span>${icon('check')} Foto registrada</span>
                <span>${icon('check')} Orden actualizada</span></div>
            </div>
          </div>
          <div class="bm-code">
            <span>alCerrarCaja(() =&gt; {<br>&nbsp; ventas.agruparPor(<em>'agencia'</em>)<br>&nbsp; informe.generar()<br>})</span>
            <span>alRecibirBulto(() =&gt; {<br>&nbsp; orden.adjuntar(<em>foto</em>)<br>&nbsp; orden.actualizar()<br>})</span>
          </div>
        </div>
      </div>
    </div>`;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  function sync() {
    stage.classList.toggle('bm-playing', visible && !reduced.matches && !document.hidden);
  }
  new IntersectionObserver(entries => {
    visible = entries.at(-1).intersectionRatio >= .15;
    sync();
  }, { threshold: .15 }).observe(stage);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();
