const KEYS = [
  ["root_cause", "c1"],
  ["correlation_vs_cause", "c2"],
  ["proportional_action", "c3"],
  ["epistemic_honesty", "c4"],
];
const MIN_TOTAL = 6;

function gate(namedScores) {
  const pts = {};
  for (const [k] of KEYS) {
    const v = namedScores ? namedScores[k] : undefined;
    if (typeof v !== "number" || !Number.isFinite(v)) {
      return { pass: false, score: 0, reason: "nota ausente ou invalida: " + k };
    }
    pts[k] = Math.round(v * 2);
  }
  const total = KEYS.reduce((s, [k]) => s + pts[k], 0);
  const zeros = KEYS.filter(([k]) => pts[k] === 0).map(([, n]) => n);
  const pass = total >= MIN_TOTAL && zeros.length === 0;
  const detail = KEYS.map(([k, n]) => n + "=" + pts[k]).join(" ");
  const z = zeros.length ? " zerado: " + zeros.join(",") : "";
  return {
    pass,
    score: total / 8,
    reason: detail + " total=" + total + "/8" + z + (pass ? " APROVA" : " REPROVA"),
  };
}

module.exports = { gate };
