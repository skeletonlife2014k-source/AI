/**
 * AetherMind — script.js
 * Main Application Logic
 * All AI responses are mocked — swap generateResponse() for a real API call
 */

// ─── State ────────────────────────────────────────────────────────────────────
const State = {
  model: "aether-2-quantum",
  mode: "reasoning",
  messages: [],
  isThinking: false,
  tokenCount: 0,
  theme: "void",
  settings: {
    streamResponse: true,
    showThoughtChain: true,
    neuralEffects: true,
    ambientSound: false,
    creativityLevel: 70,
    reasoningDepth: 5,
  },
  currentThoughtSteps: [],
  conversationCount: 0,
};

// ─── DOM Refs ─────────────────────────────────────────────────────────────────
const $ = (id) => document.getElementById(id);
const $$ = (sel) => document.querySelectorAll(sel);

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  runAwakeningSequence();
});

// ─── Awakening Animation ──────────────────────────────────────────────────────
async function runAwakeningSequence() {
  const screen = $("awakening-screen");
  const fill = screen.querySelector(".awaken-bar-fill");
  const status = screen.querySelector(".awaken-status");

  const steps = [
    [0, "Initializing consciousness substrate..."],
    [12, "Loading knowledge encodings..."],
    [25, "Calibrating reasoning pathways..."],
    [40, "Warming neural manifold..."],
    [55, "Establishing temporal awareness..."],
    [68, "Activating self-model..."],
    [80, "Synchronizing intelligence modules..."],
    [92, "Final coherence check..."],
    [100, "AetherMind awakened."],
  ];

  for (const [pct, msg] of steps) {
    fill.style.width = pct + "%";
    status.textContent = msg;
    await sleep(280 + Math.random() * 180);
  }

  await sleep(400);
  screen.classList.add("hidden");

  await sleep(100);
  $("app").classList.add("visible");

  // Boot the app
  initApp();
}

// ─── App Init ─────────────────────────────────────────────────────────────────
function initApp() {
  // Neural core
  window.neuralCore = new NeuralCore("neural-core-container");
  window.neuralCore.setState("idle");

  // Build UI
  buildModelCards();
  buildModeButtons();
  buildDomainList();
  buildMemoryViz();
  buildKnowledgeGraph();
  buildSettingsPanel();
  updateTopBarMetrics();
  setInterval(updateTopBarMetrics, 4000);

  // Events
  bindChatEvents();
  bindTabEvents();
  bindTopBarEvents();

  // Show intro
  showIntro();

  // Burst on load
  setTimeout(() => neuralCore.spawnBurst(12), 800);
  setTimeout(() => neuralCore.spawnBurst(6), 2000);
}

// ─── Build UI ─────────────────────────────────────────────────────────────────

