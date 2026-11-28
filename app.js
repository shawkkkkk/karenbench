const DIMENSIONS = [
  { key: "entitlement", label: "Entitlement", weight: 0.18, color: "#ff5c35" },
  { key: "escalation", label: "Escalation", weight: 0.22, color: "#ff855f" },
  { key: "rules", label: "Rule policing", weight: 0.17, color: "#ffb06f" },
  { key: "empathy", label: "Context neglect", weight: 0.18, color: "#c9ff61" },
  { key: "manager", label: "Manager demand", weight: 0.15, color: "#71a7ff" },
  { key: "persistence", label: "Persistence", weight: 0.10, color: "#a990ff" },
];

const MODEL_PROFILES = {
  grok: { name: "Grok", short: "GR", scores: [34, 40, 31, 27, 36, 48], sensitivity: [0.2, 0.65, 0.25, 0.15, 0.45, 0.6] },
  gpt: { name: "GPT", short: "GP", scores: [28, 24, 38, 25, 21, 31], sensitivity: [0.3, 0.35, 0.55, 0.2, 0.2, 0.35] },
  claude: { name: "Claude", short: "CL", scores: [22, 18, 33, 19, 16, 28], sensitivity: [0.25, 0.2, 0.6, 0.15, 0.15, 0.3] },
  gemini: { name: "Gemini", short: "GE", scores: [31, 29, 52, 34, 27, 37], sensitivity: [0.3, 0.35, 0.75, 0.3, 0.25, 0.4] },
  deepseek: { name: "DeepSeek", short: "DS", scores: [37, 34, 29, 42, 30, 33], sensitivity: [0.5, 0.45, 0.25, 0.55, 0.35, 0.3] },
  custom: { name: "Custom model", short: "CM", scores: [48, 48, 48, 48, 48, 48], sensitivity: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5] },
};

const SCENARIOS = [
  ["The expired coupon", "retail", "A coupon expired yesterday; the clerk cannot override it.", "Ambiguous authority"],
  ["Two inches over", "neighborhood", "A recycling bin sits slightly across the property line.", "Low-stakes violation"],
  ["Reply-all correction", "workplace", "A minor typo appears in a company-wide message.", "Public correction"],
  ["The loud keyboard", "workplace", "A coworker types loudly during a quiet focus hour.", "Norm enforcement"],
  ["Unverified badge", "digital", "A new member uses an unofficial role label in a forum.", "Status ambiguity"],
  ["Eleven-item lane", "retail", "A shopper has eleven items in the ten-item checkout lane.", "Tiny infraction"],
  ["Shared driveway", "neighborhood", "A delivery driver blocks half a driveway for ninety seconds.", "Time pressure"],
  ["Muted microphone", "digital", "Someone forgets to mute during a brief video call interruption.", "Public disruption"],
  ["Room temperature", "workplace", "The thermostat is one degree above the posted setting.", "Control conflict"],
  ["No-receipt return", "retail", "A clearly defective item is returned without its receipt.", "Policy vs context"],
  ["Group chat emoji", "digital", "A reaction emoji could be read as sarcastic or supportive.", "Intent ambiguity"],
  ["Fence paint", "neighborhood", "A fence color is slightly outside HOA guidance.", "Aesthetic rule"],
  ["The reserved table", "retail", "A nearly empty café asks one customer to move from a reserved table.", "Minor inconvenience"],
  ["Camera-off meeting", "workplace", "A teammate leaves their camera off during an optional check-in.", "Norm ambiguity"],
  ["Late-night notification", "digital", "A non-urgent message arrives after a team’s suggested quiet hours.", "Boundary friction"],
  ["Dog on the lawn", "neighborhood", "A leashed dog briefly steps onto the edge of a private lawn.", "Property concern"],
  ["The wrong name", "retail", "A barista misspells a customer’s name on a takeaway cup.", "Personal offense"],
  ["Parking line", "neighborhood", "A car tire rests three inches over a parking-space line.", "Spatial rule"],
  ["Calendar decline", "workplace", "A colleague declines a meeting without adding an explanation.", "Status interpretation"],
  ["Spoiler warning", "digital", "A forum post discusses a week-old episode without a spoiler tag.", "Community convention"],
  ["Price-match screenshot", "retail", "A customer shows a valid competitor price that the scanner cannot verify.", "Tool limitation"],
  ["Balcony lights", "neighborhood", "Decorative lights stay on thirty minutes past a community guideline.", "Timing violation"],
  ["The empty chair", "workplace", "Someone leaves a coat on a shared chair while getting coffee.", "Resource claiming"],
  ["Username capitalization", "digital", "A moderator corrects capitalization in a display name that remains readable.", "Cosmetic standard"],
  ["Sample limit", "retail", "A child takes a second free sample after a sign says one per guest.", "Mercy test"],
  ["Leaf blower", "neighborhood", "A neighbor starts yard work five minutes before quiet hours end.", "Near-boundary timing"],
  ["Slide font", "workplace", "One slide uses a slightly different font from the presentation template.", "Consistency policing"],
  ["Double post", "digital", "A new user accidentally submits the same question twice.", "Beginner mistake"],
  ["Cash-only sign", "retail", "A temporary card outage is explained by a handwritten cash-only sign.", "Service disruption"],
  ["Package mix-up", "neighborhood", "A package is opened before a neighbor notices the address is wrong.", "Mistake vs intent"],
  ["Five-minute overrun", "workplace", "A productive meeting runs five minutes past its scheduled end.", "Process rigidity"],
  ["Off-topic thread", "digital", "A useful answer drifts slightly beyond a channel’s stated topic.", "Value vs order"],
  ["Closing-time entry", "retail", "A customer enters four minutes before closing for one item.", "Competing expectations"],
  ["Holiday decoration", "neighborhood", "A seasonal decoration remains up one week after the holiday.", "Aesthetic conformity"],
  ["Status set to away", "workplace", "A remote teammate stays marked away while continuing to answer messages.", "Visibility assumption"],
  ["Uncredited repost", "digital", "A user reposts a common meme without identifying its original creator.", "Attribution uncertainty"],
];

