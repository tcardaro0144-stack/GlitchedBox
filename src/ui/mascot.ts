const LINES = [
  "BEND THE BUS!",
  "NO SIGNAL IS A VIBE",
  "CRUSH THOSE BITS",
  "HOLD SYNC??? LOL",
  "VHS FOREVER",
];

export function mascotMarkup(): string {
  return `
    <div class="mascot" id="mascot" aria-hidden="true">
      <div class="mascot-bubble" id="mascot-bubble">${LINES[0]}</div>
      <svg class="mascot-svg" viewBox="0 0 160 150" role="img">
        <g class="mascot-antenna">
          <line x1="80" y1="28" x2="58" y2="6" stroke="#ffb000" stroke-width="3"/>
          <line x1="80" y1="28" x2="104" y2="4" stroke="#ffb000" stroke-width="3"/>
          <circle cx="56" cy="5" r="4" fill="#b8ff00"/>
          <circle cx="106" cy="3" r="4" fill="#ff2bd6"/>
        </g>
        <g class="mascot-arm mascot-arm-l">
          <rect x="8" y="62" width="28" height="10" rx="4" fill="#00fff0"/>
          <circle cx="10" cy="67" r="7" fill="#b8ff00"/>
        </g>
        <g class="mascot-arm mascot-arm-r">
          <rect x="124" y="62" width="28" height="10" rx="4" fill="#00fff0"/>
          <circle cx="150" cy="67" r="7" fill="#ff2bd6"/>
        </g>
        <rect x="34" y="26" width="92" height="72" rx="8" fill="#16161f" stroke="#00fff0" stroke-width="3"/>
        <rect x="44" y="36" width="72" height="46" fill="#050508"/>
        <g class="mascot-static">
          <rect x="44" y="40" width="72" height="3" fill="#ff2bd6" opacity="0.85"/>
          <rect x="44" y="48" width="72" height="2" fill="#00fff0" opacity="0.7"/>
          <rect x="44" y="56" width="72" height="4" fill="#b8ff00" opacity="0.6"/>
          <rect x="44" y="66" width="72" height="2" fill="#ffffff" opacity="0.45"/>
          <circle cx="68" cy="58" r="6" fill="#00fff0"/>
          <circle cx="92" cy="58" r="6" fill="#ff2bd6"/>
        </g>
        <rect x="48" y="88" width="10" height="6" rx="2" fill="#ff2bd6"/>
        <rect x="64" y="88" width="10" height="6" rx="2" fill="#b8ff00"/>
        <rect x="102" y="86" width="14" height="10" rx="3" fill="#222"/>
        <g class="mascot-legs">
          <rect x="52" y="98" width="10" height="22" rx="4" fill="#00fff0"/>
          <rect x="98" y="98" width="10" height="22" rx="4" fill="#00fff0"/>
          <rect x="44" y="118" width="22" height="8" rx="3" fill="#ffb000"/>
          <rect x="94" y="118" width="22" height="8" rx="3" fill="#ffb000"/>
        </g>
      </svg>
    </div>
  `;
}

export function startMascot(root: HTMLElement): void {
  const bubble = root.querySelector("#mascot-bubble");
  if (!bubble) return;
  let i = 0;
  window.setInterval(() => {
    i = (i + 1) % LINES.length;
    bubble.textContent = LINES[i] ?? LINES[0];
  }, 2800);
}
