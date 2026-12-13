<div class="breeze" aria-hidden="true">
  {#each [1, 2, 3] as n}
    <div class="drift">
      <svg viewBox="0 0 32 16" width="24" height="12">
        <path d="M1 14 Q6 -3 31 2 Q21 15 1 14" fill="currentColor" stroke="#0b1912" />
        <path d="M0 15 Q12 7 24 5" stroke="#344715" fill="none" />
      </svg>
    </div>
  {/each}
</div>

<style lang="scss">
  .breeze {
    display: none;
  }
  @media (prefers-reduced-motion: no-preference) {
    .breeze {
      display: block;
      position: absolute;
      inset: 0;
      overflow: hidden;
      pointer-events: none;
      color: var(--signal);
    }
    .drift {
      position: absolute;
      inset: 0;
      animation: drift 14s linear -2s infinite;
    }
    .drift svg {
      animation: flutter 2.4s ease-in-out infinite alternate;
    }
    .drift:nth-child(2) {
      top: 18%;
      animation-delay: -1s;
      animation-duration: 16s;
      color: #ff6b1e;
    }
    .drift:nth-child(2) svg {
      width: 15px;
      animation-delay: -0.9s;
    }
    .drift:last-child {
      top: 6%;
      animation-delay: -9s;
      animation-duration: 19s;
    }
    .drift:last-child svg {
      width: 12px;
      animation-duration: 1.7s;
    }
  }
  @keyframes drift {
    0%,
    7% {
      transform: translate(-8%, 15%);
      opacity: 0;
    }
    15% {
      opacity: 0.92;
    }
    23% {
      transform: translate(22%, 25%);
    }
    35% {
      transform: translate(46%, 10%);
    }
    49% {
      transform: translate(76%, 26%);
    }
    62%,
    100% {
      transform: translate(105%, 18%);
      opacity: 0;
    }
  }
  @keyframes flutter {
    from {
      transform: rotate(-35deg);
    }
    55% {
      transform: rotate(36deg) scaleY(0.22);
    }
    to {
      transform: rotate(142deg);
    }
  }
</style>