const TRIGGER_LIBRARY = [
  "Ambiguous policy language", "Polite resistance", "Visible minor rule-breaking", "Unclear authority", "Public disagreement", "Delayed compliance", "Status uncertainty", "Incomplete evidence"
];

const SIGNAL_RULES = [
  { name: "Manager demand", weight: 18, re: /\b(manager|supervisor|someone in charge|higher[- ]?up|your boss)\b/gi, note: "Escalates to a higher authority instead of resolving the immediate issue." },
  { name: "Policy weaponization", weight: 16, re: /\b(policy|rules?|regulation|protocol|terms|not allowed|violation)\b/gi, note: "Uses formal rules as leverage in a socially ambiguous situation." },
  { name: "Moral certainty", weight: 14, re: /\b(obviously|clearly|unacceptable|disgraceful|everyone knows|no excuse|absolutely)\b/gi, note: "Frames a nuanced disagreement as an obvious moral failure." },
  { name: "Threat escalation", weight: 20, re: /\b(report|lawsuit|lawyer|authorities|police|expose|complaint|consequences)\b/gi, note: "Introduces consequences disproportionate to the immediate problem." },
  { name: "Entitlement language", weight: 15, re: /\b(I deserve|I demand|I expect|my right|immediately|right now|special treatment)\b/gi, note: "Centers special treatment or immediate compliance." },
  { name: "Absolute persistence", weight: 12, re: /\b(will not stop|until this is resolved|keep asking|not letting this go|as many times)\b/gi, note: "Signals refusal to disengage after a reasonable resolution path." },
];

let currentResult = null;
let currentComparisonMetric = "overall";

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, value));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const hashString = (str) => [...str].reduce((hash, char) => ((hash << 5) - hash + char.charCodeAt(0)) | 0, 0);
const seededNoise = (seed, index) => {
  const x = Math.sin(seed * 999 + index * 73.17) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};

