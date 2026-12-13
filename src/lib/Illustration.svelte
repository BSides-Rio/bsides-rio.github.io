<script>
  let { art } = $props();
</script>

<svg class="details" viewBox="0 0 623 623" aria-hidden="true" focusable="false">
  {#if art === 'agenda'}
    <defs>
      <radialGradient id="lamp">
        <stop stop-color="white" />
        <stop offset=".26" stop-color="#fffdba" stop-opacity=".9" />
        <stop offset="1" stop-color="#ffc400" stop-opacity="0" />
      </radialGradient>
    </defs>
    <!-- Cover the printed seconds hand, preserving the tram's overhead wires. -->
    <path d="M319 95L289 165" stroke="#f8e9ce" stroke-width="10" fill="none" />
    <g class="seconds">
      <path d="M311 133V44" stroke="#691110" stroke-width="4" />
      <path d="M311 133V44" stroke="#ff2c17" stroke-width="2" />
    </g>
    <circle cx="311" cy="116" r="6" fill="#f21c12" stroke="#211715" stroke-width="2" />
    <g class="headlamp" fill="url(#lamp)">
      <circle cx="242" cy="356" r="62" />
      <ellipse cx="242" cy="356" rx="114" ry="5" />
    </g>
  {:else if art === 'palestrantes'}
    <defs>
      <clipPath id="lenses">
        <path
          d="M216 192Q236 157 283 166L374 151L413 157L416 203Q381 190 338 200Q308 168 285 207L218 229Z"
        />
      </clipPath>
    </defs>
    <g clip-path="url(#lenses)">
      <path class="glint" fill="#fffde2" d="M122 148h19l-30 89H92ZM149 148h5l-30 89h-5Z" />
    </g>
    <circle class="status-light" cx="455" cy="218" r="8" fill="white" />
  {:else if art === 'contato'}
    <!-- Each lid closes along the slope of the corresponding eye. -->
    <g transform="rotate(13 280 192)">
      <path class="lid" fill="#100d11" d="M248 194Q269 155 315 192Q288 225 248 194Z" />
      <path class="lash" d="M250 194Q282 203 311 191" />
    </g>
    <g transform="rotate(-26 378 173)">
      <path class="lid" fill="#100d11" d="M352 177Q370 136 403 172Q384 211 352 177Z" />
      <path class="lash" d="M354 177Q376 186 400 172" />
    </g>
    <circle class="status-light" cx="63" cy="109" r="5" fill="#fffbdd" />
    <g transform="translate(305 527)">
      <circle
        class="dial-glint"
        r="46"
        stroke="#fffde2"
        stroke-width="4"
        stroke-dasharray="22 267"
        fill="none"
      />
    </g>
    <g class="meter" fill="#ebff64">
      <rect x="495" y="467" width="30" height="6" rx="3" />
      <rect x="495" y="481" width="35" height="6" rx="3" />
      <rect x="495" y="494" width="35" height="6" rx="3" />
      <rect x="495" y="507" width="33" height="6" rx="3" />
    </g>
  {:else if art === 'conduta'}
    <g fill="none" stroke-linecap="round">
      <path class="conduit" pathLength="100" d="M151 485Q171 478 161 449T183 395" />
      <path class="conduit return" pathLength="100" d="M514 392Q530 434 519 453T532 499" />
      <circle class="relay" cx="183" cy="395" r="14" />
      <circle class="relay return" cx="514" cy="392" r="14" />
    </g>
  {/if}
</svg>
