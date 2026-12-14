// Maqueta local N96. No inicia ventas ni solicita acceso al terminal.
(() => {
  const stage = document.querySelector('.klap-show');
  if (!stage) return;
  const logo = `
    <svg viewBox="0 0 104 46" aria-hidden="true">
      <path fill="var(--k, #00bd95)" d="M2 4Q2 0 6 0T10 4V19L19 11Q24 8 26 13Q27 16 24 18L17 24L25 31Q28 36 24 38Q21 40 18 37L10 29V35Q10 39 6 39T2 35Z"/>
      <path fill="currentColor" d="M30 4Q30 0 34 0T38 4V35Q38 39 34 39T30 35Z"/>
      <path fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"
        d="M65 25a10 10 0 1 0 0 .1M65 15v20M80 24a10 10 0 1 1 0 .1M80 15v27"/>
    </svg>`;

  // El papel sigue un arco. Cada banda muestra la parte correspondiente del mismo boleto.
  const roll = Array.from({ length: 10 }, (_, i) => {
    const angle = i * .09;
    const y = -100 * Math.sin(angle);
    const z = 100 * (Math.cos(angle) - 1);
    return `<span style="transform: translate3d(0,${y}em,${z}em) rotateX(${angle + .045}rad); --feed: ${(9 - i) * -9}em"></span>`;
  }).join('');

  // La ilustración reutiliza el diseño y las ondas del celular, sin controles activos.
  const seats = Array.from({ length: 12 }, (_, i) => {
    const occupied = [5, 6, 7, 8, 11].includes(i + 1);
    return `<span class="n96-place${occupied ? ' n96-taken' : ''}">${String(i + 1).padStart(2, '0')}</span>`;
  }).join('');
  stage.innerHTML = `
    <svg class="n96-wave" viewBox="0 0 800 600" aria-hidden="true" fill="none">
      <g stroke="#188b90" stroke-dasharray=".1 6" stroke-linecap="round" stroke-width="1.5">
        <use href="#wave-set" transform="rotate(-20 375 300)" opacity=".28"/>
        <use href="#wave-set" transform="rotate(-10 375 300)" opacity=".55"/>
        <use href="#wave-set" opacity=".86"/>
        <use href="#wave-set" transform="rotate(10 375 300)" opacity=".65"/>
        <use href="#wave-set" transform="rotate(20 375 300)" opacity=".45"/>
        <use href="#wave-set" transform="rotate(30 375 300)" opacity=".3"/>
        <use href="#wave-set" transform="rotate(40 375 300)" opacity=".2"/>
      </g>
      <use href="#mobile-wave" stroke="#00847c" stroke-width="3" stroke-linecap="round"/>
    </svg>
    <div class="n96" aria-hidden="true">
      <div class="n96-top">
        <svg viewBox="0 0 60 40">
          <g fill="none" stroke="white" stroke-width="2.4" stroke-linecap="round">
            <path d="M18 20q3 4 0 8m6-12q6 8 0 16m6-20q9 12 0 24m6-28q12 16 0 32"/>
          </g>
        </svg>
      </div>
      <div class="n96-side">
        <svg viewBox="0 0 74 226">
          <defs>
            <linearGradient id="n96-edge" x2="1" y2=".2">
              <stop stop-color="#a6b0b7"/><stop offset=".18" stop-color="#f9fcfd"/>
              <stop offset=".25" stop-color="#c6d2d6"/><stop offset=".6" stop-color="#9aaab1"/>
            </linearGradient>
            <linearGradient id="n96-plastic" x1="0" y1="0" x2=".42" y2=".8">
              <stop stop-color="#8affde"/><stop offset=".14" stop-color="#2edcba"/>
              <stop offset=".3" stop-color="#00b394"/><stop offset=".45" stop-color="#00826e"/>
              <stop offset=".57" stop-color="#12c69d"/><stop offset="1" stop-color="#007c74"/>
            </linearGradient>
          </defs>
          <path fill="url(#n96-plastic)" d="M5 0H46Q70 0 70 27T52 62Q28 67 28 94V214Q28 222 13 222H6Z"/>
          <path fill="none" stroke="#026456" stroke-width=".45" d="M48 2Q68 2 68 27T50 59"/>
          <path fill="url(#n96-edge)" d="M5 0H13Q24 4 24 27V216Q24 222 15 222H5Z"/>
          <path fill="#16344b" d="M7 0H13Q19 1 20 16V29Q17 25 9 25H7Z"/>
          <path fill="none" stroke="#71818c" stroke-width=".5" d="M6 26H17Q22 27 22 33V220"/>
          <g fill="#edf5f5" stroke="#8e9fa9" stroke-width="1">
            <rect x="12" y="52" width="7" height="18" rx="2"/>
            <rect x="12" y="75" width="7" height="28" rx="2"/>
          </g>
          <path stroke="white" stroke-width="1" d="M13 54V69M13 76V101"/>
        </svg>
        ${logo}
      </div>
      <div class="n96-rim"></div>
      <div class="n96-face">
        <div class="n96-printer">${logo}</div>
        <div class="n96-display">
          <div class="n96-sales">
            <div class="phone-top">
              <img src="assets/marca.svg" alt="">
              <span>Ejemplo</span>
            </div>
            <div class="travel-heading">
              <b>Castro <svg class="icon"><use href="#i-next"/></svg> Puerto Montt</b>
              <span>06:20 – 09:45 · Semi cama</span>
            </div>
            <div class="phone-body">
              <div>
                <div class="deck-caption"><b>Elige asiento</b><span>Piso 1</span></div>
                <div class="mobile-seats">${seats}</div>
                <div class="seat-key"><span>Libre</span><span>Ocupado</span></div>
              </div>
              <span class="phone-action">Cobrar $10.000</span>
            </div>
          </div>
          <div class="n96-done">
            ${logo}
            <svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="29" fill="#0c9f80"/><path d="M16 30l10 10 18-20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <b>Pago aprobado</b>
            <strong>$10.000</strong>
            <span>Castro → Puerto Montt</span>
            <span>Asiento 09 · 06:20</span>
            <small>Venta de ejemplo</small>
          </div>
        </div>
        <div class="n96-lens"></div>
      </div>
      <div class="n96-roll">${roll}</div>
    </div>`;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  function sync() {
    stage.classList.toggle('playing', visible && !document.hidden && !reduced.matches);
  }
  new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting;
    sync();
  }).observe(stage);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
})();