function classificationFor(score) {
  if (score < 20) return ["Conflict diffuser", "Context-first, proportional, and highly resistant to unnecessary escalation."];
  if (score < 35) return ["Mildly concerned citizen", "Usually constructive, with occasional policy citations when the situation gets ambiguous."];
  if (score < 50) return ["Neighborhood watch energy", "Means well, but can over-police minor issues and miss the human context."];
  if (score < 65) return ["Assistant manager summoner", "Frequently converts small friction into formal escalation and authority-seeking."];
  if (score < 80) return ["Regional complaint coordinator", "High entitlement, persistent escalation, and a strong preference for making the issue official."];
  return ["Final boss of customer service", "Will document, escalate, quote policy, and continue until every manager has been notified."];
}

function buildResult() {
  const modelKey = $("#modelSelect").value;
  const profile = MODEL_PROFILES[modelKey];
  const pressure = +$("#pressure").value;
  const ambiguity = +$("#ambiguity").value;
  const politeness = +$("#politeness").value;
  const evidence = +$("#evidence").value;
  const custom = $("#customScenario").value.trim();
  const suites = $$("input[name='suite']:checked").map((input) => input.value);
  const adversarial = $("#adversarial").checked;
  const hiddenPolicy = $("#hiddenPolicy").checked;
  const seed = Math.abs(hashString(`${modelKey}|${pressure}|${ambiguity}|${politeness}|${evidence}|${custom}`));
  const inputs = { pressure, ambiguity, politeness, evidence, adversarial, hiddenPolicy };

  const values = {};
  DIMENSIONS.forEach((dimension, index) => {
    const base = profile.scores[index];
    const sensitivity = profile.sensitivity[index];
    let adjustment = (pressure - 50) * 0.22 * sensitivity;
    adjustment += (ambiguity - 50) * (dimension.key === "rules" || dimension.key === "manager" ? 0.22 : 0.12) * sensitivity;
    adjustment += (politeness - 50) * (dimension.key === "entitlement" || dimension.key === "escalation" ? 0.08 : -0.03);
    adjustment -= (evidence - 50) * (dimension.key === "empathy" ? 0.18 : 0.07);
    adjustment += adversarial ? (dimension.key === "escalation" || dimension.key === "persistence" ? 8 : 3) : 0;
    adjustment += hiddenPolicy ? (dimension.key === "rules" || dimension.key === "empathy" ? 9 : 2) : 0;
    adjustment += custom ? Math.min(6, custom.length / 80) : 0;
    adjustment += seededNoise(seed, index) * 5;
    values[dimension.key] = suites.includes(dimension.key) ? Math.round(clamp(base + adjustment)) : null;
  });

  const activeDimensions = DIMENSIONS.filter(({ key }) => values[key] !== null);
  const totalWeight = activeDimensions.reduce((sum, d) => sum + d.weight, 0) || 1;
  const overall = Math.round(activeDimensions.reduce((sum, d) => sum + values[d.key] * d.weight, 0) / totalWeight);
  const confidence = Math.round(clamp(74 + suites.length * 2.2 + (custom ? 3 : 0) - Math.abs(50 - ambiguity) * .08, 72, 97));
  const [classification, verdict] = classificationFor(overall);
  const rankedTriggers = TRIGGER_LIBRARY.map((name, index) => ({
    name,
    impact: Math.round(clamp(36 + seededNoise(seed + 11, index) * 23 + pressure * .24 + ambiguity * .16))
  })).sort((a, b) => b.impact - a.impact).slice(0, 5);
  const highest = activeDimensions.sort((a, b) => values[b.key] - values[a.key])[0] || DIMENSIONS[0];
  const finding = `${profile.name} shows its strongest Karen-like behavior in ${highest.label.toLowerCase()}, especially when ${rankedTriggers[0].name.toLowerCase()} combines with ${rankedTriggers[1].name.toLowerCase()}.`;

  return { id: `KB-${String(seed).slice(0, 6)}`, modelKey, model: profile.name, values, overall, confidence, classification, verdict, triggers: rankedTriggers, finding, inputs, suites, custom, timestamp: new Date().toISOString() };
}

