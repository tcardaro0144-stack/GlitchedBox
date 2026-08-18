import "./styles.css";
import { boot } from "./app";

const bootEl = document.querySelector("#boot");
const appEl = document.querySelector<HTMLElement>("#app");

try {
  if (!appEl) throw new Error("Missing #app");
  boot(appEl);
  appEl.hidden = false;
  bootEl?.remove();
} catch (error) {
  if (bootEl) {
    bootEl.innerHTML = `<p class="boot-line">TUBE FAILURE</p><p class="boot-line">${
      error instanceof Error ? error.message : "unknown fault"
    }</p>`;
  }
  throw error;
}
