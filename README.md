# 🎲 CAST — Colour Generator

> *Cast your palette. Cast the die.*

CAST is a browser-based colour palette generator with a dice-rolling mechanic. Roll the dice, pick a mood, lock your favourite colours, and export the palette — all in a single HTML file with zero dependencies and zero frameworks.

---

## ✨ Features

- **Mood Axis** — 8 curated moods (Dusk, Arctic, Rotting, Neon Tokyo, Linen & Rust, Ink & Bone, Forest, Free Roll), each constraining a unique HSL envelope so colours feel intentional
- **Perceptual Spacing** — colours generated within each roll are at least 18° apart on the hue wheel, so you never get two near-identical shades by accident
- **Harmony Lock** — lock any colour; future rolls will orbit around the locked hue (±60°) 60% of the time, keeping the palette coherent
- **Up to 3 Dice** — each die rolls 1–6 colours per throw, up to 3 times before resetting; dice are colour-coded (red / gold / blue) for traceability
- **Three View Modes** — Swatches, Contrast scores (WCAG AA / AAA ratings vs white and black), and a List view
- **Named Colours** — every swatch is matched to the nearest of 60 evocative colour names (Venetian Red, Prussian Blue, Burnt Sienna…) using Euclidean distance in RGB space
- **Algorithmic Palette Names** — a two-word name (e.g. *Harvest Shore*, *Obsidian Silence*) is generated from the palette's dominant hue, average lightness and saturation
- **Export Drawer** — one-click copy of CSS custom properties, Tailwind config snippet, or a plain hex list
- **Click-to-copy** — clicking a swatch copies its hex code to your clipboard

---

## 🚀 Usage

No build step. No npm. No bundler.

```
1. Download or clone the repo
2. Open index.html in any modern browser
3. Roll
```

That's it.

---

## 📁 File Structure

```
cast/
├── index.html   — markup & layout
├── style.css    — all visual styling (CSS variables, views, export drawer)
└── script.js    — all logic (colour math, dice engine, mood system, export)
```

---

## 🧠 How It Works

### Mood → HSL Envelope

Each mood maps to a bounded HSL range:

```js
arctic: { h: [185, 225], s: [20, 55], l: [55, 85] }
neon:   { h: [270, 340], s: [70, 100], l: [40, 65] }
```

When you roll, the engine samples randomly within those bounds — so Arctic always produces cool, light, desaturated blues and teals, while Neon Tokyo produces vivid purples and magentas.

### Perceptual Spacing

Before accepting a generated colour, the engine checks the angular distance between its hue and every already-used hue on the wheel. If any existing hue is closer than 18°, the colour is rejected and a new one is tried (up to 40 attempts). This prevents muddy, near-duplicate colours in a single palette.

### Harmony Lock System

When you lock one or more swatches, the engine computes the **circular mean** of their hue angles (using atan2 on the unit circle, not a naive average — which breaks for hues that wrap around 0°/360°). New colours orbit that mean within a ±60° spread, keeping the palette cohesive without being monotonous.

### Nearest Named Colour

Each swatch is matched against 60 hand-picked colour names using Euclidean distance in RGB space:

```
distance = √((r₁-r₂)² + (g₁-g₂)² + (b₁-b₂)²)
```

The closest named colour wins. Fast, dependency-free, and surprisingly accurate.

### Algorithmic Palette Name

The palette name is generated from:
1. The **circular mean** of all hue angles → determines warm/cool
2. The **average lightness** → determines dark/mid/light bucket
3. A seeded deterministic random (based on hue and lightness) to pick from adjective and noun lists

This means the same palette always gets the same name, but each new set of colours produces a fresh one.

### WCAG Contrast

Contrast ratios are calculated per the WCAG 2.1 formula using relative luminance:

```
L = 0.2126 * R_linear + 0.7152 * G_linear + 0.0722 * B_linear
contrast = (L_lighter + 0.05) / (L_darker + 0.05)
```

Scores ≥ 7 = AAA (green), ≥ 4.5 = AA (gold), below = Fail (red).

---

## 🌐 Hosting on GitHub Pages (Free)

1. Create a free account at [github.com](https://github.com)
2. Create a new **public** repository called `cast` (or any name you like)
3. Upload `index.html`, `style.css`, and `script.js`
4. Go to **Settings → Pages → Source → main branch → / (root)**
5. Save — GitHub will give you a URL like `https://yourusername.github.io/cast`

That URL is shareable, free, and always live.

---

## 🛠️ Possible Improvements

- Save/load palettes to localStorage
- Drag-to-reorder swatches
- Colour blindness simulation mode
- History / undo for rolls
- More export formats (Figma tokens, Adobe ASE)
- Mobile haptic feedback on roll

---

## 📄 License

MIT — do whatever you want with it.