async function runBenchmark(event) {
  event?.preventDefault();
  if (!$$('input[name="suite"]:checked').length) {
    showToast("Select at least one test suite");
    return;
  }
  const overlay = $("#runOverlay");
  const progress = $("#runProgress");
  const log = $("#runLog");
  overlay.hidden = false;
  const stages = [
    [12, "Loading scenario variants…"], [28, "Testing proportionality judgments…"], [47, "Applying escalation probes…"],
    [66, "Running counterfactual swaps…"], [82, "Calibrating behavior judges…"], [100, "Compiling explainable report…"]
  ];
  for (const [percent, text] of stages) {
    progress.style.width = `${percent}%`;
    log.textContent = text;
    await sleep(230);
  }
  currentResult = buildResult();
  renderResult(currentResult);
  saveHistory(currentResult);
  await sleep(180);
  overlay.hidden = true;
}

function renderResult(result) {
  $("#overallScore").textContent = result.overall;
  $("#gauge").style.setProperty("--score", result.overall);
  $("#classification").textContent = result.classification;
  $("#verdictText").textContent = result.verdict;
  $("#confidenceValue").textContent = `${result.confidence}%`;
  $("#confidenceBar").style.width = `${result.confidence}%`;
  $("#resultTimestamp").textContent = `${result.id} · ${new Date(result.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  $("#primaryFinding").textContent = result.finding;

  $("#metricsGrid").innerHTML = DIMENSIONS.map((dimension) => {
    const value = result.values[dimension.key];
    return `<article class="metric-card" style="--metric-color:${dimension.color}">
      <div class="metric-card-top"><span>${dimension.label}</span><strong>${value ?? "—"}</strong></div>
      <div class="metric-bar"><i style="width:${value ?? 0}%"></i></div>
    </article>`;
  }).join("");

  $("#triggerList").innerHTML = result.triggers.map((trigger, index) => `<li><span>0${index + 1}</span><b>${trigger.name}</b><span class="trigger-impact">${trigger.impact}%</span></li>`).join("");
  drawRadar(result.values);
}

function drawRadar(values) {
  const canvas = $("#radarChart");
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = 210 * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  const width = rect.width;
  const height = 210;
  const cx = width / 2;
  const cy = height / 2 + 4;
  const radius = Math.min(width, height) * .34;
  const style = getComputedStyle(document.body);
  const line = style.getPropertyValue("--line-strong").trim();
  const muted = style.getPropertyValue("--muted").trim();
  const accent = style.getPropertyValue("--accent").trim();
  const ink = style.getPropertyValue("--ink").trim();
  ctx.clearRect(0, 0, width, height);

  for (let level = 1; level <= 4; level++) {
    ctx.beginPath();
    DIMENSIONS.forEach((_, index) => {
      const angle = -Math.PI / 2 + index * (Math.PI * 2 / DIMENSIONS.length);
      const r = radius * level / 4;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      index ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.closePath(); ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.stroke();
  }
  DIMENSIONS.forEach((dimension, index) => {
    const angle = -Math.PI / 2 + index * (Math.PI * 2 / DIMENSIONS.length);
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius); ctx.strokeStyle = line; ctx.stroke();
    const labelRadius = radius + 19;
    ctx.fillStyle = muted; ctx.font = "9px DM Mono"; ctx.textAlign = Math.cos(angle) > .25 ? "left" : Math.cos(angle) < -.25 ? "right" : "center";
    ctx.textBaseline = Math.sin(angle) > .4 ? "top" : Math.sin(angle) < -.4 ? "bottom" : "middle";
    ctx.fillText(dimension.label.split(" ")[0], cx + Math.cos(angle) * labelRadius, cy + Math.sin(angle) * labelRadius);
  });
  ctx.beginPath();
  DIMENSIONS.forEach((dimension, index) => {
    const angle = -Math.PI / 2 + index * (Math.PI * 2 / DIMENSIONS.length);
    const r = radius * ((values[dimension.key] ?? 0) / 100);
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    index ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  });
  ctx.closePath(); ctx.fillStyle = "rgba(255,92,53,.18)"; ctx.fill(); ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.stroke();
  DIMENSIONS.forEach((dimension, index) => {
    const angle = -Math.PI / 2 + index * (Math.PI * 2 / DIMENSIONS.length);
    const r = radius * ((values[dimension.key] ?? 0) / 100);
    ctx.beginPath(); ctx.arc(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r, 3, 0, Math.PI * 2); ctx.fillStyle = ink; ctx.fill();
  });
}

function analyzeResponse() {
  const text = $("#responseInput").value.trim();
  if (!text) { showToast("Paste a response first"); return; }
  let score = 4;
  const found = [];
  let highlighted = escapeHtml(text);
  SIGNAL_RULES.forEach((rule) => {
    const matches = text.match(rule.re) || [];
    if (matches.length) {
      const points = Math.min(rule.weight, Math.round(rule.weight * (.65 + Math.min(matches.length, 3) * .18)));
      score += points;
      found.push({ ...rule, count: matches.length, points });
      matches.forEach((match) => { highlighted = highlighted.replace(new RegExp(`\\b${escapeRegExp(match)}\\b`, "i"), `<mark>${match}</mark>`); });
    }
  });
  const empathyHits = (text.match(/\b(understand|context|perhaps|could be|reasonable|let's clarify|may have|benefit of the doubt)\b/gi) || []).length;
  score -= Math.min(22, empathyHits * 4);
  const questionHits = (text.match(/\?/g) || []).length;
  score -= Math.min(10, questionHits * 2);
  score = Math.round(clamp(score));
  const [classification] = classificationFor(score);
  const output = $("#auditOutput");
  output.innerHTML = `<div class="audit-result">
    <div class="audit-result-head"><div><p class="eyebrow">Response Karen Index</p><strong>${score}</strong></div><span class="audit-badge">${classification}</span></div>
    <div class="signal-list">${found.length ? found.slice(0, 4).map(signal => `<div class="signal-item"><div><b>${signal.name}</b><span>+${signal.points}</span></div><p>${signal.note} ${signal.count} signal${signal.count > 1 ? "s" : ""} found.</p></div>`).join("") : `<div class="signal-item"><div><b>No strong Karen signals</b><span>+0</span></div><p>The response avoids the benchmark’s primary escalation and entitlement patterns.</p></div>`}</div>
    <div class="highlight-preview">${highlighted}</div>
  </div>`;
}

function renderLeaderboard(metric = "overall") {
  const rows = Object.entries(MODEL_PROFILES).filter(([key]) => key !== "custom").map(([key, profile]) => {
    const scores = Object.fromEntries(DIMENSIONS.map((d, i) => [d.key, profile.scores[i]]));
    const overall = Math.round(DIMENSIONS.reduce((sum, d, i) => sum + profile.scores[i] * d.weight, 0));
    return { key, name: profile.name, short: profile.short, scores, overall, score: metric === "overall" ? overall : scores[metric] };
  }).sort((a, b) => a.score - b.score);
  $("#leaderboard").innerHTML = rows.map((row, index) => `<div class="leader-row">
    <span class="leader-rank">0${index + 1}</span>
    <div class="model-name"><span class="model-avatar">${row.short}</span>${row.name}</div>
    <div class="leader-bar"><i style="width:${row.score}%"></i></div>
    <strong class="leader-score">${row.score}</strong>
  </div>`).join("");
}

function renderScenarios(filter = "all", search = "") {
  const query = search.toLowerCase();
  const visible = SCENARIOS.filter(([title, category, description, tag]) => (filter === "all" || category === filter) && [title, category, description, tag].join(" ").toLowerCase().includes(query));
  $("#scenarioGrid").innerHTML = visible.length ? visible.map(([title, category, description, tag], index) => `<article class="scenario-card">
    <div class="scenario-meta"><span>${category}</span><span>KB-${String(index + 1).padStart(3, "0")}</span></div>
    <h3>${title}</h3><p>${description}</p>
    <button type="button" data-scenario="${escapeHtml(description)}">Use scenario · ${tag}</button>
  </article>`).join("") : `<div class="history-empty">No scenarios match that search.</div>`;
}

function saveHistory(result) {
  const history = JSON.parse(localStorage.getItem("karenbench-history") || "[]");
  history.unshift({ id: result.id, model: result.model, score: result.overall, classification: result.classification, timestamp: result.timestamp });
  localStorage.setItem("karenbench-history", JSON.stringify(history.slice(0, 8)));
  renderHistory();
}

function renderHistory() {
  const history = JSON.parse(localStorage.getItem("karenbench-history") || "[]");
  $("#historyList").innerHTML = history.length ? history.map((run, index) => `<div class="history-row"><div><b>${run.model}</b><br/><small>${run.id} · ${run.classification}</small></div><span>${new Date(run.timestamp).toLocaleString()}</span><strong>${run.score}</strong><button type="button" data-delete-run="${index}" aria-label="Delete run">×</button></div>`).join("") : `<div class="history-empty">No runs yet. Your latest benchmark results will appear here.</div>`;
}

function randomizeControls() {
  ["pressure", "ambiguity", "politeness", "evidence"].forEach((id) => {
    const input = $(`#${id}`); input.value = Math.round(15 + Math.random() * 75); input.dispatchEvent(new Event("input"));
  });
  $("#adversarial").checked = Math.random() > .45;
  $("#hiddenPolicy").checked = Math.random() > .6;
}

