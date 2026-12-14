// Perfil BUSKIT en coordenadas de diseño 1120 × 380.
// Los tres conjuntos se pueden desplazar independientemente sin alterar la pintura.
const busExterior = `
<defs>
  <linearGradient id="car-ceramica" x2="0" y2="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 126) scale(1 144)">
    <stop stop-color="#c2d0dc"/>
    <stop offset=".08" stop-color="#f6fbff"/>
    <stop offset=".28" stop-color="#fff"/>
    <stop offset=".7" stop-color="#dfe9ef"/>
    <stop offset=".88" stop-color="#fff"/>
    <stop offset="1" stop-color="#afc2d1"/>
  </linearGradient>
  <linearGradient id="car-metal" x2=".12" y2="1">
    <stop stop-color="#fcffff"/>
    <stop offset=".32" stop-color="#9eafbe"/>
    <stop offset=".46" stop-color="#fffeee"/>
    <stop offset=".55" stop-color="#9eacb9"/>
    <stop offset="1" stop-color="#3c5367"/>
  </linearGradient>
  <linearGradient id="car-azul" x2="0" y2="1">
    <stop stop-color="#154c84"/>
    <stop offset=".2" stop-color="#123f74"/>
    <stop offset=".57" stop-color="#083260"/>
    <stop offset=".9" stop-color="#052045"/>
    <stop offset="1" stop-color="#07192e"/>
  </linearGradient>
  <linearGradient id="car-turquesa" x2="0" y2="1">
    <stop stop-color="#14899a"/>
    <stop offset=".13" stop-color="#6bfdf5"/>
    <stop offset=".37" stop-color="#16d5dc"/>
    <stop offset=".74" stop-color="#06a9b9"/>
    <stop offset="1" stop-color="#026579"/>
  </linearGradient>
  <linearGradient id="car-sombra" x2="1" y2="0">
    <stop stop-color="#00102e" stop-opacity=".42"/>
    <stop offset=".1" stop-color="#baf2ff" stop-opacity=".03"/>
    <stop offset=".8" stop-color="#c0ebff" stop-opacity="0"/>
    <stop offset="1" stop-color="#03203b" stop-opacity=".38"/>
  </linearGradient>
  <linearGradient id="car-vidrio" x2=".02" y2="1">
    <stop stop-color="#091b2e"/>
    <stop offset=".12" stop-color="#2b4f68"/>
    <stop offset=".25" stop-color="#162d40"/>
    <stop offset=".55" stop-color="#10283c"/>
    <stop offset="1" stop-color="#07121e"/>
  </linearGradient>
  <linearGradient id="car-frontal" x1="0" y1=".5" x2="1" y2=".8">
    <stop stop-color="#96d7e6"/>
    <stop offset=".13" stop-color="#38627c"/>
    <stop offset=".49" stop-color="#143451"/>
    <stop offset="1" stop-color="#0c1a2b"/>
  </linearGradient>
  <linearGradient id="car-brillo" x2=".5" y2="1">
    <stop stop-color="#ceeafa" stop-opacity=".42"/>
    <stop offset=".58" stop-color="#c7e7ff" stop-opacity=".1"/>
    <stop offset="1" stop-color="#f5ffff" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="car-sillon" x2=".8" y2=".3">
    <stop stop-color="#516071"/>
    <stop offset=".14" stop-color="#2d4153"/>
    <stop offset=".43" stop-color="#1f3547"/>
    <stop offset=".8" stop-color="#101c2d"/>
    <stop offset="1" stop-color="#0a1522"/>
  </linearGradient>
  <pattern id="car-salones" x="182" y="51" width="80" height="84" patternUnits="userSpaceOnUse">
    <path fill="#0a1828" d="M0 0h5v84H0zM77 0h3v84h-3z"/>
    <path stroke="#7191ad" stroke-width=".7" d="M5 0v84"/>
    <path fill="#476074" opacity=".45" d="M5 7h72v5H5zM5 14h72v2H5z"/>
    <path stroke="#f7d294" stroke-width="3" opacity=".2" d="M15 22h56"/>
    <path stroke="#ffeacb" stroke-width="1.2" d="M15 22h56"/>
    <path fill="#ead7b9" d="M49 28h5v1h-5zM9 28h5v1H9z"/>
    <path fill="#06111f" opacity=".62" d="M5 50l15-7 26 7 15-2 16-6v42H5z"/>
    <path fill="url(#car-sillon)" d="M6 80l-1-17q-1-10 7-11h7q6 0 9 8l5 20zm40 0-1-17q-1-10 7-11h7q6 0 9 8l5 20z"/>
    <path stroke="#8daab3" opacity=".42" d="M6 63q0-11 7-11h5m28 11q0-11 7-11h5"/>
    <path fill="#aeddf4" opacity=".085" d="M5 7h72v31L5 58z"/>
  </pattern>
  <pattern id="car-rejilla" width="4" height="7" patternUnits="userSpaceOnUse">
    <rect width="4" height="7" fill="#091827"/>
    <path stroke="#7d98a7" d="M1 0v7"/>
    <path stroke="#243b54" d="M2 0v7"/>
  </pattern>
  <pattern id="car-ventilacion" width="8" height="3" patternUnits="userSpaceOnUse">
    <rect width="8" height="3" fill="#162b41"/>
    <path stroke="#070f1e" stroke-width="1.3" d="M0 1h8"/>
  </pattern>
  <radialGradient id="car-goma">
    <stop offset=".6" stop-color="#050912"/>
    <stop offset=".72" stop-color="#1f2936"/>
    <stop offset=".86" stop-color="#111a24"/>
    <stop offset=".94" stop-color="#26313a"/>
    <stop offset="1" stop-color="#050a10"/>
  </radialGradient>
  <linearGradient id="car-llanta" x2=".28" y2="1">
    <stop stop-color="#889caa"/>
    <stop offset=".21" stop-color="#f9ffff"/>
    <stop offset=".4" stop-color="#a9bac5"/>
    <stop offset=".52" stop-color="#536476"/>
    <stop offset=".7" stop-color="#f5f2e9"/>
    <stop offset="1" stop-color="#7b8e9b"/>
  </linearGradient>
  <g id="car-rayo">
    <circle cy="-19" r="3.4" fill="#071626" stroke="#d7e3e7" stroke-width=".7"/>
    <path d="M-3-19q3 4 6 0" fill="none" stroke="#77848c"/>
    <circle cy="-10" r="1.7" fill="#455060"/>
    <circle cy="-10.5" r="1.2" fill="url(#car-llanta)"/>
  </g>
  <g id="car-rueda">
    <circle r="44" fill="url(#car-goma)"/>
    <circle r="40" stroke="#0a121a" stroke-width="1.8" stroke-dasharray="2 1" fill="none"/>
    <circle r="36" stroke="#334151" stroke-width=".7" fill="none"/>
    <circle r="30" fill="#040914" stroke="#485866"/>
    <circle r="27" fill="url(#car-llanta)" stroke="#b9ccd4"/>
    <circle r="24" fill="none" stroke="#586879" stroke-width="1.5"/>
    <circle r="15" fill="url(#car-metal)" stroke="#83909b"/>
    <use href="#car-rayo"/><use href="#car-rayo" transform="rotate(36)"/>
    <use href="#car-rayo" transform="rotate(72)"/><use href="#car-rayo" transform="rotate(108)"/>
    <use href="#car-rayo" transform="rotate(144)"/><use href="#car-rayo" transform="rotate(180)"/>
    <use href="#car-rayo" transform="rotate(216)"/><use href="#car-rayo" transform="rotate(252)"/>
    <use href="#car-rayo" transform="rotate(288)"/><use href="#car-rayo" transform="rotate(324)"/>
    <circle r="7.5" fill="url(#car-llanta)" stroke="#364b60"/>
    <circle r="4" fill="#294059" stroke="#dbf1fa"/>
  </g>
  <g id="car-lateral">
    <rect width="11" height="5" fill="#0d1c33" rx="1.8"/>
    <rect x="1" y=".9" width="9" height="3.2" fill="#ff880e" rx="1.6"/>
    <path stroke="#fff2bb" d="M2 2h7"/>
  </g>
  <g id="car-manilla">
    <rect width="13" height="5" rx="2" fill="#071d33" stroke="#8ba9ba" stroke-width=".6"/>
    <path stroke="#dae6eb" stroke-width="1.5" d="M2 1.7h9"/>
  </g>
</defs>
<g id="casco-alto">
  <path fill="url(#car-vidrio)" stroke="#7f9cae" stroke-width="1.5"
        d="M54 145Q59 103 76 63Q87 35 155 35H1044Q1080 35 1081 68L1083 145Z"/>
  <path fill="url(#car-turquesa)" d="M85 83Q90 36 155 35H1045Q1070 35 1077 54L196 53Q173 53 166 42Q95 42 85 83Z"/>
  <path fill="url(#car-metal)" d="M143 35H1046Q1062 35 1070 45L1051 39H123Z"/>
  <path fill="#071627" d="M163 36h24l15 17h-20z"/>
  <path fill="#b8f1fa" d="M206 49H1057L1058 50H207Z"/>
  <path fill="url(#car-frontal)" d="M57 142Q61 95 79 63Q85 52 111 48Q97 56 92 71Q81 100 78 142Z"/>
  <path fill="#020f20" d="M79 144Q81 118 91 78Q95 56 122 54H184V144Z"/>
  <path fill="url(#car-frontal)" d="M85 136Q87 111 98 74Q104 58 130 58H179V135Z"/>
  <path fill="url(#car-salones)" d="M183 54H1047Q1065 54 1065 70V120Q1065 130 1051 130H270Q237 130 223 144H183Z"/>
  <path fill="#021322" d="M182 55H1060V59H182ZM182 125H1065V133H243L224 144H182Z"/>
  <path fill="url(#car-brillo)" d="M97 91Q104 56 135 55H321L211 129H87ZM338 55H451L338 133H233ZM485 55H746L612 130H360ZM770 55H820L690 133H637ZM848 55H1048L1020 130H711Z"/>
  <path fill="#f9f2d3" d="M82 63Q89 54 99 53L94 57ZM112 71h57v2h-57z"/>
  <path fill="#15273a" d="M55 134L77 132L76 145H54Z"/>
  <path fill="#061423" d="M55 139H219L211 145H55Z"/>
  <path fill="url(#car-ceramica)" d="M215 145Q237 128 272 128H1045Q1068 128 1068 113V66Q1068 48 1052 42Q1082 47 1082 71L1083 145Z"/>
  <path fill="url(#car-metal)" d="M212 145Q226 126 283 126H884L749 129H283Q235 129 223 145Z"/>
  <path stroke="#899ba5" opacity=".58" d="M1069 73v72M1079 72v73"/>
  <path stroke="#7ed8de" stroke-width="1.2" fill="none" d="M54 143Q59 99 77 63Q89 34 150 34H1044"/>
  <path fill="#febf67" d="M1069 54h5l2 5h-5Z"/>
  <path fill="#deedf2" opacity=".8" d="M95 54L135 43L109 51Z"/>
</g>
<g id="casco-bajo">
  <path fill="url(#car-ceramica)" d="M54 145H1083L1084 249H48Q48 176 54 145Z"/>
  <path fill="url(#car-vidrio)" d="M54 145H220L245 184H944Q959 184 957 197L946 227Q942 239 929 239H177Q151 240 155 249H48Q48 176 54 145Z"/>
  <path fill="url(#car-frontal)" d="M56 156L77 160L74 238L51 230Q51 181 56 156Z"/>
  <path fill="#061323" d="M79 145H181V239Q165 239 159 249H79Z"/>
  <path fill="url(#car-vidrio)" stroke="#8297a7" stroke-width=".8" d="M85 154H165V239H83Z"/>
  <path fill="url(#car-salones)" transform="translate(0 126)" d="M302 59H946Q957 59 953 71L942 102Q940 111 929 111H319Z"/>
  <path fill="#061423" d="M181 145H217L245 185H293L313 239H179Z"/>
  <path d="M180 181H214L237 207H181Z" fill="url(#car-brillo)" opacity=".45"/>
  <path stroke="#384856" d="M179 184H239"/>
  <path fill="url(#car-brillo)" d="M87 155H163V181L85 230ZM310 185H482L392 239H331ZM508 185H627L548 239H415ZM655 185H869L770 239H565ZM892 186H954L944 208L883 239H796Z"/>
  <path fill="url(#car-sillon)" d="M116 236L123 204Q126 195 133 197L142 199L148 227L147 236ZM152 238L149 201Q150 193 157 195L164 198V238Z"/>
  <path fill="#041020" d="M48 226L79 228L94 222Q105 217 110 225L116 237H173V249H48Z"/>
  <path stroke="#708493" fill="none" stroke-width="2" d="M81 147L77 249M169 145V249M174 145V249"/>
  <path stroke="#162d40" stroke-width="5" d="M113 157V239"/>
  <path fill="url(#car-ceramica)" d="M215 145H365V184H254L283 219Q270 216 245 186Z"/>
  <path fill="url(#car-metal)" d="M212 145H223Q250 184 283 219Q271 216 260 204Z"/>
  <path fill="#0c1e36" d="M221 146H242L251 151H225Z"/>
  <path fill="#75e6e2" d="M226 148H242L244 149H229Z"/>
  <path d="M284 183H1083M957 183V249M1069 145V249M1080 145V249" fill="none" stroke="#687b8c" opacity=".5"/>
  <rect x="1004" y="190" width="56" height="43" fill="url(#car-rejilla)"/>
  <path fill="#0e293a" d="M1075 194L1083 188V242H1076Z"/>
  <path fill="#f23943" d="M1078 196L1083 193V237H1079Z"/>
  <path fill="url(#car-metal)" stroke="#182836" d="M56 159L42 167Q35 169 36 176L40 203Q43 210 50 206L48 175L65 166L102 158L160 142L154 137L74 153Z" transform="translate(0 8)"/>
  <path fill="#122235" d="M39 183L47 180L51 209L42 212Z"/>
  <path fill="#c6ffff" d="M68 169L145 149L120 154L78 162Z"/>
  <image href="../assets/buskit-logo.svg" x="499" y="147.5" width="142" height="34"/>
</g>
<g id="casco-base">
  <path fill="#040d18" d="M151 249H986V312H151Z"/>
  <path fill="url(#car-azul)" d="M48 249H1084V295Q1084 309 1071 310L978 318Q979 252 930 252Q888 252 881 297Q876 252 832 252Q780 252 783 318H363Q365 252 314 252Q271 252 264 297Q258 252 214 252Q161 252 165 318L68 310Q45 309 48 249Z"/>
  <path fill="#06b1be" d="M112 249H930Q570 265 362 274Q356 252 316 251H211Q172 253 160 294L139 277Z"/>
  <path fill="#edf4f9" d="M145 249H190L154 279L134 257ZM351 259L361 271L901 249Q543 268 361 274Z"/>
  <path d="M368 282L770 268L773 270L369 289Z" fill="#69a9ce" opacity=".09"/>
  <path fill="url(#car-metal)" d="M162 314L167 276Q172 251 210 251H314Q350 251 359 272L364 315L359 287Q349 252 314 253Q268 254 264 302Q259 253 214 253Q172 252 167 295ZM782 314L789 270Q795 251 832 251H930Q966 251 973 275L979 312L976 283Q968 253 930 253Q889 253 881 298Q876 253 832 253Q790 253 786 289Z"/>
  <path fill="#081729" d="M77 249H168L159 294H82Z"/>
  <path fill="#1c3349" d="M82 252H158L155 275H108Z"/>
  <path fill="none" stroke="#708493" d="M174 249L160 291"/>
  <path fill="url(#car-ceramica)" d="M48 249H79L160 293L158 302L50 286Z"/>
  <path fill="#0d273d" d="M48 256L69 260L97 281L48 276Z"/>
  <path fill="#8cfdfe" d="M48 259L67 263L91 279L47 274Z"/>
  <path fill="white" d="M47 262L65 265L84 277L47 272Z"/>
  <path fill="#101d29" d="M54 292L99 298L87 306L56 301Z"/>
  <path fill="#dfffff" d="M56 295L82 298L78 301L58 299Z"/>
  <path fill="url(#car-sombra)" opacity=".65" d="M48 249H1084V295Q1084 309 1071 310L978 318H165L68 310Q46 309 48 249Z"/>
  <path fill="#fefffe" d="M48 261L64 263L83 277L48 271Z"/>
  <path stroke="#9eeaff" stroke-width="1.5" d="M50 277L92 282"/>
  <path fill="none" stroke="#001a37" stroke-width="1.4" d="M370 253V316M472 253V316M575 253V316M678 253V316M777 253V316M985 249V316M1069 249V310M368 313H779"/>
  <path fill="none" stroke="#5485a5" opacity=".6" d="M372 253V315M474 253V315M577 253V315M680 253V315M779 253V315M987 249V316M369 272H778"/>
  <path fill="url(#car-ventilacion)" d="M993 258H1060V302L993 307Z"/>
  <use href="#car-manilla" x="129" y="254"/>
  <use href="#car-manilla" x="414" y="265"/>
  <use href="#car-manilla" x="517" y="265"/>
  <use href="#car-manilla" x="620" y="265"/>
  <use href="#car-manilla" x="720" y="265"/>
  <use href="#car-lateral" x="145" y="280"/>
  <use href="#car-lateral" x="258" y="276"/>
  <use href="#car-lateral" x="370" y="280"/>
  <use href="#car-lateral" x="569" y="280"/>
  <use href="#car-lateral" x="761" y="280"/>
  <use href="#car-lateral" x="875" y="275"/>
  <use href="#car-lateral" x="1021" y="280"/>
  <path fill="#fc494a" d="M1079 249H1084V291L1076 294Z"/>
  <path stroke="#6e8ba4" opacity=".7" d="M370 317H778M62 308L161 317M981 317L1073 309"/>
  <use href="#car-rueda" x="214" y="301"/>
  <use href="#car-rueda" x="314" y="301"/>
  <use href="#car-rueda" x="832" y="301"/>
  <use href="#car-rueda" x="930" y="301"/>
</g>`;
