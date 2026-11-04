// Pure, DOM-free logic for the Height → Money Compensator.
// index.html loads app.mjs, which imports this module; tests/ cover it.

export const PER_INCH = 28000;   // meme-tier $/inch
export const BAR_MAX = 1200000;  // income that fills the progress bar

export function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

export function fmt(n) {
  return "$" + Math.round(n).toLocaleString("en-US");
}

export function toInches(feet, inches) {
  return (+feet * 12) + +inches;
}

export function fmtHeight(inches) {
  const ft = Math.floor(inches / 12);
  const inchesRemaining = inches % 12;
  return ft + "\u2032" + inchesRemaining + "\u2033";
}

function verdictFor(deficit, extra, required) {
  if (deficit === 0) return {
    verdict: "Congratulations. You may now talk about the weather like a normal person.",
    emoji: "\ud83d\ude0e\ud83d\udc4d",
  };
  if (extra === 0) return {
    verdict: "Money can\u2019t buy height. But at least you\u2019re rich.",
    emoji: "\ud83d\udcb0\ud83d\udc4c",
  };
  if (required < 100000) return {
    verdict: "Mild inconvenience. A slightly nicer apartment might do it.",
    emoji: "\ud83e\udd37",
  };
  if (required < 250000) return {
    verdict: "You\u2019re in the \u2018nice car + good shoes\u2019 zone.",
    emoji: "\ud83d\ude97\ud83d\udc5f",
  };
  if (required < 500000) return {
    verdict: "Time to start a LinkedIn that screams \u2018provider\u2019.",
    emoji: "\ud83d\udcbc\ud83d\udcc8",
  };
  return {
    verdict: "Only yacht money can save you now. Or move to a country that uses cm.",
    emoji: "\ud83d\udea1\ud83d\ude2d",
  };
}

export function jokesFor(extra) {
  return [
    "Women\u2019s eyes have a built-in currency converter. Science is still catching up.",
    "Remember: every inch is a down payment on a future argument about the thermostat.",
    "Pro tip: standing on a wallet only works if the wallet is thick enough.",
    "This calculator assumes linear preference. Reality is more like a step function at 6\u20320\u2033.",
    "If the number scares you, just tell people you\u2019re 6\u20320\u2033 in Europe.",
    "The real flex is being happy at your actual height. But that\u2019s less funny.",
    extra === 0
      ? "Congratulations, you\u2019re rich enough. Too bad that doesn\u2019t add inches."
      : "Academic researchers proved short = expensive. The internet just put a price on it.",
  ];
}

/**
 * @param {{heightInches:number, targetInches:number, base:number}} input
 * @returns everything the page renders (except the randomly chosen joke)
 */
export function compute({ heightInches: h, targetInches: t, base }) {
  const deficit = Math.max(0, t - h);
  const required = deficit * PER_INCH;
  const extra = Math.max(0, required - base);
  const total = Math.max(base, required);

  const extraText = deficit === 0
    ? "You\u2019re already at or above target. Keep the money."
    : extra === 0
      ? "You already earn " + fmt(base) + ". Formula satisfied. Still short though."
      : "That\u2019s " + fmt(extra) + " extra on top of your current " + fmt(base);

  const { verdict, emoji } = verdictFor(deficit, extra, required);
  const barPct = Math.min(100, (required / BAR_MAX) * 100);

  const rows = [
    ["Your height", fmtHeight(h) + " (" + h + " in)"],
    ["Target height", fmtHeight(t) + " (" + t + " in)"],
    ["Height deficit", deficit + " inch" + (deficit !== 1 ? "es" : "")],
    ["Per-inch rate", "$" + PER_INCH / 1000 + "k/inch (internet meme)"],
    ["Formula requires", fmt(required)],
  ];
  if (extra > 0) {
    rows.push(["You currently earn", fmt(base)]);
    rows.push(["Extra needed", fmt(extra)]);
  } else if (deficit > 0) {
    rows.push(["You currently earn", fmt(base)]);
    rows.push(["Status", "Already covered \u2714\ufe0f"]);
  }

  return {
    deficit, required, extra, total,
    totalText: fmt(total), extraText, verdict, emoji, barPct, rows,
    jokes: jokesFor(extra),
  };
}
