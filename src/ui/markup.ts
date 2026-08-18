import { EFFECT_DEFS } from "../engine/effects";
import { mascotMarkup } from "./mascot";

export function appMarkup(): string {
  const sliders = EFFECT_DEFS.map(
    (def) => `
      <div class="fader" data-effect="${def.id}">
        <div class="fader-head">
          <span class="fader-label">${def.label}</span>
          <span class="fader-nudge">
            <button type="button" data-nudge="${def.id}" data-dir="-1" aria-label="Decrease ${def.label}">-</button>
            <span class="fader-value" data-value="${def.id}">${def.defaultValue.toFixed(2)}</span>
            <button type="button" data-nudge="${def.id}" data-dir="1" aria-label="Increase ${def.label}">+</button>
          </span>
        </div>
        <span class="fader-hint">${def.hint}</span>
        <input
          id="slider-${def.id}"
          type="range"
          min="${def.min}"
          max="${def.max}"
          step="${def.step}"
          value="${def.defaultValue}"
          data-slider="${def.id}"
          aria-label="${def.label}"
        />
        <button type="button" class="fader-meter" data-meter="${def.id}" aria-hidden="true"></button>
      </div>
    `,
  ).join("");

  return `
    <div class="crt-frame">
      <header class="titlebar">
        <div class="brand">
          <span class="brand-mark">■</span>
          <div>
            <h1>GLITCHBOX</h1>
            <p class="tag">OFFLINE SYNTH-CANVAS // CIRCUIT-BEND TOY</p>
          </div>
        </div>
        ${mascotMarkup()}
        <div class="title-status">
          <div class="led" id="lock-led"></div>
          <div>
            <p class="status-k">SIGNAL</p>
            <p class="status-v" id="signal-label">TEST CARD</p>
          </div>
          <div>
            <p class="status-k">FPS</p>
            <p class="status-v" id="fps-label">--</p>
          </div>
        </div>
      </header>

      <main class="workspace">
        <aside class="rail rail-left">
          <section class="panel drop-panel" id="drop-panel">
            <p class="panel-kicker">INPUT BUS</p>
            <div class="dropzone" id="dropzone" tabindex="0">
              <p class="drop-title">DROP IMAGE / TEXT / AUDIO</p>
              <p class="drop-sub">or click to browse · paste text with ctrl+v</p>
              <input id="file-input" type="file" accept="image/*,audio/*,.txt,.md,.nfo,.asc,.json,.csv" hidden />
            </div>
            <dl class="meta">
              <div><dt>SOURCE</dt><dd id="source-label">TEST CARD 01</dd></div>
              <div><dt>KIND</dt><dd id="kind-label">INTERNAL</dd></div>
              <div><dt>AUDIO</dt><dd id="audio-label">DRY</dd></div>
            </dl>
            <div class="btn-row">
              <button type="button" id="btn-testcard">TEST CARD</button>
              <button type="button" id="btn-audio">AUDIO ▶/❚❚</button>
            </div>
          </section>
          <section class="panel">
            <p class="panel-kicker">KEYS</p>
            <ul class="keys">
              <li><kbd>space</kbd> chaos burst</li>
              <li><kbd>r</kbd> reset sliders</li>
              <li><kbd>p</kbd> pause time</li>
              <li><kbd>s</kbd> save frame</li>
              <li><kbd>g</kbd> export gif</li>
            </ul>
          </section>
        </aside>

        <section class="stage">
          <div class="bezel" id="bezel">
            <canvas id="glitch-canvas"></canvas>
            <pre id="ascii-layer" aria-hidden="true"></pre>
            <div class="glass"></div>
          </div>
          <p class="stage-caption" id="stage-caption">HW BEND · LOCAL ONLY · ZERO ACCOUNTING</p>
        </section>

        <aside class="rail rail-right">
          <section class="panel">
            <p class="panel-kicker">BEND THE KNOBS</p>
            <div class="faders" id="faders">${sliders}</div>
            <div class="btn-row">
              <button type="button" class="danger" id="btn-chaos">CHAOS BURST</button>
              <button type="button" id="btn-reset">RESET</button>
            </div>
          </section>
          <section class="panel">
            <p class="panel-kicker">DUMP THE BUFFER</p>
            <div class="export-grid">
              <button type="button" id="btn-frame">RAW FRAME PNG</button>
              <button type="button" id="btn-wall">WALLPAPER 1080</button>
              <button type="button" id="btn-gif">GIF LOOP</button>
            </div>
            <p class="export-note" id="export-note">Exports stay on this machine.</p>
          </section>
        </aside>
      </main>

      <footer class="ticker" aria-hidden="true">
        <div class="ticker-track">
          GLITCHBOX 0.1 — DROP A FILE AND TORTURE THE SIGNAL — CRT WARP · BIT-CRUSH · NEON BLEED · SCANLINE VOMIT — NO CLOUD — NO PRESETS STORE — JUST A TOY —
          GLITCHBOX 0.1 — DROP A FILE AND TORTURE THE SIGNAL — CRT WARP · BIT-CRUSH · NEON BLEED · SCANLINE VOMIT — NO CLOUD — NO PRESETS STORE — JUST A TOY —
        </div>
      </footer>
    </div>
    <div class="drop-veil" id="drop-veil"><p>DROP IT. BEND IT.</p></div>
  `;
}