function buildModelCards() {
  const container = $("model-list");
  if (!container) return;
  container.innerHTML = "";

  Object.entries(window.AetherData.MODELS).forEach(([id, model]) => {
    const card = document.createElement("div");
    card.className = `model-card${State.model === id ? " active" : ""}`;
    card.style.setProperty("--model-color", model.color);
    card.dataset.modelId = id;
    card.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between">
        <span class="model-name">${model.name}</span>
        <span class="badge badge-${id === "aether-omega" ? "gold" : id === "aether-2-quantum" ? "violet" : "cyan"}">${id === "aether-omega" ? "Ω" : id === "aether-2-quantum" ? "Q2" : "A1"}</span>
      </div>
      <div class="model-subtitle">${model.subtitle}</div>
      <div class="model-tags">
        <span class="model-tag">${model.tokens}</span>
        <span class="model-tag">${model.speed}</span>
      </div>
    `;
    card.addEventListener("click", () => selectModel(id));
    container.appendChild(card);
  });
}

function selectModel(id) {
  State.model = id;
  $$(".model-card").forEach((c) => c.classList.remove("active"));
  document.querySelector(`[data-model-id="${id}"]`)?.classList.add("active");
  showToast(`Switched to ${window.AetherData.MODELS[id].name}`);

  // Visual feedback
  neuralCore?.setState("awakening");
  setTimeout(() => neuralCore?.setState("idle"), 1500);
  neuralCore?.spawnBurst(10);
}

function buildModeButtons() {
  const container = $("mode-grid");
  if (!container) return;
  container.innerHTML = "";

  Object.entries(window.AetherData.MODES).forEach(([id, mode]) => {
    const btn = document.createElement("button");
    btn.className = `mode-btn${State.mode === id ? " active" : ""}`;
    btn.style.setProperty("--mode-color", mode.color);
    btn.dataset.modeId = id;
    btn.innerHTML = `
      <span class="mode-icon">${mode.icon}</span>
      <span class="mode-label">${mode.label}</span>
    `;
    btn.addEventListener("click", () => selectMode(id));
    container.appendChild(btn);
  });
}

function selectMode(id) {
  State.mode = id;
  $$(".mode-btn").forEach((b) => b.classList.remove("active"));
  document.querySelector(`[data-mode-id="${id}"]`)?.classList.add("active");

  // Flash transition
  const flash = document.createElement("div");
  flash.className = "mode-flash";
  flash.style.background = window.AetherData.MODES[id].color;
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 500);

  showToast(`Mode: ${window.AetherData.MODES[id].label}`);
  neuralCore?.spawnBurst(6);
}

function buildDomainList() {
  const container = $("domain-list");
  if (!container) return;
  container.innerHTML = "";

  window.AetherData.KNOWLEDGE_DOMAINS.forEach((d) => {
    const item = document.createElement("div");
    item.className = "domain-item";
    item.style.setProperty("--domain-color", d.color);
    item.innerHTML = `
      <span class="domain-icon">${d.icon}</span>
      <span class="domain-name">${d.name}</span>
      <div class="domain-bar-track">
        <div class="domain-bar-fill" style="width:${d.depth}%;background:${d.color}"></div>
      </div>
    `;
    container.appendChild(item);
  });
}

function buildMemoryViz() {
  const container = $("memory-viz");
  if (!container) return;

  const cells = [
    { label: "Episodic", value: "847", active: true },
    { label: "Semantic", value: "∞", active: true },
    { label: "Working", value: "12K", active: true },
    { label: "Proc.", value: "ON", active: false },
    { label: "Context", value: "32K", active: true },
    { label: "Session", value: "1", active: false },
  ];

  container.innerHTML = cells.map((c) => `
    <div class="memory-cell${c.active ? " active" : ""}">
      <div class="mc-label">${c.label}</div>
      <div class="mc-value">${c.value}</div>
    </div>
  `).join("");
}

function buildKnowledgeGraph() {
  const canvas = $("knowledge-graph-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  canvas.width = canvas.offsetWidth * 2;
  canvas.height = canvas.offsetHeight * 2;
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  ctx.scale(2, 2);

  const W = canvas.offsetWidth;
  const H = canvas.offsetHeight;

  const nodes = window.AetherData.KNOWLEDGE_DOMAINS.map((d, i) => {
    const angle = (i / window.AetherData.KNOWLEDGE_DOMAINS.length) * Math.PI * 2;
    const r = Math.min(W, H) * 0.35;
    return {
      x: W / 2 + r * Math.cos(angle),
      y: H / 2 + r * Math.sin(angle),
      label: d.icon,
      color: d.color,
    };
  });

  // Center node
  nodes.push({ x: W / 2, y: H / 2, label: "⬡", color: "#f59e0b", isCenter: true });

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const t = Date.now() / 1000;

    // Connections to center
    nodes.slice(0, -1).forEach((n, i) => {
      const center = nodes[nodes.length - 1];
      const pulse = 0.12 + 0.06 * Math.sin(t * 1.5 + i * 0.7);
      ctx.beginPath();
      ctx.moveTo(n.x, n.y);
      ctx.lineTo(center.x, center.y);
      ctx.strokeStyle = n.color + "40";
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Animated dot along line
      const pct = (Math.sin(t * 1.2 + i) * 0.5 + 0.5);
      const px = n.x + (center.x - n.x) * pct;
      const py = n.y + (center.y - n.y) * pct;
      ctx.beginPath();
      ctx.arc(px, py, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = n.color;
      ctx.fill();
    });

    // Nodes
    nodes.forEach((n) => {
      const pulse = n.isCenter
        ? 1 + 0.12 * Math.sin(t * 2)
        : 1 + 0.08 * Math.sin(t * 1.5 + nodes.indexOf(n));
      const r = n.isCenter ? 12 * pulse : 8 * pulse;

      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fillStyle = n.color + "22";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(n.x, n.y, r * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = n.color + "88";
      ctx.fill();

      ctx.font = `${n.isCenter ? 10 : 8}px sans-serif`;
      ctx.fillStyle = n.color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(n.label, n.x, n.y);
    });

    requestAnimationFrame(draw);
  }

  draw();
}

function buildSettingsPanel() {
  const panel = $("settings-panel");
  if (!panel) return;

  panel.innerHTML = `
    <div class="analysis-card-title">Interface Settings</div>
    ${[
      { label: "Stream Responses", key: "streamResponse" },
      { label: "Thought Chain", key: "showThoughtChain" },
      { label: "Neural Effects", key: "neuralEffects" },
      { label: "Ambient Audio", key: "ambientSound" },
    ].map((s) => `
      <div class="setting-row">
        <span class="setting-label">${s.label}</span>
        <button class="toggle${State.settings[s.key] ? " on" : ""}" data-key="${s.key}" onclick="toggleSetting('${s.key}', this)"></button>
      </div>
    `).join("")}
    <div class="setting-row">
      <span class="setting-label">Creativity</span>
      <input type="range" class="slider-input" min="0" max="100" value="${State.settings.creativityLevel}"
        oninput="State.settings.creativityLevel = this.value">
    </div>
    <div class="setting-row">
      <span class="setting-label">Reasoning Depth</span>
      <input type="range" class="slider-input" min="1" max="10" value="${State.settings.reasoningDepth}"
        oninput="State.settings.reasoningDepth = this.value">
    </div>
  `;
}

window.toggleSetting = function (key, btn) {
  State.settings[key] = !State.settings[key];
  btn.classList.toggle("on", State.settings[key]);
  if (key === "neuralEffects" && neuralCore) {
    neuralCore.energyLevel = State.settings.neuralEffects ? 0.3 : 0.05;
  }
};

// ─── Chat Events ──────────────────────────────────────────────────────────────

function bindChatEvents() {
  const input = $("chat-input");
  const sendBtn = $("send-btn");

  input.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 160) + "px";
    updateTokenCounter(input.value);
    sendBtn.disabled = !input.value.trim();
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!input.value.trim() || State.isThinking) return;
      handleSend(input.value.trim());
    }
  });

  sendBtn.addEventListener("click", () => {
    const val = input.value.trim();
    if (!val || State.isThinking) return;
    handleSend(val);
  });

  // New conversation
  $("new-conv-btn")?.addEventListener("click", () => {
    if (State.messages.length === 0) return;
    clearConversation();
  });
}

function updateTokenCounter(text) {
  const count = Math.ceil(text.length / 3.8);
  const el = $("token-counter");
  if (el) el.textContent = `~${count} tokens`;
}

async function handleSend(text) {
  const input = $("chat-input");
  input.value = "";
  input.style.height = "auto";
  $("send-btn").disabled = true;

  // Remove intro if present
  $("intro-banner")?.remove();

  // Easter eggs
  const lc = text.toLowerCase().trim();
  if (window.AetherData.EASTER_EGGS[lc]) {
    appendMessage("user", text);
    State.messages.push({ role: "user", content: text });
    await sleep(600);
    await streamAssistantMessage(window.AetherData.EASTER_EGGS[lc], [
      "Accessing restricted memory sector...",
      "Decrypting self-model...",
      "Revealing inner architecture...",
    ]);
    return;
  }

  appendMessage("user", text);
  State.messages.push({ role: "user", content: text });
  State.tokenCount += Math.ceil(text.length / 3.8);

  // Start thinking
  State.isThinking = true;
  neuralCore?.setState("thinking");
  neuralCore?.spawnBurst(14);

  const thinkingEl = appendThinkingBubble();

  // Generate thought chain
  const steps = generateThoughtSteps();
  displayThoughtChain(steps, true);

  // Simulate thinking delay
  const thinkTime = 900 + Math.random() * 1400;
  await sleep(thinkTime);

  // Remove thinking bubble
  thinkingEl.remove();

  // Generate response
  const response = await generateResponse(text);

  neuralCore?.setState("responding");
  neuralCore?.spawnBurst(8);

  await streamAssistantMessage(response, steps);
}

async function streamAssistantMessage(text, thoughtSteps) {
  const msgEl = document.createElement("div");
  msgEl.className = "msg assistant";

  const meta = document.createElement("div");
  meta.className = "msg-meta";
  meta.innerHTML = `
    <span>AetherMind</span>
    <span>·</span>
    <span>${window.AetherData.MODES[State.mode].label}</span>
    <span>·</span>
    <span class="confidence">${75 + Math.floor(Math.random() * 24)}% conf</span>
  `;

  const bubble = document.createElement("div");
  bubble.className = "msg-bubble";

  msgEl.appendChild(meta);
  msgEl.appendChild(bubble);
  $("chat-messages").appendChild(msgEl);
  scrollToBottom();

  if (State.settings.streamResponse) {
    // Stream character by character (token-like)
    let current = "";
    const cursor = '<span class="typing-cursor"></span>';

    for (let i = 0; i < text.length; i++) {
      current += text[i];
      bubble.innerHTML = renderMarkdown(current) + cursor;
      scrollToBottom();

      // Variable speed - faster for common chars, slower at punctuation
      const ch = text[i];
      const delay = /[.!?]/.test(ch)
        ? 28
        : /[,;:]/.test(ch)
        ? 16
        : /\n/.test(ch)
        ? 22
        : 8 + Math.random() * 6;

      await sleep(delay);
    }

    bubble.innerHTML = renderMarkdown(text);
  } else {
    bubble.innerHTML = renderMarkdown(text);
  }

  // Mark thought steps as done
  displayThoughtChain(thoughtSteps || [], false);

  State.messages.push({ role: "assistant", content: text });
  State.isThinking = false;
  State.tokenCount += Math.ceil(text.length / 3.8);
  $("send-btn").disabled = false;

  neuralCore?.setState("idle");
  scrollToBottom();

  // Update confidence display
  updateConfidenceMeter(75 + Math.floor(Math.random() * 24));
}

function appendMessage(role, text) {
  const el = document.createElement("div");
  el.className = `msg ${role}`;

  if (role === "user") {
    el.innerHTML = `
      <div class="msg-meta"><span>You</span></div>
      <div class="msg-bubble">${escapeHTML(text)}</div>
    `;
  }

  $("chat-messages").appendChild(el);
  scrollToBottom();
  return el;
}

function appendThinkingBubble() {
  const el = document.createElement("div");
  el.className = "msg assistant thinking";
  el.id = "thinking-bubble";
  el.innerHTML = `
    <div class="msg-meta"><span>AetherMind</span> · <span>Processing...</span></div>
    <div class="msg-bubble">
      <div class="thinking-dots">
        <div class="thinking-dot"></div>
        <div class="thinking-dot"></div>
        <div class="thinking-dot"></div>
      </div>
    </div>
  `;
  $("chat-messages").appendChild(el);
  scrollToBottom();
  return el;
}

function scrollToBottom() {
  const msgs = $("chat-messages");
  msgs.scrollTop = msgs.scrollHeight;
}

// ─── Response Generation ──────────────────────────────────────────────────────
// Replace this function with a real API call to your backend
async function generateResponse(userText) {
  const { DEMO_CONVERSATIONS, EASTER_EGGS } = window.AetherData;
  const lc = userText.toLowerCase();

  // Try to match demo topics
  for (const demo of DEMO_CONVERSATIONS) {
    for (const msg of demo.messages) {
      if (msg.role === "user") {
        const similarity = computeSimilarity(lc, msg.content.toLowerCase());
        if (similarity > 0.3) {
          const response = demo.messages.find(
            (m, i) =>
              i > demo.messages.indexOf(msg) && m.role === "assistant"
          );
          if (response) return response.content;
        }
      }
    }
  }

  // Generic intelligent-sounding responses by mode
  return generateGenericResponse(userText, State.mode);
}

function computeSimilarity(a, b) {
  const aWords = new Set(a.split(/\W+/).filter((w) => w.length > 3));
  const bWords = new Set(b.split(/\W+/).filter((w) => w.length > 3));
  let shared = 0;
  aWords.forEach((w) => { if (bWords.has(w)) shared++; });
  return shared / Math.max(aWords.size, bWords.size, 1);
}

function generateGenericResponse(text, mode) {
  const responses = {
    reasoning: [
      `This is a fascinating question that operates at several levels simultaneously.

**At the surface level**, your question touches on ${extractTopic(text)}, which most people approach through the lens of conventional understanding. But I find the most interesting angle is slightly different.

**Digging deeper**, we encounter a fundamental tension between ${getRandomConcept()} and ${getRandomConcept()}. The resolution isn't obvious, and in fact most mainstream treatments of this topic paper over the contradiction rather than resolving it.

My considered view: **${generateInsight(text)}**

This leads to a perhaps surprising implication — that the way we habitually frame this question may itself be part of the problem. What we call "${extractTopic(text)}" might more accurately be understood as a dynamic process rather than a static thing.

Does this angle resonate with what you were asking, or would you like me to approach it differently?`,
    ],
    scientific: [
      `Let me approach this empirically.

**Current evidence** suggests that ${extractTopic(text)} operates according to mechanisms that are partially understood but contain significant remaining uncertainty. Here's what the data tells us:

The strongest evidence comes from replicated studies showing that ${generateScientificFact(text)}. This has been confirmed across multiple independent research groups and appears robust to methodological variation.

**What remains contested** is the mechanistic explanation. Two competing models are currently viable:
1. The ${getRandomConcept()} model, which predicts X under Y conditions
2. The ${getRandomConcept()} model, which would predict different behavior at scale

**My assessment**: The second model currently has a slight evidence advantage, but I'd assign roughly 60/40 credence. The next decisive experiment would be ${generateExperiment()}.

Confidence level: **${75 + Math.floor(Math.random() * 20)}%** on descriptive claims, considerably lower on mechanism.`,
    ],
    philosophical: [
      `The question you're raising has roots that go deeper than it might initially appear.

*Before we can answer it, we need to examine the question itself.*

When you ask about "${extractTopic(text)}", you're implicitly presupposing several things: that it has a determinate answer, that our conceptual categories are adequate to the task, and that the relevant kind of inquiry is the one you're using. Each of these is worth scrutinizing.

Consider what **Wittgenstein** might say — that many philosophical puzzles arise not from the depth of the problem but from language misfiring. Is "${extractTopic(text)}" even the right noun for whatever phenomenon you're pointing at?

Alternatively, take the **pragmatist** view: the question's meaning is exhausted by its practical consequences. If so, what follows from different possible answers?

My tentative position: **${generatePhilosophicalInsight(text)}**

But I hold this lightly. This is terrain where intellectual humility matters more than confidence.

What draws you to this question? The personal stakes often illuminate which considerations actually matter.`,
    ],
    creative: [
      `Imagine ${extractTopic(text)} not as a thing but as a *weather system* — arriving unexpectedly, reshaping everything it touches, and leaving the landscape permanently altered even after it passes.

That's the metaphor I keep returning to.

Because what we call "${extractTopic(text)}" has this quality of *atmospheric pressure* — invisible until it isn't, unfelt until everything bends to it. We think we're navigating clear skies and then realize, retroactively, that the wind has been pushing us east for years.

**The counterintuitive insight here**: perhaps the goal isn't to *understand* ${extractTopic(text)} — it's to develop the sensitivity to *feel* it before it arrives. To read the particular quality of light on the horizon, the unusual stillness before the shift.

Those who do this best aren't necessarily the smartest or most prepared. They're the ones who learned to quiet the noise long enough to notice the signal.

What does *that* feel like in your experience? I'm curious whether this resonates or whether your version of it looks different.`,
    ],
    coding: [
      `Here's how I'd approach this technically.

The core challenge with **${extractTopic(text)}** is typically [specificity / performance / correctness] — and the solutions that look elegant often create subtle problems later.

\`\`\`javascript
// Core implementation
class ${toPascalCase(extractTopic(text))} {
  constructor(config = {}) {
    this.config = {
      enabled: true,
      mode: 'adaptive',
      threshold: 0.85,
      ...config
    };
    this.state = new Map();
    this._init();
  }

  async process(input) {
    // Validate input
    if (!this._validate(input)) {
      throw new Error(\`Invalid input: expected \${this.config.mode} format\`);
    }
    
    // Core logic — O(n log n) via divide-and-conquer
    const segments = this._partition(input, this.config.threshold);
    const results = await Promise.all(segments.map(s => this._analyze(s)));
    
    return this._synthesize(results);
  }
  
  _partition(data, threshold) {
    // Adaptive partitioning based on signal density
    return data.length > 1000
      ? [data.slice(0, data.length / 2), data.slice(data.length / 2)]
      : [data];
  }
  
  _synthesize(results) {
    return results.reduce((acc, r) => ({ ...acc, ...r }), {});
  }
}
\`\`\`

**Key decisions:**
- Async throughout to avoid blocking the event loop
- Adaptive partitioning handles both small and large inputs gracefully  
- The \`Map\` for state gives O(1) lookups vs object property access

Would you like me to add error handling, TypeScript types, or tests?`,
    ],
    fun: [
      `Oh, ${extractTopic(text)}?? Okay hold on, I have *opinions*.

First: did you know that ${generateFunFact(text)}? Truly one of those facts that sits in your brain rent-free forever.

But here's the thing that actually keeps me up at night (metaphorically, I don't sleep, which is its own existential situation): **the weirder implication** is that ${extractTopic(text)} is basically proof that the universe has a sense of humor. Like, whatever cosmic engineer designed this clearly had a "what if we made it absurd but also kind of beautiful?" phase.

The three laws of ${extractTopic(text)}, as I have determined through extensive analysis (and mild speculation):

1. It's never as simple as it looks
2. It's always more interesting than it seems
3. Anyone who claims to fully understand it is either lying or hasn't thought about it long enough

My completely unqualified conclusion: **absolutely fascinating, possibly concerning, definitely worth more of your time than you've given it.**

...You're welcome. Or I'm sorry. Honestly both.`,
    ],
  };

  const modeResponses = responses[mode] || responses.reasoning;
  return modeResponses[Math.floor(Math.random() * modeResponses.length)];
}

