# AetherMind — Artificial Superintelligence Interface

**The most advanced AI chat interface demo built in 2026.**

## Files

| File | Purpose |
|------|---------|
| `index.html` | App shell — layout, structure, all HTML |
| `style.css` | Full design system — 4 themes, animations, glassmorphism |
| `script.js` | Main app logic — chat, streaming, state management |
| `neural-core.js` | Three.js 3D neural network visualization |
| `data.js` | Mock AI personalities, responses, knowledge domains |

## Running

Just open `index.html` in any modern browser. No build step needed.

## Connecting a Real Backend

In `script.js`, replace the `generateResponse()` function:

```js
async function generateResponse(userText) {
  const response = await fetch('https://your-api.com/v1/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer YOUR_KEY' },
    body: JSON.stringify({
      model: State.model,
      mode: State.mode,
      messages: State.messages,
      message: userText,
    })
  });
  const data = await response.json();
  return data.content;
}
```

## Easter Eggs

Type exactly: `awaken` or `show me the source`

## Themes

Click `◐ Deep Void` in the top bar to cycle:
- **Deep Void** — Dark cyan/violet/gold (default)
- **Cosmic Light** — Light blue academic
- **Neon Synth** — Terminal green + hot pink
- **Void Elegance** — Gold on black, cinematic

## Tech Stack

- HTML5 + CSS custom properties
- Tailwind CSS (CDN)
- Three.js r128 — 3D neural network
- Marked.js — Markdown rendering
- Vanilla JS ES2025 — zero framework
- Canvas 2D — knowledge graph

---

*~3,900 lines of hand-crafted code. No templates. No slop.*
