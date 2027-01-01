import { LANGUAGE_BY_ID } from '../data/captions.js';
import { normalizeLang, t } from '../data/i18n.js';
import { PRESET_BY_ID, STARTER_LAYOUTS, getStarterSlots } from '../data/presets.js';
import { CompanionSimulator, LINE_HEIGHTS, TEXT_SIZES } from '../engine/simulator.js';

const DESK_ASSETS = {
  '1x1': new URL('./assets/desk-1x1.jpg', import.meta.url).href,
  '16x9': new URL('./assets/desk-16x9.jpg', import.meta.url).href,
};

const RATIO_DIMS = {
  '1x1': { width: 1080, height: 1080 },
  '16x9': { width: 1280, height: 720 },
};

const DURATION_MS = 13000;
const WORD_TICK_MS = 310;
const METER_TICK_MS = 100;
const PRESS_TRIGGER_OFFSET_MS = 90;
const PRESS_TOTAL_MS = 320;
const RIPPLE_TOTAL_MS = 540;
const PIP_ENTER_MS = 260;

const ICONS = {
  lock: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  zipBolt: `<svg class="zc-logo-svg" viewBox="0 0 437.48 439.23" fill="currentColor" aria-hidden="true"><path d="m0,0h437.48v439.23H0V0Zm5.2,433.83h426.75V5.73H5.2v428.1Z"/><path d="m192.01,182.27c-.97-2.62-1.51-4.32-2.21-5.95-15.96-37.35-31.96-74.69-47.91-112.04-4.4-10.31-.58-16.04,10.68-16.05,38.65-.02,77.31-.02,115.96,0,8.39,0,11.16,2.21,13.39,10.33,16.96,61.72,33.94,123.43,50.89,185.15,2.41,8.76-1.26,13.56-10.25,13.64-1.17,0-2.33,0-3.5,0-18.66,0-37.32,0-55.98,0h-6.63c.78,3.02,1.24,5.23,1.92,7.37,12.1,37.69,24.2,75.38,36.38,113.05,1.22,3.79,1.62,7.65-1.72,10.04-2.3,1.65-5.82,2.59-8.61,2.27-2.24-.26-4.51-2.62-6.24-4.53-24.8-27.44-49.5-54.96-74.23-82.46-31.08-34.56-62.17-69.11-93.24-103.68-1.11-1.23-2.26-2.49-3.07-3.92-2.93-5.19-.45-11.13,5.35-12.53,2.39-.58,4.95-.67,7.43-.67,21.66-.05,43.32-.03,64.98-.03,1.93,0,3.86,0,6.61,0Zm22.27-119.9c-15.82,0-31.65,0-47.47,0-1.5,0-3.28-.37-4.41.31-1.5.9-3.54,2.73-3.44,4.01.12,1.62,1.87,3.73,3.46,4.47,1.82.85,4.23.55,6.39.55,28.98.03,57.97.1,86.95-.06,4.35-.02,6.57,1.19,7.77,5.61,11.96,44.12,24.11,88.19,36.21,132.28,2.64,9.62,5.32,19.22,7.96,28.84.83,3.03,2.32,5.49,5.88,4.59,3.47-.87,4.02-3.56,3.03-6.72-.2-.63-.24-1.31-.42-1.95-15.2-55.15-30.45-110.3-45.54-165.48-1.27-4.65-3.54-6.57-8.38-6.52-15.99.18-31.98.07-47.97.07Zm-47.71,133.97c-9.49,0-18.98.04-28.46-.02-3.16-.02-6.01.7-6.02,4.34,0,3.55,2.76,4.54,5.94,4.54,18.81,0,37.62,0,56.43,0,3.12,0,5.88-.71,5.93-4.45.05-3.81-2.72-4.43-5.85-4.42-9.32.04-18.64.01-27.97.01Zm102.35,146.69c-.72-2.58-1.11-4.19-1.61-5.76-4.75-14.87-9.5-29.75-14.29-44.61-.46-1.41-.76-3.22-1.78-4.02-1.38-1.09-3.87-2.35-5.01-1.79-1.48.73-2.36,3.11-3,4.95-.31.9.49,2.21.84,3.32,4.82,15.02,9.64,30.04,14.47,45.05.46,1.42.64,3.2,1.6,4.12,1.29,1.23,3.41,2.7,4.82,2.39,1.6-.34,2.82-2.52,3.95-3.65Z"/></svg>`,
  mic: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>`,
  micOff: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="2" y1="2" x2="22" y2="22"/><path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2"/><path d="M5 10v2a7 7 0 0 0 12 5"/><path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12"/><line x1="12" y1="19" x2="12" y2="22"/></svg>`,
  broadcast: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.9 16.1C1 12.2 1 5.8 4.9 1.9"/><path d="M7.8 4.7a6.14 6.14 0 0 0-.8 7.5"/><circle cx="12" cy="9" r="2"/><path d="M16.2 4.8c2 2 2.26 5.11.8 7.47"/><path d="M19.1 1.9a9.96 9.96 0 0 1 0 14.1"/><path d="M9.5 18h5"/><path d="m8 22 4-11 4 11"/></svg>`,
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function easeOutCubic(tVal) {
  const c = Math.max(0, Math.min(1, tVal));
  return 1 - (1 - c) ** 3;
}

function buildChoreography(slots, uiLang) {
  const findSlot = (id) => slots.indexOf(id);
  const transSlot = findSlot('translation_toggle');
  const langEsSlot = findSlot('lang_es');
  const pipSlot = findSlot('pip_toggle');
  const pauseSlot = findSlot('pause_toggle');
  const initialTarget = uiLang === 'fr' ? 'en' : 'fr';

  // Ensure every cue gracefully adapts if a different starter layout is requested
  const cues = [
    {
      atMs: 2000,
      slot: transSlot >= 0 ? transSlot : 5,
      run(sim) {
        sim.executeAction('translation_enable', { mode: 'on' });
        sim.executeAction('translation_mode', { mode: 'split' });
      },
    },
    {
      atMs: 4300,
      slot: langEsSlot >= 0 ? langEsSlot : 9,
      run(sim) {
        sim.executeAction('translation_target_language', { language: 'es' });
      },
    },
    {
      atMs: 6700,
      slot: pipSlot >= 0 ? pipSlot : 10,
      run(sim) {
        sim.executeAction('pip_toggle', { mode: 'open' });
      },
    },
    {
      atMs: 9200,
      slot: pipSlot >= 0 ? pipSlot : 10,
      run(sim) {
        sim.executeAction('pip_toggle', { mode: 'close' });
      },
    },
    {
      atMs: 9900,
      slot: pauseSlot >= 0 ? pauseSlot : 1,
      run(sim) {
        sim.executeAction('pause_control', { mode: 'pause' });
      },
    },
    {
      atMs: 11500,
      slot: pauseSlot >= 0 ? pauseSlot : 1,
      run(sim) {
        sim.executeAction('pause_control', { mode: 'resume' });
      },
    },
    {
      atMs: 12300,
      slot: transSlot >= 0 ? transSlot : 5,
      run(sim) {
        sim.executeAction('translation_enable', { mode: 'off' });
        // Restore targetLanguage quietly so frame at loop end matches opening state cleanly
        sim.state.targetLanguage = initialTarget;
        sim.state.translationModelStatus = sim.downloadedLanguages.has(initialTarget)
          ? 'ready'
          : 'downloadable';
        sim.rebuildExistingLineTranslations();
      },
    },
  ];
  return cues;
}

function renderMeterBarsHtml(meter) {
  if (!meter) return '';
  const segments = 10;
  let bars = '';
  for (let i = 0; i < segments; i += 1) {
    const pct = ((i + 1) / segments) * 100;
    const zone = pct > 85 ? 'red' : pct > 65 ? 'amber' : 'green';
    bars += `<span class="meter-seg" data-seg="${i}" data-zone="${zone}" data-lit="false" data-peak="false"></span>`;
  }
  return `<span class="key-meter" data-meter-style="${meter.style}" aria-hidden="true">${bars}</span>`;
}

function parseOptions() {
  const params = new URLSearchParams(window.location.search);
  const style = params.get('style') === 'desk' ? 'desk' : 'studio';
  const ratio = params.get('ratio') === '16x9' ? '16x9' : '1x1';
  const lang = normalizeLang(params.get('lang') || 'en');
  const requestedLayout = params.get('layout') || 'live-event';
  const layout = STARTER_LAYOUTS[requestedLayout] ? requestedLayout : 'live-event';
  const capture = params.get('capture') === '1' || params.get('capture') === 'true';
  return { style, ratio, lang, layout, capture };
}

const opts = parseOptions();
const dims = RATIO_DIMS[opts.ratio];
const slots = getStarterSlots(opts.layout, 'standard');
const cues = buildChoreography(slots, opts.lang);
const sim = new CompanionSimulator({ uiLang: opts.lang });

if (opts.capture) {
  document.documentElement.setAttribute('data-capture', 'true');
}
document.documentElement.setAttribute('lang', opts.lang);

// Deterministic state tracking (zero wall-clock timers)
let currentVirtualMs = -1;
let nextWordMs = WORD_TICK_MS;
let nextMeterMs = 0;
let activityUntilMs = -1;
let peakExpiresMs = 0;
let pipOpenedAtMs = -1;
let executedCueFlags = cues.map(() => false);
let lastStructureKey = '';

function resetDeterministicState() {
  const initialTarget = opts.lang === 'fr' ? 'en' : 'fr';
  sim.reset({
    uiLang: opts.lang,
    spokenLanguage: opts.lang,
    targetLanguage: initialTarget,
  }, false);
  // Start with crisp English (or French) live captions before revealing split translation
  sim.state.translationEnabled = false;
  sim.state.translationMode = 'off';
  sim.state.splitOrientation = 'horizontal';
  sim.state.pipActive = false;
  sim.state.pipContent = 'split';
  sim.state.broadcastActive = true;
  sim.state.obsStatus = 'streaming';
  sim.state.textSizeIndex = 3; // 3XL for high readability at GIF resolutions
  sim.state.lineHeightIndex = 2;
  sim.state.audioLevel = 54;
  sim.state.audioPeakLevel = 68;
  sim.state.captionActivity = false;
  sim.segmentIndex = 2;
  sim.wordIndex = 0;

  // Seed 4 words of the active sentence so Frame 0 feels alive immediately
  for (let i = 0; i < 4; i += 1) {
    sim.tickWord();
    sim.clearTransientTimers();
  }
  sim.state.captionActivity = true;

  currentVirtualMs = 0;
  nextWordMs = WORD_TICK_MS;
  nextMeterMs = METER_TICK_MS;
  activityUntilMs = 650;
  peakExpiresMs = 800;
  pipOpenedAtMs = -1;
  executedCueFlags = cues.map(() => false);
  lastStructureKey = '';
}

function advanceDeterministicMeter(tMs) {
  const active = sim.state.captionState === 'running' || Boolean(sim.state.broadcastActive);
  if (!active || sim.state.captionState === 'paused') {
    sim.state.audioLevel = sim.state.captionState === 'paused' ? 0 : 0;
    sim.state.audioPeakLevel = 0;
    peakExpiresMs = tMs;
    return;
  }

  sim.meterPhase += 0.52;
  const envelope =
    0.54 +
    0.22 * Math.sin(sim.meterPhase) +
    0.16 * Math.sin(sim.meterPhase * 2.1 + 0.7) +
    0.1 * Math.cos(sim.meterPhase * 0.48);
  const boost = sim.state.captionActivity ? 16 : -6;
  const nextLevel = Math.max(12, Math.min(95, Math.round(envelope * 78 + boost)));

  let nextPeak = sim.state.audioPeakLevel;
  if (nextLevel >= nextPeak || tMs >= peakExpiresMs) {
    nextPeak = nextLevel;
    peakExpiresMs = tMs + 750;
  }

  sim.state.audioLevel = nextLevel;
  sim.state.audioPeakLevel = nextPeak;
}

function buildShellDom() {
  const root = document.getElementById('social-root');
  const keysHtml = slots
    .map((presetId, idx) => {
      const preset = presetId ? PRESET_BY_ID.get(presetId) : null;
      const rendered = preset ? preset.renderButton(sim.state) : null;
      return `
        <div
          class="sd-key"
          data-slot="${idx}"
          ${rendered?.meter ? `data-has-meter="${rendered.meter.style}"` : ''}
          style="${rendered ? `--key-bg:${rendered.bgcolor};--key-fg:${rendered.color}` : ''}"
        >
          <span class="sd-key-label ${rendered?.compact ? 'compact' : ''}" data-slot-label="${idx}">${
            rendered ? escapeHtml(rendered.text) : ''
          }</span>
          ${rendered?.meter ? renderMeterBarsHtml(rendered.meter) : ''}
          <span class="sd-key-ripple" aria-hidden="true"></span>
        </div>
      `;
    })
    .join('');

  root.innerHTML = `
    <div class="social-canvas" id="social-canvas" data-style="${opts.style}" data-ratio="${opts.ratio}">
      <div class="scene-backdrop" aria-hidden="true">
        <img class="desk-photo" id="desk-photo" src="${DESK_ASSETS[opts.ratio]}" alt="" />
        <div class="desk-vignette"></div>
        <div class="studio-surface"></div>
      </div>

      <div class="monitor-backlight" aria-hidden="true"></div>
      <div class="screen-glow" aria-hidden="true"></div>

      <section class="monitor-unit" aria-label="Computer monitor displaying Zip Captions">
        <div class="monitor-bezel">
          <span class="monitor-camera" aria-hidden="true"></span>
          <div class="monitor-screen">
            <div class="browser-bar">
              <div class="browser-dots" aria-hidden="true">
                <span class="browser-dot red"></span>
                <span class="browser-dot amber"></span>
                <span class="browser-dot green"></span>
              </div>
              <div class="browser-url-pill">
                ${ICONS.lock}
                <span>zipcaptions.app</span>
              </div>
              <div class="browser-spacer" aria-hidden="true"></div>
            </div>

            <header class="zc-header" data-zc-header>
              <div class="zc-logo">
                ${ICONS.zipBolt}
                <span class="zc-brand">ZipCaptions.app</span>
              </div>
              <span class="zc-broadcast-link" data-zc-bcast></span>
              <div class="zc-header-actions">
                <span class="zc-obs-indicator" data-zc-obs>
                  <span class="zc-obs-dot" aria-hidden="true"></span>OBS
                </span>
                <span class="zc-icon-chip" aria-hidden="true">${ICONS.broadcast}</span>
                <span class="zc-mic-btn" data-zc-mic data-state="running">${ICONS.mic}</span>
              </div>
            </header>

            <div class="zc-viewport" data-zc-viewport></div>

            <footer class="zc-footer">
              <div class="zc-footer-spoken">
                <span>${escapeHtml(t(opts.lang, 'spokenLangLabel'))}:</span>
                <span class="zc-footer-lang ${opts.lang === 'en' ? 'is-active' : ''}">${escapeHtml(t(opts.lang, 'spokenEn'))}</span>
                <span class="zc-footer-lang ${opts.lang === 'fr' ? 'is-active' : ''}">${escapeHtml(t(opts.lang, 'spokenFr'))}</span>
              </div>
              <div class="zc-footer-meta">
                <span data-zc-mic-label>Mic 54%</span>
              </div>
            </footer>

            <div class="monitor-glare" aria-hidden="true"></div>
          </div>
          <span class="monitor-chin-led" aria-hidden="true"></span>
        </div>

        <div class="monitor-stand" aria-hidden="true">
          <div class="stand-neck"></div>
          <div class="stand-foot"></div>
          <div class="stand-shadow"></div>
        </div>
      </section>

      <section class="streamdeck-stage" aria-label="Elgato Stream Deck surface">
        <div class="streamdeck-contact-shadow" aria-hidden="true"></div>
        <div class="streamdeck-unit">
          <div class="streamdeck-cradle" aria-hidden="true"></div>
          <div class="streamdeck-body">
            <div class="streamdeck-well">
              <div class="streamdeck-grid">
                ${keysHtml}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;

  if (opts.style !== 'desk') {
    const img = document.getElementById('desk-photo');
    if (img) img.remove();
  }
}

function getViewportStructureKey() {
  const s = sim.state;
  return [
    s.captionState,
    s.translationEnabled ? 'te1' : 'te0',
    s.translationMode,
    s.splitOrientation,
    s.targetLanguage,
    s.pipActive ? 'pip1' : 'pip0',
    s.pipContent,
  ].join('|');
}

function renderViewportStructure() {
  const s = sim.state;
  const vp = document.querySelector('[data-zc-viewport]');
  if (!vp) return;

  if (s.pipActive) {
    vp.innerHTML = `
      <div class="zc-pip-backdrop">
        <div class="zc-pip-note">
          <h3 class="zc-pip-title">${escapeHtml(t(opts.lang, 'pipBackdropTitle'))}</h3>
          <p class="zc-pip-copy">${escapeHtml(t(opts.lang, 'pipBackdropHint'))}</p>
        </div>
        <div class="zc-pip-window" data-pip-window>
          <div class="zc-pip-bar">
            <span>${escapeHtml(t(opts.lang, 'pipWindowTitle'))} · SPLIT</span>
          </div>
          <div class="zc-pip-body" data-pip-layout="horizontal" data-pip-body></div>
        </div>
      </div>
    `;
    return;
  }

  const showSplit = s.translationEnabled && s.translationMode === 'split';
  const layoutAttr = showSplit ? s.splitOrientation : 'single';
  const panes = showSplit ? ['original', 'translated'] : ['original'];

  const paneHtml = panes
    .map((kind) => {
      const isTrans = kind === 'translated';
      const code = isTrans ? s.targetLanguage : s.spokenLanguage;
      const meta = LANGUAGE_BY_ID.get(code);
      const label =
        opts.lang === 'fr' ? meta?.labelFr || meta?.label || code : meta?.label || code;
      const heading = isTrans ? `${t(opts.lang, 'paneTranslated')} · ${label}` : label;
      const dir = meta?.rtl ? 'rtl' : 'ltr';
      return `
        <div class="zc-pane" data-kind="${kind}" dir="${dir}">
          <div class="zc-pane-label">${escapeHtml(heading)}</div>
          <div class="zc-pane-scroll" data-pane-scroll="${kind}"></div>
        </div>
      `;
    })
    .join('');

  const pauseOverlay =
    s.captionState === 'paused'
      ? `
        <div class="zc-paused-overlay">
          <div class="zc-paused-badge">${escapeHtml(t(opts.lang, 'zcPausedTitle'))}</div>
          <div class="zc-paused-btn">${escapeHtml(t(opts.lang, 'zcResume'))}</div>
        </div>
      `
      : '';

  vp.innerHTML = `
    <div class="zc-panes" data-layout="${layoutAttr}">${paneHtml}</div>
    ${pauseOverlay}
  `;
}

function patchMeterElement(container, meter) {
  if (!container || !meter) return;
  const segs = container.querySelectorAll('.meter-seg');
  const count = segs.length || 10;
  const lv = Math.max(0, Math.min(100, Math.round(meter.level || 0)));
  const pk = Math.max(0, Math.min(100, Math.round(meter.peak || 0)));
  const litCount = lv > 0 ? Math.max(1, Math.round((lv / 100) * count)) : 0;
  const peakIdx =
    pk > lv && pk > 0 ? Math.min(count - 1, Math.max(0, Math.ceil((pk / 100) * count) - 1)) : -1;
  segs.forEach((seg, i) => {
    seg.setAttribute('data-lit', i < litCount ? 'true' : 'false');
    seg.setAttribute('data-peak', i === peakIdx ? 'true' : 'false');
  });
}

function syncDom(timeMs) {
  const s = sim.state;
  const nextKey = getViewportStructureKey();
  if (nextKey !== lastStructureKey) {
    lastStructureKey = nextKey;
    renderViewportStructure();
  }

  // Header status + live rising mic volume fill
  const bcastEl = document.querySelector('[data-zc-bcast]');
  if (bcastEl) {
    bcastEl.textContent = s.broadcastActive
      ? t(opts.lang, 'zcBroadcastBanner', { code: s.broadcastJoinCode })
      : '';
  }

  const level = Math.max(0, Math.min(100, Math.round(s.audioLevel || 0)));
  const micEl = document.querySelector('[data-zc-mic]');
  if (micEl) {
    micEl.setAttribute('data-state', s.captionState);
    if (s.captionState === 'running' && level > 0) {
      micEl.style.backgroundImage = `linear-gradient(to top, #00008b, #00008b ${Math.max(
        0,
        level - 5,
      )}%, transparent ${Math.min(100, level + 5)}%, transparent)`;
      micEl.innerHTML = ICONS.mic;
    } else if (s.captionState === 'paused') {
      micEl.style.backgroundImage = 'none';
      micEl.innerHTML = ICONS.mic;
    } else {
      micEl.style.backgroundImage = 'none';
      micEl.innerHTML = ICONS.micOff;
    }
  }

  const micLabelEl = document.querySelector('[data-zc-mic-label]');
  if (micLabelEl) {
    micLabelEl.textContent =
      s.captionState === 'running'
        ? t(opts.lang, 'zcMicLevel', { level })
        : t(opts.lang, 'browserPaused');
  }

  // Caption panes (keep recent lines cleanly framed so lines stay readable)
  const visibleHistory = s.captionLines.slice(-3);
  for (const kind of ['original', 'translated']) {
    const scrollEl = document.querySelector(`[data-pane-scroll="${kind}"]`);
    if (!scrollEl) continue;
    const nodes = visibleHistory.map((line) => {
      const p = document.createElement('p');
      p.className = 'zc-cap-line';
      p.textContent = kind === 'translated' ? line.translated : line.original;
      return p;
    });
    const live = kind === 'translated' ? s.liveTranslatedText : s.liveText;
    if (live) {
      const p = document.createElement('p');
      p.className = 'zc-cap-line live';
      p.textContent = live;
      nodes.push(p);
    }
    scrollEl.replaceChildren(...nodes);
  }

  // PiP window live content & smooth virtual-time entry animation
  const pipBody = document.querySelector('[data-pip-body]');
  const pipWin = document.querySelector('[data-pip-window]');
  if (pipBody && pipWin) {
    const latest = s.captionLines[s.captionLines.length - 1];
    const spokenMeta = LANGUAGE_BY_ID.get(s.spokenLanguage);
    const transMeta = LANGUAGE_BY_ID.get(s.targetLanguage);
    const spokenLabel =
      opts.lang === 'fr'
        ? spokenMeta?.labelFr || spokenMeta?.label || s.spokenLanguage
        : spokenMeta?.label || s.spokenLanguage;
    const transLabel =
      opts.lang === 'fr'
        ? transMeta?.labelFr || transMeta?.label || s.targetLanguage
        : transMeta?.label || s.targetLanguage;

    const pipPanes = [
      {
        kind: 'original',
        label: spokenLabel,
        prevText: s.liveText ? latest?.original || '' : '',
        liveText: s.liveText || latest?.original || '',
        rtl: spokenMeta?.rtl,
      },
      {
        kind: 'translated',
        label: `${t(opts.lang, 'paneTranslated')} · ${transLabel}`,
        prevText: s.liveTranslatedText ? latest?.translated || '' : '',
        liveText: s.liveTranslatedText || latest?.translated || '',
        rtl: transMeta?.rtl,
      },
    ];
    const nodes = pipPanes.map((info) => {
      const div = document.createElement('div');
      div.className = 'zc-pip-pane';
      div.setAttribute('data-kind', info.kind);
      div.setAttribute('dir', info.rtl ? 'rtl' : 'ltr');
      const lbl = document.createElement('span');
      lbl.className = 'zc-pip-pane-label';
      lbl.textContent = info.label;
      div.append(lbl);
      if (info.prevText) {
        const prevP = document.createElement('p');
        prevP.className =
          info.kind === 'translated' ? 'zc-pip-line trans prev' : 'zc-pip-line prev';
        prevP.textContent = info.prevText;
        div.append(prevP);
      }
      const p = document.createElement('p');
      p.className = info.kind === 'translated' ? 'zc-pip-line trans' : 'zc-pip-line';
      p.textContent = info.liveText;
      div.append(p);
      return div;
    });
    pipBody.replaceChildren(...nodes);

    const elapsed = pipOpenedAtMs >= 0 ? Math.max(0, timeMs - pipOpenedAtMs) : PIP_ENTER_MS;
    const prog = easeOutCubic(elapsed / PIP_ENTER_MS);
    pipWin.style.opacity = String(prog.toFixed(3));
    pipWin.style.transform = `translateY(${((1 - prog) * 18).toFixed(2)}px) scale(${(
      0.94 +
      prog * 0.06
    ).toFixed(4)})`;
  }

  // Compute physical key press depth & tap pulse ring per slot from virtual time
  const slotPressDepth = new Array(slots.length).fill(0);
  const slotRippleScale = new Array(slots.length).fill(0.4);
  const slotRippleOpacity = new Array(slots.length).fill(0);

  for (const cue of cues) {
    const dt = timeMs - cue.atMs;
    if (dt >= 0 && dt <= PRESS_TOTAL_MS && cue.slot >= 0) {
      let depth = 0;
      if (dt < PRESS_TRIGGER_OFFSET_MS) {
        depth = easeOutCubic(dt / PRESS_TRIGGER_OFFSET_MS);
      } else if (dt < 140) {
        depth = 1;
      } else {
        depth = 1 - easeOutCubic((dt - 140) / (PRESS_TOTAL_MS - 140));
      }
      slotPressDepth[cue.slot] = Math.max(slotPressDepth[cue.slot], depth);
    }
    if (dt >= 0 && dt <= RIPPLE_TOTAL_MS && cue.slot >= 0) {
      const p = dt / RIPPLE_TOTAL_MS;
      const scale = 0.35 + easeOutCubic(p) * 1.15;
      const opacity = p < 0.16 ? p / 0.16 : Math.max(0, (1 - p) / 0.84) * 0.92;
      if (opacity > slotRippleOpacity[cue.slot]) {
        slotRippleScale[cue.slot] = scale;
        slotRippleOpacity[cue.slot] = opacity;
      }
    }
  }

  slots.forEach((presetId, idx) => {
    const keyEl = document.querySelector(`.sd-key[data-slot="${idx}"]`);
    if (!keyEl) return;
    const preset = presetId ? PRESET_BY_ID.get(presetId) : null;
    const rendered = preset ? preset.renderButton(s) : null;
    if (rendered) {
      keyEl.style.setProperty('--key-bg', rendered.bgcolor);
      keyEl.style.setProperty('--key-fg', rendered.color);
    }
    keyEl.style.setProperty('--press-depth', slotPressDepth[idx].toFixed(4));
    keyEl.style.setProperty('--ripple-scale', slotRippleScale[idx].toFixed(4));
    keyEl.style.setProperty('--ripple-opacity', slotRippleOpacity[idx].toFixed(4));

    const labelEl = keyEl.querySelector(`[data-slot-label="${idx}"]`);
    if (labelEl && rendered) {
      labelEl.className = `sd-key-label ${rendered.compact ? 'compact' : ''}`;
      labelEl.textContent = rendered.text;
    }
    if (rendered?.meter) {
      patchMeterElement(keyEl.querySelector('.key-meter'), rendered.meter);
    }
  });
}

function stepTo(targetMs) {
  const clamped = Math.max(0, Math.min(DURATION_MS, targetMs));
  if (clamped < currentVirtualMs) {
    resetDeterministicState();
  }

  // Advance deterministic simulation events chronologically in exact virtual time
  while (true) {
    let nextEventMs = Infinity;
    let nextType = null;
    let nextCueIndex = -1;

    if (nextWordMs <= clamped && nextWordMs < nextEventMs) {
      nextEventMs = nextWordMs;
      nextType = 'word';
    }
    if (nextMeterMs <= clamped && nextMeterMs < nextEventMs) {
      nextEventMs = nextMeterMs;
      nextType = 'meter';
    }
    if (activityUntilMs >= 0 && activityUntilMs <= clamped && activityUntilMs < nextEventMs) {
      nextEventMs = activityUntilMs;
      nextType = 'activityEnd';
    }
    for (let i = 0; i < cues.length; i += 1) {
      if (!executedCueFlags[i]) {
        const trig = cues[i].atMs + PRESS_TRIGGER_OFFSET_MS;
        if (trig <= clamped && trig < nextEventMs) {
          nextEventMs = trig;
          nextType = 'cue';
          nextCueIndex = i;
        }
      }
    }

    if (!nextType) break;

    if (nextType === 'word') {
      if (sim.state.captionState === 'running') {
        sim.tickWord();
        sim.clearTransientTimers();
        sim.state.captionActivity = true;
        activityUntilMs = nextEventMs + 600;
      }
      nextWordMs += WORD_TICK_MS;
    } else if (nextType === 'meter') {
      advanceDeterministicMeter(nextEventMs);
      nextMeterMs += METER_TICK_MS;
    } else if (nextType === 'activityEnd') {
      sim.state.captionActivity = false;
      activityUntilMs = -1;
    } else if (nextType === 'cue') {
      executedCueFlags[nextCueIndex] = true;
      const wasPip = sim.state.pipActive;
      cues[nextCueIndex].run(sim);
      sim.clearTransientTimers();
      if (!wasPip && sim.state.pipActive) {
        pipOpenedAtMs = nextEventMs;
      } else if (!sim.state.pipActive) {
        pipOpenedAtMs = -1;
      }
      if (sim.state.captionState === 'paused') {
        sim.state.audioLevel = 0;
        sim.state.audioPeakLevel = 0;
      }
    }
  }

  currentVirtualMs = clamped;
  syncDom(clamped);
}

function fitPreviewToViewport() {
  if (opts.capture) return;
  const canvas = document.getElementById('social-canvas');
  if (!canvas) return;
  const pad = 28;
  const scale = Math.min(
    1,
    (window.innerWidth - pad) / dims.width,
    (window.innerHeight - pad) / dims.height,
  );
  canvas.style.transform = `scale(${scale.toFixed(4)})`;
}

buildShellDom();
resetDeterministicState();
syncDom(0);

const deskImg = document.getElementById('desk-photo');
const readyPromise = (async () => {
  const tasks = [];
  if (document.fonts && document.fonts.ready) {
    tasks.push(document.fonts.ready);
  }
  if (deskImg) {
    tasks.push(
      deskImg.complete
        ? deskImg.decode().catch(() => {})
        : new Promise((resolve) => {
            deskImg.addEventListener('load', () => deskImg.decode().catch(() => {}).finally(resolve), { once: true });
            deskImg.addEventListener('error', resolve, { once: true });
          }),
    );
  }
  await Promise.all(tasks);
})();

window.__SOCIAL_STAGE__ = {
  durationMs: DURATION_MS,
  width: dims.width,
  height: dims.height,
  ready: readyPromise,
  stepTo,
};

if (!opts.capture) {
  fitPreviewToViewport();
  window.addEventListener('resize', fitPreviewToViewport);

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let playing = !reduced;
  let startWall = performance.now();
  let pausedAtMs = 3600;

  if (reduced) {
    stepTo(pausedAtMs);
  }

  const loop = (now) => {
    if (playing) {
      const elapsed = (now - startWall) % DURATION_MS;
      stepTo(elapsed);
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (playing) {
        pausedAtMs = currentVirtualMs;
        playing = false;
      } else {
        startWall = performance.now() - pausedAtMs;
        playing = true;
      }
    }
  });
}
