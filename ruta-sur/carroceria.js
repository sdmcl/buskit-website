// Perfil lateral del bus de portada. Un único original de 2172 × 724 se
// proyecta a media escala para conservar la alineación entre las tres piezas.
const busExterior = (() => {
  const hubs = [270, 374, 845.5, 935.5];
  const rims = hubs.map((cx, i) => `
    <clipPath id="rim-${i}"><circle cx="${cx}" cy="315" r="27"/></clipPath>
    <g clip-path="url(#rim-${i})">
      <use href="#coach-side" class="rim" data-axis="${cx}"/>
    </g>`).join('');
  return `
    <defs>
      <image id="coach-side" href="assets/perfil-buskit.webp" x="17" y="0" width="1086" height="362"/>
      <clipPath id="coach-top"><path d="M0 14H1120V122H225L190 112H0Z"/></clipPath>
      <clipPath id="coach-middle"><path d="M0 111H190L225 121H1120V248H0Z"/></clipPath>
      <clipPath id="coach-bottom"><rect y="247" width="1120" height="115"/></clipPath>
    </defs>
    <g id="casco-alto"><use href="#coach-side" clip-path="url(#coach-top)"/></g>
    <g id="casco-bajo"><use href="#coach-side" clip-path="url(#coach-middle)"/></g>
    <g id="casco-base">
      <use href="#coach-side" clip-path="url(#coach-bottom)"/>
      ${rims}
    </g>`;
})();