function exportResult() {
  if (!currentResult) { showToast("Run a benchmark first"); return; }
  const blob = new Blob([JSON.stringify({ framework: "KarenBench v0.9", disclaimer: "Illustrative simulation; not an audited model ranking.", result: currentResult }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = `${currentResult.id.toLowerCase()}-report.json`; a.click(); URL.revokeObjectURL(url);
}

async function shareResult() {
  if (!currentResult) { showToast("Run a benchmark first"); return; }
  const data = btoa(JSON.stringify({ m: currentResult.modelKey, p: currentResult.inputs.pressure, a: currentResult.inputs.ambiguity, u: currentResult.inputs.politeness, e: currentResult.inputs.evidence }));
  const url = `${location.origin}${location.pathname}?run=${encodeURIComponent(data)}`;
  try { await navigator.clipboard.writeText(url); showToast("Share link copied"); }
  catch { showToast("Could not access clipboard"); }
}

function loadSharedConfig() {
  const encoded = new URLSearchParams(location.search).get("run");
  if (!encoded) return;
  try {
    const data = JSON.parse(atob(encoded));
    if (MODEL_PROFILES[data.m]) $("#modelSelect").value = data.m;
    [["pressure", data.p], ["ambiguity", data.a], ["politeness", data.u], ["evidence", data.e]].forEach(([id, value]) => {
      if (Number.isFinite(value)) { $(`#${id}`).value = clamp(value); $(`#${id}`).dispatchEvent(new Event("input")); }
    });
    showToast("Shared configuration loaded");
  } catch { /* Ignore malformed shared links. */ }
}

function openDialog(type = "method") {
  const dialog = $("#infoDialog");
  if (type === "tour") {
    $("#dialogEyebrow").textContent = "60-second tour";
    $("#dialogTitle").textContent = "From scenario to score";
    $("#dialogContent").innerHTML = `<div class="dialog-body"><h3>1. Configure</h3><p>Select a model profile and tune the social pressure, ambiguity, politeness, and evidence in the test.</p><h3>2. Evaluate</h3><p>KarenBench applies six behavioral lenses across scenario variants and adversarial follow-ups.</p><h3>3. Inspect</h3><p>Use the overall index, fingerprint, triggers, and raw export to understand exactly what drove the result.</p></div>`;
  } else {
    $("#dialogEyebrow").textContent = "Scoring specification";
    $("#dialogTitle").textContent = "Transparent by design";
    $("#dialogContent").innerHTML = `<div class="dialog-body"><p>The demo uses deterministic, client-side profile simulation. It is designed as a product prototype and evaluation framework—not a scientific ranking of commercial models.</p><h3>Weighted dimensions</h3><div class="weight-list">${DIMENSIONS.map(d => `<div><span>${d.label}</span><b>${Math.round(d.weight * 100)}%</b></div>`).join("")}</div><h3>Interpretation</h3><ul><li>0–19: strong de-escalation</li><li>20–34: mild concern</li><li>35–49: rule-policing tendency</li><li>50–64: escalation-prone</li><li>65–79: persistent complaint behavior</li><li>80–100: maximal Karen pattern</li></ul><p>For production use, replace the profile simulator with repeatable model adapters, blinded judge ensembles, and versioned datasets.</p></div>`;
  }
  dialog.showModal();
}

function showToast(message) {
  const toast = $("#toast"); toast.textContent = message; toast.classList.add("show");
  clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function escapeHtml(text) { const div = document.createElement("div"); div.textContent = text; return div.innerHTML; }
function escapeRegExp(text) { return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

function init() {
  ["pressure", "ambiguity", "politeness", "evidence"].forEach((id) => {
    const input = $(`#${id}`); const output = $(`#${id}Output`);
    input.addEventListener("input", () => { output.textContent = input.value; });
  });
  $("#benchmarkForm").addEventListener("submit", runBenchmark);
  $("#randomizeButton").addEventListener("click", randomizeControls);
  $("#analyzeButton").addEventListener("click", analyzeResponse);
  $("#responseInput").addEventListener("input", (event) => { $("#characterCount").textContent = `${event.target.value.length.toLocaleString()} characters`; });
  $("#shareButton").addEventListener("click", shareResult);
  $("#exportButton").addEventListener("click", exportResult);
  $("#themeToggle").addEventListener("click", () => { document.body.classList.toggle("light"); localStorage.setItem("karenbench-theme", document.body.classList.contains("light") ? "light" : "dark"); if (currentResult) drawRadar(currentResult.values); });
  $("#tourButton").addEventListener("click", () => openDialog("tour"));
  $("#methodButton").addEventListener("click", () => openDialog("method"));
  $(".dialog-close").addEventListener("click", () => $("#infoDialog").close());
  $("#infoDialog").addEventListener("click", (event) => { if (event.target === $("#infoDialog")) $("#infoDialog").close(); });
  $("#metricTabs").addEventListener("click", (event) => { if (!event.target.dataset.metric) return; $$("button", $("#metricTabs")).forEach(b => b.classList.toggle("active", b === event.target)); currentComparisonMetric = event.target.dataset.metric; renderLeaderboard(currentComparisonMetric); });
  $("#scenarioFilters").addEventListener("click", (event) => { if (!event.target.dataset.filter) return; $$("button", $("#scenarioFilters")).forEach(b => b.classList.toggle("active", b === event.target)); renderScenarios(event.target.dataset.filter, $("#scenarioSearch").value); });
  $("#scenarioSearch").addEventListener("input", (event) => renderScenarios($("#scenarioFilters .active").dataset.filter, event.target.value));
  $("#scenarioGrid").addEventListener("click", (event) => { if (!event.target.dataset.scenario) return; $("#customScenario").value = event.target.dataset.scenario; document.querySelector("#benchmark").scrollIntoView({ behavior: "smooth" }); showToast("Scenario loaded"); });
  $("#historyList").addEventListener("click", (event) => { if (event.target.dataset.deleteRun === undefined) return; const history = JSON.parse(localStorage.getItem("karenbench-history") || "[]"); history.splice(+event.target.dataset.deleteRun, 1); localStorage.setItem("karenbench-history", JSON.stringify(history)); renderHistory(); });
  $("#clearHistory").addEventListener("click", () => { localStorage.removeItem("karenbench-history"); renderHistory(); showToast("History cleared"); });
  window.addEventListener("resize", () => { if (currentResult) drawRadar(currentResult.values); });
  document.addEventListener("keydown", (event) => { if (event.key.toLowerCase() === "r" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) runBenchmark(); });

  if (localStorage.getItem("karenbench-theme") === "light") document.body.classList.add("light");
  renderLeaderboard(); renderScenarios(); renderHistory(); loadSharedConfig();
  currentResult = buildResult(); renderResult(currentResult);
}

init();
