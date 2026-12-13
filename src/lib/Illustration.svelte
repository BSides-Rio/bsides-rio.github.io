<script lang="ts">
  let { art }: { art: string } = $props();
</script>

<svg class="details" viewBox="0 0 623 623" aria-hidden="true" focusable="false">
  {#if art === 'schedule'}
    <g transform="translate(313 273) scale(1 .91)">
      <g class="seconds">
        <path d="M0 15V-104" stroke="#72140b" stroke-width="4" />
        <path d="M0 15V-104" stroke="#ff3918" stroke-width="2" />
      </g>
      <circle r="5" fill="#f21c12" stroke="#211715" stroke-width="2" />
    </g>
  {:else if art === 'speakers'}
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
  {:else if art === 'conduct'}
    <g fill="none" stroke-linecap="round">
      <path class="conduit" pathLength="100" d="M151 485Q171 478 161 449T183 395" />
      <path class="conduit return" pathLength="100" d="M514 392Q530 434 519 453T532 499" />
      <circle class="relay" cx="183" cy="395" r="14" />
      <circle class="relay return" cx="514" cy="392" r="14" />
    </g>
  {/if}
</svg>