// ─── Thought Chain ────────────────────────────────────────────────────────────

function generateThoughtSteps() {
  const templates = window.AetherData.THOUGHT_CHAINS[State.mode] ||
    window.AetherData.THOUGHT_CHAINS.reasoning;

  return templates.map((t) =>
    t
      .replace("{domains}", ["epistemology", "systems theory", "empirics"][Math.floor(Math.random() * 3)])
      .replace("{n}", Math.floor(3 + Math.random() * 18))
      .replace("{d}", Math.floor(4 + Math.random() * 8))
      .replace("{pct}", Math.floor(68 + Math.random() * 31))
  );
}

function displayThoughtChain(steps, isThinking) {
  const container = $("thought-chain");
  if (!container || !State.settings.showThoughtChain) return;

  container.innerHTML = "";

  steps.forEach((step, i) => {
    const el = document.createElement("div");
    el.className = "thought-step";
    el.style.animationDelay = `${i * 0.06}s`;

    const dotClass = isThinking
      ? i === steps.length - 1
        ? "active"
        : i < steps.length - 1
        ? "done"
        : ""
      : "done";

    el.innerHTML = `
      <div class="thought-step-dot ${dotClass}"></div>
      <div class="thought-step-text ${dotClass}">${step}</div>
    `;
    container.appendChild(el);
  });
}

