// Recorrido de ejemplo. Los datos se mantienen dentro de la ilustración.
(() => {
  const stage = document.querySelector('.agreements-show');
  if (!stage) return;

  const keyboard = [
    ['esc', '☀', '☼', '▥', '⌕', '◉', '☾', '◀', 'Ⅱ', '▶', '◁', '◀', '◀', '⏻'],
    ['º', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '’', '¡', '⌫'],
    ['⇥', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'ˊ', '+', '↵'],
    ['⇪', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ', '´', 'Ç'],
    ['⇧', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '-', '⇧'],
    ['fn', 'ctrl', 'alt', '⌘', '', '⌘', 'alt', '◀', '▲', '▶']
  ].map(row => '<div>' + row.map(key => '<span>' + key + '</span>').join('') + '</div>').join('');

  const icon = name => `<svg class="icon"><use href="#i-${name}"/></svg>`;
  stage.innerHTML = `
    <div class="cv-scene" aria-hidden="true">
      <div class="cv-book">
        <div class="cv-base">
          <div class="cv-keys">${keyboard}</div>
          <div class="cv-pad"></div>
          <div class="cv-bevel"></div>
        </div>
        <div class="cv-lid">
          <div class="cv-screen">
            <div class="cv-head">
              <img src="assets/marca.svg" alt="">
              <span>${icon('company')}Empresa de ejemplo</span>
            </div>
            <div class="cv-trip">
              <b>Viajes del equipo</b>
              <div class="cv-route">
                <span>Puerto Montt</span><span>Temuco</span><span>Santiago</span>
              </div>
              <div class="cv-person">
                <span>Pasajera<strong>Paula Silva</strong></span>
                <span>Centro de costo<strong>Operaciones ${icon('check')}</strong></span>
              </div>
            </div>
            <div class="cv-ledger">
              <b>Cartola del convenio</b>
              <div><span>${icon('check')}Pasaje emitido</span><strong>$32.000</strong></div>
              <span>Paula Silva · Operaciones</span>
            </div>
          </div>
        </div>
      </div>
      <div class="cv-pass">
        <div class="cv-printed">
          <img src="assets/grabado-sur.svg" alt="">
          <img src="../assets/buskit-logo.svg" alt="">
          <strong>Puerto Montt ${icon('next')} Santiago</strong>
          <span>Paula Silva · 08:30</span>
        </div>
        <div class="cv-number">Asiento<b>09</b><img src="../assets/folio-09.svg" alt=""></div>
      </div>
    </div>`;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  function sync() {
    stage.classList.toggle('cv-playing', visible && !reduced.matches && !document.hidden);
  }
  new IntersectionObserver(entries => {
    visible = entries.at(-1).intersectionRatio >= .2;
    sync();
  }, { threshold: .2 }).observe(stage);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();
