<script lang="ts">
  import type { Snippet } from 'svelte';
  let { status, children }: { status: string; children: Snippet } = $props();
</script>

<div class="terminal">
  <div class="screen">
    <p class="status">{status}<span class="cursor" aria-hidden="true"></span></p>
    {@render children()}
  </div>
  <div class="keys" aria-hidden="true"></div>
</div>

<style lang="scss">
  .terminal {
    padding: 14px 14px 10px;
    background: linear-gradient(#456ea8, #2c4a7c);
    border: 4px solid var(--ink);
    border-radius: 12px;
    box-shadow: 8px 8px 0 var(--ink);
  }
  .screen {
    position: relative;
    padding: clamp(18px, 3vw, 30px);
    background:
      repeating-linear-gradient(#ff7a3a0f 0 2px, transparent 2px 5px),
      radial-gradient(ellipse at 40% 30%, #6a2014, #3a0f0a 75%);
    border: 3px solid var(--ink);
    border-radius: 6px;
    color: var(--led);
    font: 16px/1.5 var(--mono);
    text-shadow: 0 0 6px #ff9d3c88;
  }
  .status {
    margin: 0 0 12px;
    font: italic 700 clamp(18px, 2.2vw, 26px) / 1.2 var(--mono);
  }
  .cursor {
    display: inline-block;
    width: 0.55em;
    height: 1em;
    margin-left: 6px;
    vertical-align: -0.12em;
    background: currentColor;
  }
  .keys {
    height: 16px;
    margin: 10px 18% 0;
    border: 3px solid var(--ink);
    border-radius: 4px;
    background: repeating-linear-gradient(90deg, #b9c7d8 0 14px, var(--ink) 14px 17px);
  }
  @media (prefers-reduced-motion: no-preference) {
    .cursor {
      animation: blink 1.1s steps(1) infinite;
    }
  }
  @keyframes blink {
    50% {
      opacity: 0;
    }
  }
</style>
