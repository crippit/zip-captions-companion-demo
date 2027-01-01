# Zip Captions Companion Demo (`<zip-companion-demo>`)

Interactive **Bitfocus Companion + Elgato Stream Deck** simulator for [Zip Captions](https://zipcaptions.app) (`v0.6.2`) and the official Companion module (`v1.2.0`). Built for prospective users to test live buttons, tally colors, on-device translations, Document Picture-in-Picture, and custom layouts before installing hardware or software.

- **All 58 Companion presets** faithfully mirrored (Core Controls + live segmented VU meters, Translation, 17 Languages, Document PiP, Display & Layout, Window & Browser, OBS & Broadcast with Start / Toggle / End)
- **3 Stream Deck form factors:** Mini (`3×2`), Standard (`5×3`), and XL (`8×4`)
- **4 starter scenarios:** Live Event & AV, Multilingual, Classroom, and OBS / Broadcast
- **Drag-and-drop customizer:** Select any slot, click or drag presets to assign, or drag keys onto each other to swap
- **Simulated live Zip Captions stage:** Streaming captions in English or French across all 17 translation targets (including RTL Arabic), simulated on-device model downloads, floating Document PiP overlay, chromeless popout window, fullscreen, Broadcast Room view, and Settings mirror
- **Live Companion v2 protocol inspector:** Displays exact JSON commands and `$(zipcaptions:*)` variables
- **English & Canadian French UI** matching `zipsolutions.org`
- **Dual embed output:** Standalone page (`?embed=1` iframe mode) **and** single-file `<zip-companion-demo>` ES module Web Component (`dist/zip-companion-demo.js`) with Shadow DOM encapsulation and zero runtime dependencies

## Development

```bash
npm install
npm run dev      # Local dev server on http://localhost:5173
npm test         # Run Node unit tests for simulator, presets, layouts, and 17 languages
npm run build    # Produces dist/index.html + dist/assets/* AND dist/zip-companion-demo.js
npm run preview  # Preview production build on http://localhost:4173
```

## Social Media Exports (GIF & MP4)

Render looping announcement assets featuring the live Zip Captions stage on a computer monitor and the 15-key Elgato Stream Deck MK.2 surface (zero marketing copy). Requires Python `playwright`, `ffmpeg`, and `gifsicle`.

```bash
npm run export:social                                   # All styles (studio + desk), 1:1 + 16:9, GIF + MP4
npm run export:social -- --style studio --ratio 1x1     # Single style & aspect ratio
npm run export:social -- --format gif --lang fr         # GIF only, French UI
```

Outputs are saved to `social-exports/` (`1080×1080` / `1280×720` @ 30 fps MP4, and `800×800` / `960×540` @ 15 fps palette-optimized GIF). Preview any scene live at `/social.html?style=studio&ratio=1x1` (or `style=desk`, `ratio=16x9`).


## Embedding in Astro (`zipsolutions.org`)

### Option 1: Single-file Web Component (Recommended)

Copy `dist/zip-companion-demo.js` into `public/scripts/zip-companion-demo.js` in `zip-solutions-home` (or load it from your Vercel deployment URL):

```astro
---
// src/pages/companion-demo.astro (or /fr/companion-demo.astro)
const isFr = Astro.url.pathname.startsWith('/fr');
---

<script type="module" src="/scripts/zip-companion-demo.js"></script>
<zip-companion-demo
  lang={isFr ? 'fr' : 'en'}
  deck="standard"
  layout="live-event"
></zip-companion-demo>
```

**Attributes:**

| Attribute | Values | Default |
| :--- | :--- | :--- |
| `lang` | `en`, `fr` | `en` |
| `theme` | `light`, `dark`, `auto` | `auto` |
| `deck` | `mini`, `standard`, `xl` | `standard` |
| `layout` | `live-event`, `translator`, `classroom`, `streamer` | `live-event` |
| `embed` | boolean attribute | unset |
| `show-protocol` | boolean attribute | unset |

**Events:** `zip-demo:action`, `zip-demo:state`, `zip-demo:config` (all bubble and compose out of Shadow DOM).

### Option 2: Responsive `<iframe>` (`?embed=1`)

```html
<iframe
  id="zip-companion-demo-frame"
  src="https://your-demo-host.vercel.app/?embed=1&lang=en&deck=standard&layout=live-event"
  title="Zip Captions Stream Deck Demo"
  style="width:100%;height:700px;border:0;border-radius:16px;overflow:hidden"
  loading="lazy"
></iframe>
<script>
  window.addEventListener('message', (e) => {
    if (e.data?.type === 'zip-companion-demo:resize' && Number.isFinite(e.data.height)) {
      const el = document.getElementById('zip-companion-demo-frame');
      if (el) el.style.height = Math.ceil(e.data.height) + 'px';
    }
  });
</script>
```

## Related Repositories

- **Zip Captions:** https://github.com/jptrsn/zip-captions
- **Bitfocus Companion Module:** https://github.com/bitfocus/companion-module-zipsolutions-zipcaptions
- **Chrome Extension Bridge (`zipkeys`):** https://github.com/crippit/zipkeys
- **Zip Solutions Website:** https://zipsolutions.org

## License

MIT
