<script lang="ts">
  import type { Snippet } from 'svelte';
  let { plate, children }: { plate: string; children: Snippet } = $props();
</script>

<div class="led-panel">
  <div class="face">{@render children()}</div>
  <p class="plate">{plate}</p>
</div>

<style lang="scss">
  .led-panel {
    position: relative;
    width: min(1080px, 100%);
    margin-inline: auto;
    padding: clamp(18px, 3vw, 36px) clamp(14px, 3vw, 44px) 0;
    background:
      radial-gradient(#ffffff0d 0.7px, transparent 1px) 0 0 / 6px 6px,
      linear-gradient(160deg, #4a2219, #2a120d 70%);
    border: 4px solid var(--ink);
    border-radius: 14px;
    box-shadow:
      10px 10px 0 var(--ink),
      0 0 60px #ff8a3c22;
    transform: rotate(-1deg);
  }
  .led-panel::before,
  .led-panel::after {
    content: '';
    position: absolute;
    top: 12px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #8a6a52;
    box-shadow: 0 0 0 2px var(--ink);
  }
  .led-panel::before {
    left: 12px;
  }
  .led-panel::after {
    right: 12px;
  }
  .plate {
    margin: clamp(14px, 2vw, 24px) calc(-1 * clamp(14px, 3vw, 44px)) 0;
    padding: 10px;
    border-top: 4px solid var(--ink);
    background: #1a0b08;
    color: #f1d9b5;
    text-align: center;
    font:
      400 clamp(22px, 3vw, 40px) / 1 Anton,
      Impact,
      sans-serif;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    border-radius: 0 0 10px 10px;
  }
</style>
