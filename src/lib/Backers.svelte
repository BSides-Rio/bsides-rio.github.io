<script lang="ts">
  import Kicker from './Kicker.svelte';
  import Sticker from './Sticker.svelte';
  type Item = { name: string; logo?: string; tier?: string; url?: string; bg?: string; size?: string };
  type Group = { label: string; size?: string; items: Item[] };
  let { kicker, title, groups }: { kicker: string; title: string; groups: Group[] } = $props();
  const tilts = [-2, 1.5, -1, 2, -1.5, 1];
</script>

<section class="backers" aria-labelledby="backers-title">
  <Kicker>{kicker}</Kicker>
  <h2 id="backers-title">{title}</h2>
  {#each groups as group, g (group.label)}
    <div class="group {group.size ?? 'm'}">
      <h3>{group.label}</h3>
      <ul>
        {#each group.items as item, i (item.name)}
          {#if i > 0 && item.size !== group.items[i - 1].size}<li
              class="break"
              aria-hidden="true"
            ></li>{/if}
          <li class={item.size}><Sticker {...item} tilt={tilts[(i + g * 2) % tilts.length]} /></li>
        {/each}
      </ul>
    </div>
  {/each}
</section>

<style lang="scss">
  .backers {
    padding: clamp(48px, 7vw, 110px) var(--edge) clamp(64px, 9vw, 130px);
    background:
      repeating-linear-gradient(0deg, #0000 0 46px, #0002 46px 48px),
      repeating-linear-gradient(90deg, #0000 0 118px, #0002 118px 120px), var(--moss);
    border-block: 3px solid var(--ink);
    text-align: center;
    content-visibility: auto;
    contain-intrinsic-size: auto 900px;
  }
  .backers > :global(*) {
    max-width: 1320px;
    margin-inline: auto;
  }
  h2 {
    margin: 0 auto 8px;
    font:
      400 clamp(44px, 6vw, 92px) / 0.95 Anton,
      Impact,
      sans-serif;
    text-transform: uppercase;
    color: var(--paper);
    text-shadow: 3px 4px 0 var(--ink);
  }
  .group {
    margin-top: clamp(28px, 4vw, 52px);
  }
  h3 {
    margin: 0 0 22px;
    font: 700 13px/1.2 var(--mono);
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--amber);
  }
  ul {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 30px 34px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  ul {
    align-items: center;
  }
  /* A new tier starts a new row: gold sits above silver, not beside it. */
  .break {
    flex-basis: 100%;
    height: 0;
  }
  /* Sizes follow the sponsorship tier: l gold, m silver, s bronze and communities. */
  .l {
    --w: clamp(240px, 28vw, 360px);
  }
  .m {
    --w: clamp(180px, 20vw, 260px);
  }
  .s {
    --w: clamp(96px, 10vw, 132px);
    --pad: 10px;
    --tape: 40px;
    --name: clamp(13px, 1.3vw, 17px);
  }
  .group.s ul {
    gap: 22px 20px;
    max-width: 980px;
    margin-inline: auto;
  }
  @media (max-width: 520px) {
    .l {
      --w: min(100%, 320px);
    }
    li.l {
      width: 100%;
      display: grid;
      justify-items: center;
    }
    .m {
      --w: 200px;
    }
    .s {
      --w: calc((100vw - var(--edge) * 2 - 32px) / 3);
    }
    .group.s ul {
      gap: 18px 16px;
    }
  }
</style>
