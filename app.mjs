// DOM wiring for the calculator. All math/text lives in height-core.mjs.
import { clamp, compute, toInches } from './height-core.mjs';

const $ = id => document.getElementById(id);

function bindRange(rangeId, numId) {
  const r = $(rangeId), n = $(numId);
  const min = +r.min, max = +r.max, step = +r.step || 1;
  r.oninput = () => { n.value = r.value; calc(); };
  n.onchange = n.onblur = () => {
    let v = +n.value;
    if (isNaN(v)) v = +r.value;
    v = clamp(v, min, max);
    v = Math.round(v / step) * step;
    n.value = v; r.value = v; calc();
  };
}

function buildRow(label, value) {
  const row = document.createElement("div");
  row.className = "row";
  const s = document.createElement("span");
  s.textContent = label;
  const b = document.createElement("strong");
  b.textContent = value;
  row.appendChild(s);
  row.appendChild(b);
  return row;
}

function calc() {
  const res = compute({
    heightInches: toInches($("hFt").value, $("hIn").value),
    targetInches: toInches($("tFt").value, $("tIn").value),
    base: +$("base").value,
  });

  $("total").textContent = res.totalText;
  $("extra").textContent = res.extraText;
  $("verdict").textContent = res.verdict;
  $("emoji").textContent = res.emoji;
  $("fill").style.width = res.barPct + "%";

  const bd = $("breakdown");
  bd.textContent = "";
  for (const [label, value] of res.rows) bd.appendChild(buildRow(label, value));

  $("joke").textContent = res.jokes[Math.floor(Math.random() * res.jokes.length)];
}

bindRange("hFt", "hFtVal");
bindRange("hIn", "hInVal");
bindRange("tFt", "tFtVal");
bindRange("tIn", "tInVal");
bindRange("base", "baseVal");
calc();

// Offline support: cache the site so it works with no connection after one visit.
// Skipped inside a native app shell (no service workers there).
if ('serviceWorker' in navigator && window.isSecureContext && !window.Capacitor) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}