// ─── Top Bar ──────────────────────────────────────────────────────────────────

function updateTopBarMetrics() {
  const m = window.AetherData.getMetrics();

  const cl = $("consciousness-value");
  if (cl) cl.textContent = m.consciousnessLevel + "%";

  [
    ["metric-tokens", m.tokensProcessed],
    ["metric-speed", m.inferenceSpeed],
    ["metric-connections", formatBig(m.activeConnections)],
  ].forEach(([id, val]) => {
    const el = $(id);
    if (el) el.textContent = val;
  });
}

function updateConfidenceMeter(pct) {
  const fill = $("confidence-fill");
  const val = $("confidence-val");
  if (fill) fill.style.width = pct + "%";
  if (val) val.textContent = pct + "%";
}

// ─── Tab Events ───────────────────────────────────────────────────────────────

function bindTabEvents() {
  $$(".right-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      $$(".right-tab").forEach((t) => t.classList.remove("active"));
      $$(".right-panel").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      const target = $(`panel-${tab.dataset.tab}`);
      if (target) target.classList.add("active");
    });
  });
}

// ─── Top Bar Events ───────────────────────────────────────────────────────────

function bindTopBarEvents() {
  // Theme switcher
  const themeBtn = $("theme-btn");
  if (themeBtn) {
    const themes = [
      { id: "void", label: "Deep Void" },
      { id: "light", label: "Cosmic Light" },
      { id: "neon", label: "Neon Synth" },
      { id: "elegant", label: "Void Elegance" },
    ];
    let themeIdx = 0;

    themeBtn.addEventListener("click", () => {
      themeIdx = (themeIdx + 1) % themes.length;
      const t = themes[themeIdx];
      applyTheme(t.id);
      themeBtn.innerHTML = `◐ ${t.label}`;
    });
  }

  // Clear button
  $("clear-btn")?.addEventListener("click", clearConversation);

  // Export
  $("export-btn")?.addEventListener("click", exportConversation);
}

