// The pictures move while they are in view, the red hand follows the chosen line, and the trailer opens over the page.
const $ = (s, p) => (p || document).querySelector(s), $$ = (s, p) => [...(p || document).querySelectorAll(s)];
const memory = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

$$("[data-lang]").forEach(a => a.addEventListener("click", () => memory.set("lang", a.dataset.lang)));

const lines = $$(".menu a"), choose = a => lines.forEach(l => l.classList.toggle("on", l === a));
lines.forEach(a => { a.addEventListener("pointerenter", () => choose(a)); a.addEventListener("focus", () => choose(a)); });

const films = $$("video[data-loop]"), seen = new Set(), button = $("#still"), calm = matchMedia("(prefers-reduced-motion: reduce)");
let still = memory.get("still") ? memory.get("still") === "1" : calm.matches, over = false;
function run() { films.forEach(v => { if (!still && !over && seen.has(v)) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause(); }); button.textContent = still ? button.dataset.move : button.dataset.still; }
if ("IntersectionObserver" in window) { const eye = new IntersectionObserver(L => { L.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); run(); }, { rootMargin: "80px 0px" }); films.forEach(v => eye.observe(v)); } else films.forEach(v => seen.add(v));
button.addEventListener("click", () => { still = !still; memory.set("still", still ? "1" : "0"); run(); });
run();

const box = $("#trailer"), screen = $(".screen", box);
function show(e) {
  if (!box.showModal) return; e.preventDefault(); over = true; run();
  if (box.dataset.film) { const v = document.createElement("video"); v.src = box.dataset.film; v.poster = box.dataset.poster; v.controls = v.autoplay = v.playsInline = true; screen.append(v); }
  else { const f = document.createElement("iframe"); f.src = "https://www.youtube-nocookie.com/embed/" + box.dataset.youtube + "?autoplay=1&rel=0&playsinline=1"; f.title = box.getAttribute("aria-label"); f.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture"; f.allowFullscreen = true; screen.append(f); }
  box.showModal();
}
$$("[data-trailer]").forEach(b => b.addEventListener("click", show));
box.addEventListener("close", () => { screen.textContent = ""; over = false; run(); });
box.addEventListener("click", e => { if (e.target === box) box.close(); });
