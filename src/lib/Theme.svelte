<script lang="ts">
  import ui from '../../content/ui.json';
  import { onMount } from 'svelte';
  type Mode = 'auto' | 'day' | 'night';
  let toggle: HTMLButtonElement, help: HTMLSpanElement;
  onMount(() => {
    const events = new AbortController();
    const listen = <K extends keyof HTMLElementEventMap>(
      type: K,
      fn: (event: HTMLElementEventMap[K]) => void,
    ) => toggle.addEventListener(type, fn, { signal: events.signal });
    const clock = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });

    const key = 'bsides-rio-theme';
    let theme: Mode = 'auto';
    try {
      const saved = localStorage.getItem(key);
      if (saved === 'day' || saved === 'night') theme = saved;
    } catch {}

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    function updateTime() {
      const time = clock.format(new Date());
      const hour = Number(time.slice(0, 2));
      const automatic = hour >= 6 && hour < 18 ? 'day' : 'night';
      const sky = theme === 'auto' ? automatic : theme;
      const root = document.documentElement;
      if (root.dataset.sky === sky) return;
      if (!root.dataset.sky || reduced.matches || !document.startViewTransition) {
        root.dataset.sky = sky;
        return;
      }
      document.startViewTransition(async () => {
        root.dataset.sky = sky;

        const layers = document.querySelectorAll('.section-art, .bay, .character');
        const ready = Array.from(layers, (layer) => {
          const url = getComputedStyle(layer).backgroundImage.match(/url\("([^"]+)"\)/);
          if (!url) return;
          const image = new Image();
          image.src = url[1];
          return image.decode();
        });
        await Promise.race([Promise.allSettled(ready), new Promise((resolve) => setTimeout(resolve, 450))]);
      });
    }

    const hint = help.textContent;
    let pressTimer: ReturnType<typeof setTimeout>,
      resetTimer: ReturnType<typeof setTimeout>,
      held = false;
    function choose(mode: Mode) {
      theme = mode;
      updateTime();
      try {
        localStorage.setItem(key, mode);
      } catch {}
      help.textContent = mode === 'auto' ? ui.automatic : hint;
      help.classList.toggle('visible', mode === 'auto');
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        help.classList.remove('visible');
        help.textContent = hint;
      }, 2200);
    }
    function startHold() {
      held = false;
      pressTimer = setTimeout(() => {
        held = true;
        choose('auto');
      }, 700);
    }
    listen('pointerdown', (event) => {
      if (event.button === 0) startHold();
    });
    for (const name of ['pointerup', 'pointercancel', 'pointerleave', 'keyup', 'blur'] as const) {
      listen(name, () => clearTimeout(pressTimer));
    }
    listen('keydown', (event) => {
      if (event.key === ' ' && !event.repeat) startHold();
    });
    listen('contextmenu', (event) => event.preventDefault());
    listen('click', () => {
      if (!held) choose(document.documentElement.dataset.sky === 'day' ? 'night' : 'day');
      held = false;
    });
    updateTime();
    const interval = setInterval(updateTime, 15000);
    document.addEventListener('visibilitychange', updateTime);

    return () => {
      clearInterval(interval);
      clearTimeout(resetTimer);
      clearTimeout(pressTimer);
      events.abort();
      document.removeEventListener('visibilitychange', updateTime);
    };
  });
</script>

<button bind:this={toggle} id="theme" type="button" aria-label={ui.theme} aria-describedby="theme-help">
  <svg class="sun" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="4" /><path
      d="M12 1v5m0 12v5M1 12h5m12 0h5M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"
    />
  </svg>
  <svg class="moon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z" />
  </svg>
</button>
<span bind:this={help} id="theme-help" role="status">{ui.themeHint}</span>