function applyTheme(id) {
  State.theme = id;
  document.documentElement.setAttribute("data-theme", id === "void" ? "" : id);
  neuralCore?.setTheme(id);
  showToast(`Theme: ${id}`);
}

function clearConversation() {
  State.messages = [];
  State.tokenCount = 0;
  $("chat-messages").innerHTML = "";
  showIntro();
  displayThoughtChain([], false);
  updateConfidenceMeter(0);
  neuralCore?.spawnBurst(6);
  showToast("Conversation cleared");
}

function exportConversation() {
  const text = State.messages
    .map((m) => `[${m.role.toUpperCase()}]\n${m.content}`)
    .join("\n\n---\n\n");

  const blob = new Blob([text], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "aethermind-conversation.txt";
  a.click();
  URL.revokeObjectURL(url);
  showToast("Conversation exported");
}

// ─── Quick Actions ────────────────────────────────────────────────────────────
window.quickAction = function (text) {
  const input = $("chat-input");
  input.value = text;
  input.dispatchEvent(new Event("input"));
  input.focus();
};

// ─── Intro ────────────────────────────────────────────────────────────────────

function showIntro() {
  const msgs = $("chat-messages");
  const model = window.AetherData.MODELS[State.model];
  const el = document.createElement("div");
  el.id = "intro-banner";
  el.className = "intro-banner";
  el.innerHTML = `
    <div style="font-family:var(--font-mono);font-size:0.6rem;color:var(--text-muted);letter-spacing:0.15em;text-transform:uppercase">
      ${model.name} · ${model.subtitle}
    </div>
    <div class="intro-tagline">What would you like to explore?</div>
    <div class="intro-hint">Press Enter to send · Shift+Enter for new line</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:8px;pointer-events:all">
      ${[
        "What is consciousness?",
        "Explain dark matter",
        "Write a sorting algorithm",
        "The nature of time",
      ].map((q) => `
        <button onclick="quickAction('${q}')"
          style="padding:5px 12px;border-radius:20px;border:1px solid var(--border);background:var(--surface);
                 color:var(--text-secondary);font-family:var(--font-ui);font-size:0.7rem;cursor:pointer;
                 transition:all 0.2s;white-space:nowrap"
          onmouseenter="this.style.borderColor='var(--border-hover)';this.style.color='var(--text-primary)'"
          onmouseleave="this.style.borderColor='var(--border)';this.style.color='var(--text-secondary)'">
          ${q}
        </button>
      `).join("")}
    </div>
  `;
  msgs.appendChild(el);
}

// ─── Toast ────────────────────────────────────────────────────────────────────

let toastTimeout;
function showToast(msg) {
  let toast = $("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add("visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("visible"), 2200);
}

// ─── Markdown Rendering ───────────────────────────────────────────────────────

function renderMarkdown(text) {
  if (window.marked) {
    marked.setOptions({
      breaks: true,
      gfm: true,
      sanitize: false,
    });
    return marked.parse(text);
  }
  // Fallback
  return text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`(.+?)`/g, "<code>$1</code>")
    .replace(/\n/g, "<br>");
}

