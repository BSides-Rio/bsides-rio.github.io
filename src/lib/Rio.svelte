<script lang="ts">
  import Breeze from './Breeze.svelte';
  import { onMount } from 'svelte';
  let scene: HTMLDivElement;
  onMount(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const toggle = document.querySelector<HTMLButtonElement>('#theme');
    const poster = scene.parentElement;
    const dial = document.querySelector('.countdown');
    if (!toggle || !poster || !dial) return;
    let x = 0,
      y = 0,
      frame = 0;
    const paint = () => {
      frame = 0;

      const height = poster.offsetHeight;
      const rect = innerWidth < 650 ? dial.getBoundingClientRect() : null;
      const bottom = innerHeight - 16;
      const overlaps = rect && rect.height && rect.bottom > bottom - 54 && rect.top < bottom;
      toggle.style.setProperty('--lift', overlaps ? Math.ceil(bottom - rect.top + 8) + 'px' : '0px');
      if (reduced.matches) {
        scene.removeAttribute('style');
        return;
      }
      if (poster.classList.contains('offscreen')) return;
      const progress = Math.min(scrollY / height, 1);
      const scale = Math.min(height / 520, 1);
      const set = (prop: string, value: number) => scene.style.setProperty(prop, value.toFixed(2) + 'px');
      set('--bx', -x * 3);
      set('--by', (progress * 92 - y * 2) * scale);
      set('--fx', (x + 1) * 5 * scale);
      set('--fy', (progress * 24 + y * 2) * scale);
      scene.style.setProperty('--tilt', x * 0.7 - progress * 0.9 + 'deg');
    };
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || reduced.matches) return;
      const rect = poster.getBoundingClientRect();
      x = (2 * (event.clientX - rect.left)) / rect.width - 1;
      y = (2 * (event.clientY - rect.top)) / rect.height - 1;
      schedule();
    };
    function reset() {
      x = y = 0;
      schedule();
    }
    poster.addEventListener('pointermove', move);
    poster.addEventListener('pointerleave', reset);
    reduced.addEventListener('change', schedule);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    paint();
    return () => {
      cancelAnimationFrame(frame);
      poster.removeEventListener('pointermove', move);
      poster.removeEventListener('pointerleave', reset);
      reduced.removeEventListener('change', schedule);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      toggle.style.removeProperty('--lift');
    };
  });
</script>

<div bind:this={scene} class="rio-scene" aria-hidden="true">
  <div class="panorama">
    <svg class="bay" viewBox="0 0 1672 941" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <clipPath id="silhouette" clipPathUnits="objectBoundingBox">
          <path
            transform="scale(.000598086 .0010627)"
            d="M913 941Q921 897 965 878L997 800Q1003 744 1071 716L1189 679 1280 570 1325 527Q1273 509 1258 474L1231 433 1228 396 1206 375Q1061 394 1124 316L1239 203 1260 100Q1273 57 1328 41Q1445 -9 1532 21Q1568 28 1600 101Q1645 103 1672 119V941Z"
          />
        </clipPath>
        <clipPath id="feline" clipPathUnits="objectBoundingBox">
          <path
            transform="scale(.000598086 .0010627)"
            d="M1031 725L1045 659Q1031 602 1077 552L1082 512 1066 475 1081 446Q1105 423 1130 416L1164 410Q1198 328 1210 376L1214 437 1248 500 1320 566 1340 594 1272 651 1244 705 1201 704Q1205 786 1102 707Z"
          />
        </clipPath>
      </defs>
      <g class="cabin" stroke="#101315" stroke-width="4" stroke-linejoin="round">
        <g transform="scale(.86)">
          <path d="M-10 -5L10 5M0 0L-12 27H12L0 0" fill="none" />
          <rect x="-20" y="26" width="40" height="28" rx="7" fill="var(--signal)" />
          <path fill="#10232b" d="M-16 31H16V41H-16Z" />
          <path stroke="#ffedab" stroke-width="2" d="M-7 30V41M6 30V41" />
        </g>
      </g>
    </svg>
    <Breeze />
    <div class="characters">
      <div class="character">
        <svg class="details" viewBox="0 0 1672 941">
          <clipPath id="visor">
            <path d="M1212 330Q1296 251 1448 225L1420 272Q1346 293 1275 333L1250 325L1225 370Z" />
          </clipPath>
          <g clip-path="url(#visor)">
            <path class="glint" fill="#fffbdc" d="M1190 215h17l-87 163h-17ZM1215 215h5l-87 163h-5Z" />
          </g>
        </svg>
      </div>
      <div class="cat">
        <svg class="auricle" viewBox="0 0 1672 941" focusable="false">
          <g>
            <path
              d="M1084 445Q1050 365 1093 400L1128 419Q1105 422 1084 445Z"
              stroke="#ffe6a8"
              stroke-width="2"
              fill="#100c12"
            />
            <path d="M1086 439Q1056 373 1110 423Q1096 426 1086 439Z" fill="#852630" />
            <path d="M1086 437Q1078 394 1107 425L1096 424L1100 427Q1092 425 1086 437Z" fill="#21141e" />
            <path
              d="M1082 429Q1087 416 1099 420M1085 433Q1092 420 1100 424"
              fill="none"
              stroke="#bc8c87"
              stroke-width="1.4"
            />
          </g>
        </svg>
        <svg class="details" viewBox="0 0 1672 941" focusable="false">
          <g transform="rotate(-27 1142 457)">
            <path class="lid" fill="#100e12" d="M1120 458Q1137 434 1166 457Q1149 477 1120 458Z" />
            <path class="lash" d="M1122 458Q1142 464 1163 457" />
          </g>
          <path class="lid" fill="#0b0b0d" d="M1074 472Q1077 458 1094 469L1084 482Q1075 483 1074 472Z" />
          <path class="lash" d="M1076 473L1088 475" />
        </svg>
      </div>
    </div>
  </div>
</div>
