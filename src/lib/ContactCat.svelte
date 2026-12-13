<picture>
  <source
    type="image/avif"
    media="(min-resolution: 2dppx) and (min-width: 430px)"
    srcset="/images/gato.avif"
  />
  <img src="/images/gato.webp" alt="" width="580" height="580" fetchpriority="high" decoding="async" />
</picture>
<svg class="activity" viewBox="0 0 580 580" aria-hidden="true" focusable="false">
  <g transform="translate(281 226) rotate(31)">
    <path class="eyelid" d="M-2 -1Q21 -4 46 -1C44 21 13 30 -2 -1Z" />
  </g>
  <g transform="translate(349 260) rotate(-43)">
    <path class="eyelid" d="M-1 0Q13 -3 32 -2Q15 19 -1 0Z" />
  </g>
  <g class="keys">
    <path d="M179 427l10 -4h20l-10 4Z" />
    <path d="M308 408l10 -4h12l-10 4Z" />
    <path d="M251 429l9 -4h17l-9 4Z" />
    <path d="M334 401l10 -4h11l-10 4Z" />
  </g>
  <path class="collar" d="M150 254l18 19" />
</svg>

<style lang="scss">
  img {
    display: block;
    width: 100%;
    height: auto;
  }

  .activity {
    display: none;
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  @media (prefers-reduced-motion: no-preference) {
    .activity {
      display: block;
    }
    .eyelid {
      fill: #100c10;
      transform-box: fill-box;
      transform-origin: top;
      animation: close-eyes 6.5s ease-in-out infinite;
    }
    .keys path {
      fill: #ffffdc;
      filter: drop-shadow(0 0 5px #dcff00);
      animation: keystroke 2.3s ease-out infinite;
    }
    .keys path:nth-child(2) {
      animation-delay: -0.85s;
    }
    .keys path:nth-child(3) {
      animation-delay: -1.54s;
    }
    .keys path:nth-child(4) {
      animation-delay: -0.29s;
    }
    .collar {
      stroke: #fff2dc;
      stroke-width: 4;
      stroke-dasharray: 3 2;
      filter: drop-shadow(0 0 6px red);
      animation: pulse 2.8s ease-in-out infinite;
    }
  }
  @keyframes close-eyes {
    0%,
    18%,
    23%,
    82%,
    86%,
    100% {
      transform: scaleY(0);
    }
    19.5%,
    20.5%,
    83.5%,
    84% {
      transform: scaleY(1);
    }
  }
  @keyframes keystroke {
    0%,
    15%,
    24%,
    40%,
    100% {
      opacity: 0;
    }
    3%,
    27% {
      opacity: 0.95;
    }
  }
  @keyframes pulse {
    0%,
    50%,
    72%,
    100% {
      opacity: 0.05;
    }
    60%,
    84% {
      opacity: 1;
    }
  }
</style>