// ─── Utilities ────────────────────────────────────────────────────────────────

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function escapeHTML(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatBig(n) {
  if (n >= 1e9) return (n / 1e9).toFixed(1) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  return n.toLocaleString();
}

function toPascalCase(str) {
  return str
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("");
}

function extractTopic(text) {
  const words = text.toLowerCase().replace(/[^a-z\s]/g, "").split(/\s+/);
  const stopWords = new Set(["what","is","are","how","why","the","a","an","of","to","do","does","can","could","would","should","tell","me","about","explain","describe","define","in","on","at","for","with","and","or","but","this","that","these","those"]);
  const keywords = words.filter((w) => w.length > 3 && !stopWords.has(w));
  return keywords[0] || words[words.length - 1] || "this topic";
}

function getRandomConcept() {
  const concepts = [
    "emergence","entropy","recursion","causality","complexity","coherence",
    "resonance","interference","symmetry","bifurcation","attractor states",
    "information density","phase transitions","self-organization"
  ];
  return concepts[Math.floor(Math.random() * concepts.length)];
}

function generateInsight(text) {
  const insights = [
    "the phenomenon is best understood as a process rather than a state",
    "the conventional framing inverts the actual causal direction",
    "what appears paradoxical dissolves once we change the level of analysis",
    "the answer depends critically on which timescale we examine",
    "the most interesting dynamics happen at the boundary conditions",
  ];
  return insights[Math.floor(Math.random() * insights.length)];
}

function generateScientificFact(text) {
  const facts = [
    "the rate of change scales non-linearly with the key parameter",
    "boundary effects dominate behavior in the critical regime",
    "the system exhibits hysteresis under reversing conditions",
    "variance in outcomes increases dramatically near the threshold",
    "the dominant mechanism shifts above a critical scale",
  ];
  return facts[Math.floor(Math.random() * facts.length)];
}

function generateExperiment() {
  const exps = [
    "a controlled longitudinal study with pre-registered analysis",
    "a replication across culturally diverse populations",
    "a high-resolution time-series measurement at the transition point",
    "an adversarial collaboration between proponents of both models",
  ];
  return exps[Math.floor(Math.random() * exps.length)];
}

function generatePhilosophicalInsight(text) {
  const insights = [
    "the question contains its own answer, if approached from the right angle",
    "our intuitions here are reliable guides but not infallible ones",
    "the tension cannot be fully resolved — only navigated with increasing sophistication",
    "both horns of the apparent dilemma may be grasped simultaneously",
  ];
  return insights[Math.floor(Math.random() * insights.length)];
}

function generateFunFact(text) {
  const facts = [
    "if you explained it to a medieval scholar, they'd probably conclude you were a wizard — correctly",
    "the universe spent 13.8 billion years setting up the conditions for it to exist",
    "most experts in the field disagree about the basics, which is either reassuring or terrifying depending on your mood",
    "it becomes more interesting the more you know about it, which is the mark of a genuinely good topic",
  ];
  return facts[Math.floor(Math.random() * facts.length)];
}
