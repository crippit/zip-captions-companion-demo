import componentCss from '../styles/component.css?inline';
import { LANGUAGE_BY_ID } from '../data/captions.js';
import { normalizeLang, t } from '../data/i18n.js';
import {
  CATEGORIES,
  DECK_SIZES,
  PRESETS,
  PRESET_BY_ID,
  STARTER_LAYOUTS,
  getStarterSlots,
} from '../data/presets.js';
import { CompanionSimulator, LINE_HEIGHTS, TEXT_SIZES } from '../engine/simulator.js';

const ICONS = {
  sliders: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="2" y1="14" x2="6" y2="14"/><line x1="10" y1="8" x2="14" y2="8"/><line x1="18" y1="16" x2="22" y2="16"/></svg>`,
  grid: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>`,
  rotateCcw: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,
  terminal: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`,
  x: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  lock: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getPresetDisplayName(preset, lang) {
  if (!preset) return t(lang, 'catalogEmptySlot');
  if (preset.langCode) {
    const langInfo = LANGUAGE_BY_ID.get(preset.langCode);
    const label = lang === 'fr' ? langInfo?.labelFr || preset.langLabel : langInfo?.label || preset.langLabel;
    return t(lang, 'presetLangTemplate', { lang: label });
  }
  const names = t(lang, 'presetNames');
  return (names && names[preset.id]) || preset.id;
}

function getPresetDisplayDesc(preset, lang) {
  if (!preset) return t(lang, 'catalogEmptySlotDesc');
  const descs = t(lang, 'presetDesc');
  if (preset.langCode) {
    const langInfo = LANGUAGE_BY_ID.get(preset.langCode);
    const label = lang === 'fr' ? langInfo?.labelFr || preset.langLabel : langInfo?.label || preset.langLabel;
    return String(descs?.lang || '').replace('{lang}', label);
  }
  return (descs && descs[preset.id]) || '';
}

function createShadowStylesheet() {
  if (typeof CSSStyleSheet !== 'undefined' && 'replaceSync' in CSSStyleSheet.prototype) {
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(componentCss);
      return sheet;
    } catch {
      return null;
    }
  }
  return null;
}

const SHARED_SHEET = createShadowStylesheet();

export class ZipCompanionDemoElement extends HTMLElement {
  static get observedAttributes() {
    return ['lang', 'theme', 'deck', 'layout', 'embed', 'show-protocol'];
  }

  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: 'open' });
    if (SHARED_SHEET && 'adoptedStyleSheets' in this.shadow) {
      this.shadow.adoptedStyleSheets = [SHARED_SHEET];
    } else {
      const styleEl = document.createElement('style');
      styleEl.textContent = componentCss;
      this.shadow.appendChild(styleEl);
    }

    this._lang = 'en';
    this._deck = 'standard';
    this._layout = 'live-event';
    this._mode = 'operate'; // 'operate' | 'customize'
    this._showProtocol = false;
    this._selectedSlot = 0;
    this._catalogCategory = 'all';
    this._catalogQuery = '';
    this._slots = getStarterSlots(this._layout, this._deck);
    this._dragSource = null; // { kind: 'preset', id } | { kind: 'slot', index }
    this._unsubscribe = null;
    this._lastStructureKey = '';

    this.simulator = new CompanionSimulator({ uiLang: this._lang });
    this._mountRoot = document.createElement('div');
    this._mountRoot.className = 'root';
    this.shadow.appendChild(this._mountRoot);

    this._handleKeyDown = this._handleKeyDown.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes(true);
    this._unsubscribe = this.simulator.subscribe((state, kind, payload) => {
      if (kind === 'meter') {
        this._patchMeterRegions();
      } else if (kind === 'tick') {
        this._patchLiveRegions();
      } else {
        this._updateOrRender();
        if (kind === 'action' && payload) {
          this.dispatchEvent(
            new CustomEvent('zip-demo:action', {
              bubbles: true,
              composed: true,
              detail: {
                actionId: payload.actionId,
                options: payload.options,
                command: payload.command,
                state: { ...this.simulator.getVariables() },
              },
            }),
          );
        }
      }
      if (kind !== 'meter') {
        this.dispatchEvent(
          new CustomEvent('zip-demo:state', {
            bubbles: true,
            composed: true,
            detail: this.simulator.getVariables(),
          }),
        );
      }
    });
    this.simulator.startStream(360);
    this.render();
  }

  disconnectedCallback() {
    if (this._unsubscribe) {
      this._unsubscribe();
      this._unsubscribe = null;
    }
    this.simulator.stopStream();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (!this.isConnected) return;
    this._syncFromAttributes(false);
    this.render();
  }

  _syncFromAttributes(initial) {
    const langAttr = normalizeLang(this.getAttribute('lang') || 'en');
    const deckAttr = this.getAttribute('deck');
    const layoutAttr = this.getAttribute('layout');
    const showProtoAttr = this.hasAttribute('show-protocol');

    const langChanged = langAttr !== this._lang;
    this._lang = langAttr;
    if (initial && langAttr === 'fr') {
      this.simulator.reset({ uiLang: 'fr' }, false);
    } else if (langChanged && !initial) {
      this.simulator.setSpokenLanguage(langAttr === 'fr' ? 'fr' : 'en');
    }

    const nextDeck = deckAttr && DECK_SIZES[deckAttr] ? deckAttr : this._deck;
    const nextLayout = layoutAttr && STARTER_LAYOUTS[layoutAttr] ? layoutAttr : this._layout;
    if (initial || nextDeck !== this._deck || nextLayout !== this._layout) {
      this._deck = nextDeck;
      this._layout = nextLayout;
      this._slots = getStarterSlots(this._layout, this._deck);
      this._selectedSlot = 0;
    }

    if (initial && showProtoAttr) {
      this._showProtocol = true;
    } else if (!initial && showProtoAttr !== this._showProtocol && this.hasAttribute('show-protocol')) {
      this._showProtocol = true;
    }
  }

  _announce(msg) {
    const liveEl = this.shadow.getElementById('demo-announcer');
    if (!liveEl) return;
    liveEl.textContent = '';
    requestAnimationFrame(() => {
      liveEl.textContent = msg;
    });
  }

  _getStructureKey() {
    const s = this.simulator.state;
    return [
      this._lang,
      this._deck,
      this._layout,
      this._mode,
      this._showProtocol ? 'p1' : 'p0',
      s.tabRoute,
      s.windowState,
      s.isPopout ? 'pop1' : 'pop0',
      s.pipActive ? 'pip1' : 'pip0',
      s.translationModelStatus,
      s.broadcastActive ? 'b1' : 'b0',
    ].join('|');
  }

  _updateOrRender() {
    const nextKey = this._getStructureKey();
    if (nextKey !== this._lastStructureKey) {
      this.render();
    } else {
      this._patchLiveRegions();
    }
  }

  _emitConfigChange() {
    this.dispatchEvent(
      new CustomEvent('zip-demo:config', {
        bubbles: true,
        composed: true,
        detail: {
          lang: this._lang,
          deck: this._deck,
          layout: this._layout,
          theme: this.getAttribute('theme') || 'auto',
        },
      }),
    );
  }

  _handleKeyDown(e) {
    if (e.key === 'Escape' && this.simulator.state.windowState === 'fullscreen') {
      this.simulator.executeAction('window_state', { state: 'normal' });
    }
  }

  _renderToolbarHtml() {
    const lang = this._lang;
    const deckOpts = Object.values(DECK_SIZES)
      .map(
        (d) =>
          `<button type="button" class="seg-btn" data-deck-btn="${d.id}" aria-pressed="${
            this._deck === d.id
          }">${escapeHtml(t(lang, d.labelKey))}</button>`,
      )
      .join('');

    const layoutOpts = Object.values(STARTER_LAYOUTS)
      .map(
        (l) =>
          `<option value="${l.id}" ${this._layout === l.id ? 'selected' : ''}>${escapeHtml(
            t(lang, l.labelKey),
          )}</option>`,
      )
      .join('');

    return `
      <div class="toolbar" role="region" aria-label="${escapeHtml(t(lang, 'deckLabel'))}">
        <div class="toolbar-group">
          <div class="segmented" role="group" aria-label="Mode">
            <button type="button" class="seg-btn accent-active" data-mode-btn="operate" aria-pressed="${
              this._mode === 'operate'
            }">${ICONS.grid}<span>${escapeHtml(t(lang, 'modeOperate'))}</span></button>
            <button type="button" class="seg-btn accent-active" data-mode-btn="customize" aria-pressed="${
              this._mode === 'customize'
            }">${ICONS.sliders}<span>${escapeHtml(t(lang, 'modeCustomize'))}</span></button>
          </div>
          <div class="segmented" role="group" aria-label="${escapeHtml(t(lang, 'deckLabel'))}">
            ${deckOpts}
          </div>
        </div>
        <div class="toolbar-group">
          <label class="field-inline" for="layout-select">
            <span>${escapeHtml(t(lang, 'layoutLabel'))}</span>
            <select id="layout-select" class="select-control">${layoutOpts}</select>
          </label>
          <button type="button" class="util-btn" data-action-btn="toggle-protocol" aria-expanded="${
            this._showProtocol
          }">${ICONS.terminal}<span>${escapeHtml(t(lang, 'toggleProtocol'))}</span></button>
          <button type="button" class="util-btn" data-action-btn="reset-demo">${ICONS.rotateCcw}<span>${escapeHtml(
            t(lang, 'resetDemo'),
          )}</span></button>
        </div>
      </div>
    `;
  }

  _renderCaptionPaneHtml(kind) {
    const lang = this._lang;
    const s = this.simulator.state;
    const isTrans = kind === 'translated';
    const langMeta = isTrans
      ? LANGUAGE_BY_ID.get(s.targetLanguage)
      : LANGUAGE_BY_ID.get(s.spokenLanguage);
    const code = (isTrans ? s.targetLanguage : s.spokenLanguage).toUpperCase();
    const label = isTrans ? t(lang, 'paneTranslated') : t(lang, 'paneOriginal');
    const dir = langMeta?.rtl ? 'rtl' : 'ltr';

    return `
      <section class="caption-pane" data-kind="${kind}" dir="${dir}" aria-label="${escapeHtml(label)}">
        <div class="pane-header">
          <span>${escapeHtml(label)}</span>
          <span class="pane-lang-tag" data-pane-lang="${kind}">${escapeHtml(code)}</span>
        </div>
        <div class="pane-scroll" data-pane-scroll="${kind}" data-flow="${s.textFlow}"></div>
      </section>
    `;
  }

  _renderStageInnerHtml() {
    const lang = this._lang;
    const s = this.simulator.state;

    if (s.pipActive) {
      return `
        <div class="pip-backdrop">
          <div class="pip-opener-note">
            <h3 class="pip-opener-title">${escapeHtml(t(lang, 'pipBackdropTitle'))}</h3>
            <p class="pip-opener-copy">${escapeHtml(t(lang, 'pipBackdropHint'))}</p>
            <button type="button" class="pip-return-btn" data-action-btn="pip-return">${escapeHtml(
              t(lang, 'pipReturn'),
            )}</button>
          </div>
          <div class="pip-floating" role="region" aria-label="${escapeHtml(t(lang, 'pipWindowTitle'))}">
            <div class="pip-floating-bar">
              <span>${escapeHtml(t(lang, 'pipWindowTitle'))} · <span data-pip-feed-label>${escapeHtml(
                s.pipContent.toUpperCase(),
              )}</span></span>
              <button type="button" class="pip-close-x" data-action-btn="pip-return" aria-label="${escapeHtml(
                t(lang, 'pipReturn'),
              )}">${ICONS.x}</button>
            </div>
            <div class="pip-floating-body" data-pip-body></div>
          </div>
        </div>
      `;
    }

    if (s.tabRoute === 'broadcast') {
      return `
        <div class="broadcast-panel">
          <div class="bcast-card wide">
            <div>
              <div class="bcast-label">${escapeHtml(t(lang, 'broadcastRoomHeading'))}</div>
              <div class="bcast-value good">${
                s.broadcastActive ? escapeHtml(t(lang, 'browserListening')) : escapeHtml(t(lang, 'browserStopped'))
              }</div>
            </div>
            ${
              s.broadcastActive
                ? ''
                : `<button type="button" class="bcast-restart" data-action-btn="restart-broadcast">${escapeHtml(
                    t(lang, 'broadcastRestart'),
                  )}</button>`
            }
          </div>
          ${
            s.broadcastActive
              ? ''
              : `<div class="bcast-card wide"><p class="cap-empty">${escapeHtml(
                  t(lang, 'broadcastEndedBanner'),
                )}</p></div>`
          }
          <div class="bcast-card">
            <div class="bcast-label">${escapeHtml(t(lang, 'broadcastJoinLabel'))}</div>
            <div class="bcast-value code">${s.broadcastActive ? escapeHtml(s.broadcastJoinCode) : '---'}</div>
          </div>
          <div class="bcast-card">
            <div class="bcast-label">${escapeHtml(t(lang, 'broadcastRoomIdLabel'))}</div>
            <div class="bcast-value" style="font-size:1.1rem">${escapeHtml(s.broadcastRoomId)}</div>
          </div>
          <div class="bcast-card">
            <div class="bcast-label">${escapeHtml(t(lang, 'broadcastObsLabel'))}</div>
            <div class="bcast-value good">${escapeHtml(s.obsStatus)}</div>
          </div>
          <div class="bcast-card">
            <div class="bcast-label">${escapeHtml(t(lang, 'broadcastViewersLabel'))}</div>
            <div class="bcast-value">${s.broadcastActive ? s.broadcastViewers : 0}</div>
          </div>
        </div>
      `;
    }

    if (s.tabRoute === 'settings') {
      const targetInfo = LANGUAGE_BY_ID.get(s.targetLanguage);
      const targetLabel = lang === 'fr' ? targetInfo?.labelFr || s.targetLanguage : targetInfo?.label || s.targetLanguage;
      return `
        <div style="display:flex;flex-direction:column;gap:12px;">
          <div>
            <h3 class="pip-opener-title">${escapeHtml(t(lang, 'settingsHeading'))}</h3>
            <p class="pip-opener-copy">${escapeHtml(t(lang, 'settingsSubheading'))}</p>
          </div>
          <div class="settings-grid">
            <div class="setting-row"><span class="setting-key">${escapeHtml(
              t(lang, 'settingsTranslation'),
            )}</span><span class="setting-val">${escapeHtml(
              s.translationEnabled ? t(lang, 'settingsOn') : t(lang, 'settingsOff'),
            )} (${escapeHtml(s.translationMode)})</span></div>
            <div class="setting-row"><span class="setting-key">${escapeHtml(
              t(lang, 'settingsTargetLang'),
            )}</span><span class="setting-val">${escapeHtml(targetLabel)}</span></div>
            <div class="setting-row"><span class="setting-key">${escapeHtml(
              t(lang, 'settingsDisplay'),
            )}</span><span class="setting-val">${escapeHtml(TEXT_SIZES[s.textSizeIndex].label)} · ${escapeHtml(
              LINE_HEIGHTS[s.lineHeightIndex].label,
            )} · ${s.renderHistory} lines</span></div>
            <div class="setting-row"><span class="setting-key">${escapeHtml(
              t(lang, 'settingsShortcuts'),
            )}</span><span class="setting-val">${escapeHtml(
              s.shortcutsEnabled ? t(lang, 'settingsOn') : t(lang, 'settingsOff'),
            )}</span></div>
            <div class="setting-row"><span class="setting-key">${escapeHtml(
              t(lang, 'settingsPipShortcut'),
            )}</span><span class="setting-val">${escapeHtml(s.togglePipShortcut)}</span></div>
            <div class="setting-row"><span class="setting-key">${escapeHtml(
              t(lang, 'settingsObsFeed'),
            )}</span><span class="setting-val">${escapeHtml(s.obsFeed)}</span></div>
          </div>
        </div>
      `;
    }

    // Default: live captions view
    const targetInfo = LANGUAGE_BY_ID.get(s.targetLanguage);
    const targetName =
      lang === 'fr' ? targetInfo?.labelFr || s.targetLanguage : targetInfo?.label || s.targetLanguage;

    let modelBanner = '';
    if (s.translationEnabled && s.translationModelStatus === 'downloadable') {
      modelBanner = `
        <div class="model-banner">
          <span>${escapeHtml(t(lang, 'modelDownloadBanner', { lang: targetName }))}</span>
          <button type="button" class="model-dl-btn" data-action-btn="download-model">${escapeHtml(
            t(lang, 'modelDownloadButton', { lang: s.targetLanguage.toUpperCase() }),
          )}</button>
        </div>
      `;
    } else if (s.translationEnabled && s.translationModelStatus === 'downloading') {
      modelBanner = `
        <div class="model-banner downloading">
          <span data-dl-text>${escapeHtml(
            t(lang, 'modelDownloading', { progress: s.translationDownloadProgress }),
          )}</span>
          <div class="model-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${
            s.translationDownloadProgress
          }" data-dl-bar>
            <div class="model-progress-fill" data-dl-fill style="width:${s.translationDownloadProgress}%"></div>
          </div>
        </div>
      `;
    }

    const showSplit = s.translationEnabled && s.translationMode === 'split';
    const showOrigOnly = !s.translationEnabled || s.translationMode === 'original-only';
    const layoutAttr = showSplit ? s.splitOrientation : 'single';
    const paneOrder =
      showSplit && s.paneOrder === 'translated-first'
        ? ['translated', 'original']
        : showSplit
          ? ['original', 'translated']
          : showOrigOnly
            ? ['original']
            : ['translated'];

    return `
      ${modelBanner}
      <div class="panes" data-layout="${layoutAttr}">
        ${paneOrder.map((kind) => this._renderCaptionPaneHtml(kind)).join('')}
      </div>
    `;
  }

  _renderStageHtml() {
    const lang = this._lang;
    const s = this.simulator.state;
    const routeUrl =
      s.tabRoute === 'broadcast'
        ? t(lang, 'browserRouteBroadcast')
        : s.tabRoute === 'settings'
          ? t(lang, 'browserRouteSettings')
          : t(lang, 'browserRouteCaptions');

    const statusText =
      s.captionState === 'running'
        ? t(lang, 'browserListening')
        : s.captionState === 'paused'
          ? t(lang, 'browserPaused')
          : t(lang, 'browserStopped');

    const innerContent = `
      <div class="viewport">
        ${
          s.reloading
            ? `<div class="reload-overlay"><span class="spinner" aria-hidden="true"></span><span>${escapeHtml(
                t(lang, 'reloadedNotice'),
              )}</span></div>`
            : ''
        }
        ${this._renderStageInnerHtml()}
      </div>
    `;

    if (s.isPopout) {
      return `
        <div class="stage-card" data-window-state="${s.windowState}" data-popout="true">
          <div class="popout-frame">
            <div class="popout-bar">
              <span>${escapeHtml(t(lang, 'popoutTitle'))}</span>
              <button type="button" class="chrome-action-btn" data-action-btn="dock-window">${escapeHtml(
                t(lang, 'dockWindow'),
              )}</button>
            </div>
            ${innerContent}
          </div>
        </div>
      `;
    }

    const chrome =
      s.windowState === 'fullscreen'
        ? `
          <div class="fullscreen-exit-bar">
            <span>${escapeHtml(routeUrl)} · ${escapeHtml(statusText)}</span>
            <button type="button" class="chrome-action-btn" data-action-btn="exit-fullscreen">${escapeHtml(
              t(lang, 'exitFullscreen'),
            )}</button>
          </div>
        `
        : `
          <div class="browser-chrome">
            <div class="chrome-left">
              <div class="win-dots" aria-hidden="true">
                <span class="win-dot dot-close"></span>
                <span class="win-dot dot-min"></span>
                <span class="win-dot dot-max"></span>
              </div>
              <div class="url-bar">${ICONS.lock}<span>${escapeHtml(routeUrl)}</span></div>
            </div>
            <div class="status-chip" data-state="${s.captionState}" data-stage-status>
              <span class="status-square" aria-hidden="true"></span>
              <span data-stage-status-text>${escapeHtml(statusText)}</span>
            </div>
          </div>
          <div class="stage-subbar">
            <div class="subbar-meta">
              <span>${escapeHtml(t(lang, 'syntheticLabel'))}</span>
              <span class="stage-meter" aria-hidden="true">
                <span class="stage-meter-track">
                  <span class="stage-meter-fill" data-stage-meter-fill style="width:${s.audioLevel || 0}%"></span>
                </span>
                <span data-stage-meter-val>${s.audioLevel || 0}%</span>
              </span>
            </div>
            <div class="spoken-switch">
              <span>${escapeHtml(t(lang, 'spokenLangLabel'))}:</span>
              <button type="button" class="spoken-btn" data-spoken-btn="en" aria-pressed="${
                s.spokenLanguage === 'en'
              }">${escapeHtml(t(lang, 'spokenEn'))}</button>
              <button type="button" class="spoken-btn" data-spoken-btn="fr" aria-pressed="${
                s.spokenLanguage === 'fr'
              }">${escapeHtml(t(lang, 'spokenFr'))}</button>
            </div>
          </div>
        `;

    return `
      <div class="stage-card" data-window-state="${s.windowState}" data-popout="false">
        ${chrome}
        ${innerContent}
      </div>
    `;
  }

  _renderMeterBarsHtml(meter) {
    if (!meter) return '';
    const segments = 10;
    const level = Math.max(0, Math.min(100, Math.round(meter.level || 0)));
    const peak = Math.max(0, Math.min(100, Math.round(meter.peak || 0)));
    const litCount = level > 0 ? Math.max(1, Math.round((level / 100) * segments)) : 0;
    const peakIdx =
      peak > level && peak > 0 ? Math.min(segments - 1, Math.max(0, Math.ceil((peak / 100) * segments) - 1)) : -1;

    let bars = '';
    for (let i = 0; i < segments; i += 1) {
      const pct = ((i + 1) / segments) * 100;
      const zone = pct > 85 ? 'red' : pct > 65 ? 'amber' : 'green';
      bars += `<span class="meter-seg" data-seg="${i}" data-zone="${zone}" data-lit="${
        i < litCount ? 'true' : 'false'
      }" data-peak="${i === peakIdx ? 'true' : 'false'}"></span>`;
    }
    return `<span class="key-meter" data-meter-style="${meter.style}" aria-hidden="true">${bars}</span>`;
  }

  _renderDeckHtml() {
    const lang = this._lang;
    const size = DECK_SIZES[this._deck];
    const s = this.simulator.state;
    const customizing = this._mode === 'customize';

    const keysHtml = this._slots
      .map((presetId, idx) => {
        const preset = presetId ? PRESET_BY_ID.get(presetId) : null;
        const rendered = preset ? preset.renderButton(s) : null;
        const name = getPresetDisplayName(preset, lang);
        const stateDesc = rendered ? rendered.text.replace(/\n/g, ' ') : '';
        const aria = !preset
          ? t(lang, 'slotEmptyAria', { slot: idx + 1 })
          : customizing
            ? t(lang, 'slotSelectAria', { slot: idx + 1, name })
            : t(lang, 'slotPressAria', { slot: idx + 1, name, state: stateDesc });

        return `
          <button
            type="button"
            class="deck-key"
            data-slot="${idx}"
            data-empty="${preset ? 'false' : 'true'}"
            data-selected="${customizing && this._selectedSlot === idx ? 'true' : 'false'}"
            data-customize="${customizing ? 'true' : 'false'}"
            ${rendered?.meter ? `data-has-meter="${rendered.meter.style}"` : ''}
            ${preset?.isToggle ? `aria-pressed="${rendered?.active ? 'true' : 'false'}"` : ''}
            aria-label="${escapeHtml(aria)}"
            title="${escapeHtml(name)}"
            draggable="${customizing && preset ? 'true' : 'false'}"
            style="${
              rendered
                ? `--key-bg:${rendered.bgcolor};--key-fg:${rendered.color}`
                : ''
            }"
          >
            ${customizing ? `<span class="key-slot-num" aria-hidden="true">${idx + 1}</span>` : ''}
            <span class="key-label ${rendered?.compact ? 'compact' : ''}" data-slot-label="${idx}">${
              rendered ? escapeHtml(rendered.text) : customizing ? '+' : ''
            }</span>
            ${rendered?.meter ? this._renderMeterBarsHtml(rendered.meter) : ''}
          </button>
        `;
      })
      .join('');

    return `
      <div class="deck-chassis" role="region" aria-label="${escapeHtml(t(lang, size.modelKey))}">
        <div class="deck-header">
          <span class="deck-model">${escapeHtml(t(lang, size.modelKey))}</span>
          <span class="deck-conn">
            <span class="deck-conn-dot" aria-hidden="true"></span>
            <span>${escapeHtml(t(lang, 'companionBadge'))}</span>
          </span>
        </div>
        <div class="deck-well">
          <div class="deck-grid" data-deck="${size.id}" style="--deck-cols:${size.cols}">
            ${keysHtml}
          </div>
        </div>
        <div class="deck-footer">
          <span class="deck-brand-mark">Companion Surface</span>
          <button type="button" class="deck-footer-btn" data-action-btn="reset-layout">${escapeHtml(
            t(lang, 'resetLayout'),
          )}</button>
        </div>
      </div>
    `;
  }

  _getFilteredPresets() {
    const lang = this._lang;
    const q = this._catalogQuery.trim().toLowerCase();
    return PRESETS.filter((preset) => {
      if (this._catalogCategory !== 'all' && preset.category !== this._catalogCategory) {
        return false;
      }
      if (!q) return true;
      const name = getPresetDisplayName(preset, lang).toLowerCase();
      const desc = getPresetDisplayDesc(preset, lang).toLowerCase();
      return name.includes(q) || desc.includes(q) || preset.id.toLowerCase().includes(q);
    });
  }

  _renderCatalogHtml() {
    if (this._mode !== 'customize') return '';
    const lang = this._lang;
    const s = this.simulator.state;
    const filtered = this._getFilteredPresets();

    const filters = CATEGORIES.map(
      (cat) =>
        `<button type="button" class="filter-btn" data-cat-btn="${cat.id}" aria-pressed="${
          this._catalogCategory === cat.id
        }">${escapeHtml(t(lang, cat.labelKey))}</button>`,
    ).join('');

    const emptyTile = `
      <button type="button" class="preset-item" data-preset-id="__empty__" draggable="true">
        <span class="preset-thumb empty">—</span>
        <span class="preset-meta">
          <span class="preset-name">${escapeHtml(t(lang, 'catalogEmptySlot'))}</span>
          <span class="preset-desc">${escapeHtml(t(lang, 'catalogEmptySlotDesc'))}</span>
        </span>
      </button>
    `;

    const presetCards = filtered
      .map((preset) => {
        const rendered = preset.renderButton(s);
        const name = getPresetDisplayName(preset, lang);
        const desc = getPresetDisplayDesc(preset, lang);
        return `
          <button
            type="button"
            class="preset-item"
            data-preset-id="${preset.id}"
            draggable="true"
            title="${escapeHtml(desc)}"
          >
            <span class="preset-thumb" style="--key-bg:${rendered.bgcolor};--key-fg:${rendered.color}">${escapeHtml(
              rendered.text,
            )}${rendered?.meter ? this._renderMeterBarsHtml(rendered.meter) : ''}</span>
            <span class="preset-meta">
              <span class="preset-name">${escapeHtml(name)}</span>
              <span class="preset-desc">${escapeHtml(desc)}</span>
            </span>
          </button>
        `;
      })
      .join('');

    return `
      <section class="catalog-panel" aria-label="${escapeHtml(t(lang, 'catalogHeading'))}">
        <div class="catalog-top">
          <div>
            <h3 class="catalog-title">${escapeHtml(t(lang, 'catalogHeading'))}</h3>
            <p class="catalog-hint">${escapeHtml(t(lang, 'catalogHint'))}</p>
          </div>
          <div class="target-badge" data-selected-badge>${escapeHtml(
            t(lang, 'catalogSelectedSlot', { slot: this._selectedSlot + 1 }),
          )}</div>
        </div>
        <div class="catalog-controls">
          <div class="filter-bar" role="group" aria-label="Preset categories">${filters}</div>
          <label class="sr-only" for="preset-search">${escapeHtml(t(lang, 'catalogSearchLabel'))}</label>
          <input
            id="preset-search"
            class="search-input"
            type="search"
            placeholder="${escapeHtml(t(lang, 'catalogSearchPlaceholder'))}"
            value="${escapeHtml(this._catalogQuery)}"
          />
        </div>
        <div class="preset-grid" data-preset-grid>
          ${this._catalogQuery.trim() ? '' : emptyTile}
          ${presetCards || `<p class="catalog-hint">${escapeHtml(t(lang, 'catalogNoMatches'))}</p>`}
        </div>
      </section>
    `;
  }

  _renderProtocolHtml() {
    if (!this._showProtocol) return '';
    const lang = this._lang;
    return `
      <section class="protocol-panel" aria-label="${escapeHtml(t(lang, 'protocolHeading'))}">
        <div>
          <h3 class="proto-heading">${escapeHtml(t(lang, 'lastCommandLabel'))}</h3>
          <pre class="proto-json" data-proto-json></pre>
        </div>
        <div>
          <h3 class="proto-heading">${escapeHtml(t(lang, 'variablesLabel'))}</h3>
          <div class="var-grid" data-var-grid></div>
        </div>
      </section>
    `;
  }

  _patchMeterRegions() {
    const s = this.simulator.state;
    const level = Math.max(0, Math.min(100, Math.round(s.audioLevel || 0)));
    const peak = Math.max(0, Math.min(100, Math.round(s.audioPeakLevel || 0)));

    const stageFill = this.shadow.querySelector('[data-stage-meter-fill]');
    const stageVal = this.shadow.querySelector('[data-stage-meter-val]');
    if (stageFill) {
      stageFill.style.width = `${level}%`;
      stageFill.style.backgroundColor =
        level >= 85 ? '#eb3737' : level >= 65 ? '#f5b400' : '#00d264';
    }
    if (stageVal) {
      stageVal.textContent = `${level}%`;
    }

    const patchMeterEl = (container, meter) => {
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
    };

    const customizing = this._mode === 'customize';
    this._slots.forEach((presetId, idx) => {
      if (!presetId) return;
      const preset = PRESET_BY_ID.get(presetId);
      if (!preset || (presetId !== 'audio_meter' && presetId !== 'listen_with_meter')) return;
      const btn = this.shadow.querySelector(`.deck-key[data-slot="${idx}"]`);
      if (!btn) return;
      const rendered = preset.renderButton(s);
      btn.style.setProperty('--key-bg', rendered.bgcolor);
      btn.style.setProperty('--key-fg', rendered.color);
      const labelEl = btn.querySelector(`[data-slot-label="${idx}"]`);
      if (labelEl) {
        labelEl.textContent = rendered.text;
      }
      patchMeterEl(btn.querySelector('.key-meter'), rendered.meter);
    });

    if (customizing) {
      this.shadow.querySelectorAll('.preset-item[data-preset-id]').forEach((item) => {
        const pid = item.getAttribute('data-preset-id');
        if (pid !== 'audio_meter' && pid !== 'listen_with_meter') return;
        const preset = PRESET_BY_ID.get(pid);
        if (!preset) return;
        const rendered = preset.renderButton(s);
        patchMeterEl(item.querySelector('.key-meter'), rendered.meter);
      });
    }

    const audioVarCell = this.shadow.querySelector('[data-var-val="audio_level"]');
    if (audioVarCell) audioVarCell.textContent = String(level);
    const audioActiveCell = this.shadow.querySelector('[data-var-val="audio_active"]');
    if (audioActiveCell) audioActiveCell.textContent = String(level > 0);
  }

  _patchLiveRegions() {
    const lang = this._lang;
    const s = this.simulator.state;

    // Patch stage status chip
    const statusChip = this.shadow.querySelector('[data-stage-status]');
    const statusText = this.shadow.querySelector('[data-stage-status-text]');
    if (statusChip && statusText) {
      statusChip.setAttribute('data-state', s.captionState);
      statusText.textContent =
        s.captionState === 'running'
          ? t(lang, 'browserListening')
          : s.captionState === 'paused'
            ? t(lang, 'browserPaused')
            : t(lang, 'browserStopped');
    }

    // Patch download progress bar
    const dlText = this.shadow.querySelector('[data-dl-text]');
    const dlFill = this.shadow.querySelector('[data-dl-fill]');
    const dlBar = this.shadow.querySelector('[data-dl-bar]');
    if (dlText && dlFill && dlBar) {
      dlText.textContent = t(lang, 'modelDownloading', {
        progress: s.translationDownloadProgress,
      });
      dlFill.style.width = `${s.translationDownloadProgress}%`;
      dlBar.setAttribute('aria-valuenow', String(s.translationDownloadProgress));
    }

    // Patch caption panes (without rebuilding buttons/controls)
    const sizeSpec = TEXT_SIZES[s.textSizeIndex];
    const lhSpec = LINE_HEIGHTS[s.lineHeightIndex];
    for (const kind of ['original', 'translated']) {
      const scrollEl = this.shadow.querySelector(`[data-pane-scroll="${kind}"]`);
      if (!scrollEl) continue;
      scrollEl.setAttribute('data-flow', s.textFlow);
      const langTag = this.shadow.querySelector(`[data-pane-lang="${kind}"]`);
      if (langTag) {
        langTag.textContent = (kind === 'translated' ? s.targetLanguage : s.spokenLanguage).toUpperCase();
      }
      const paneEl = scrollEl.closest('.caption-pane');
      if (paneEl) {
        const meta = LANGUAGE_BY_ID.get(kind === 'translated' ? s.targetLanguage : s.spokenLanguage);
        paneEl.setAttribute('dir', meta?.rtl ? 'rtl' : 'ltr');
      }

      const nodes = [];
      if (s.captionState === 'paused' && kind === 'original') {
        const badge = document.createElement('span');
        badge.className = 'paused-callout';
        badge.textContent = t(lang, 'pausedBadge');
        nodes.push(badge);
      }

      const linesToRender =
        s.textFlow === 'top-down' ? [...s.captionLines].reverse() : s.captionLines;
      const liveText = kind === 'translated' ? s.liveTranslatedText : s.liveText;

      const buildLine = (text, isLive) => {
        const p = document.createElement('p');
        p.className = isLive ? 'cap-line live' : 'cap-line';
        p.style.fontSize = `${sizeSpec.rem}rem`;
        p.style.lineHeight = String(lhSpec.value);
        p.textContent = text;
        return p;
      };

      if (s.textFlow === 'top-down' && liveText) {
        nodes.push(buildLine(liveText, true));
      }
      for (const line of linesToRender) {
        nodes.push(buildLine(kind === 'translated' ? line.translated : line.original, false));
      }
      if (s.textFlow !== 'top-down' && liveText) {
        nodes.push(buildLine(liveText, true));
      }

      if (nodes.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'cap-empty';
        empty.textContent =
          s.captionState === 'stopped' ? t(lang, 'stoppedHint') : t(lang, 'emptyCaptions');
        nodes.push(empty);
      }

      scrollEl.replaceChildren(...nodes);
      scrollEl.scrollTop = s.textFlow === 'top-down' ? 0 : scrollEl.scrollHeight;
    }

    // Patch Document PiP floating body
    const pipBody = this.shadow.querySelector('[data-pip-body]');
    if (pipBody) {
      const pipLabel = this.shadow.querySelector('[data-pip-feed-label]');
      if (pipLabel) pipLabel.textContent = s.pipContent.toUpperCase();
      const latestLine = s.captionLines[s.captionLines.length - 1];
      const origText = s.liveText || latestLine?.original || '';
      const transText = s.liveTranslatedText || latestLine?.translated || '';
      const transMeta = LANGUAGE_BY_ID.get(s.targetLanguage);
      const pipNodes = [];
      if (s.pipContent === 'original' || s.pipContent === 'split') {
        const p = document.createElement('p');
        p.className = 'pip-feed-line';
        p.textContent = origText || t(lang, 'emptyCaptions');
        pipNodes.push(p);
      }
      if (s.pipContent === 'translated' || s.pipContent === 'split') {
        const p = document.createElement('p');
        p.className = 'pip-feed-line trans';
        if (transMeta?.rtl) p.setAttribute('dir', 'rtl');
        p.textContent = transText || t(lang, 'emptyCaptions');
        pipNodes.push(p);
      }
      pipBody.replaceChildren(...pipNodes);
    }

    // Patch Stream Deck keys in place so focus/drag state never drops!
    const customizing = this._mode === 'customize';
    this._slots.forEach((presetId, idx) => {
      const btn = this.shadow.querySelector(`.deck-key[data-slot="${idx}"]`);
      if (!btn) return;
      const preset = presetId ? PRESET_BY_ID.get(presetId) : null;
      const rendered = preset ? preset.renderButton(s) : null;
      btn.setAttribute('data-empty', preset ? 'false' : 'true');
      btn.setAttribute('data-selected', customizing && this._selectedSlot === idx ? 'true' : 'false');
      if (rendered) {
        btn.style.setProperty('--key-bg', rendered.bgcolor);
        btn.style.setProperty('--key-fg', rendered.color);
        if (preset.isToggle) {
          btn.setAttribute('aria-pressed', rendered.active ? 'true' : 'false');
        }
      } else {
        btn.style.removeProperty('--key-bg');
        btn.style.removeProperty('--key-fg');
      }
      const labelEl = btn.querySelector(`[data-slot-label="${idx}"]`);
      if (labelEl) {
        labelEl.className = `key-label ${rendered?.compact ? 'compact' : ''}`;
        labelEl.textContent = rendered ? rendered.text : customizing ? '+' : '';
      }
    });

    // Patch protocol panel
    const jsonEl = this.shadow.querySelector('[data-proto-json]');
    if (jsonEl) {
      jsonEl.textContent = s.lastCommand
        ? JSON.stringify(s.lastCommand, null, 2)
        : t(lang, 'noCommandYet');
    }
    const varGrid = this.shadow.querySelector('[data-var-grid]');
    if (varGrid) {
      const vars = this.simulator.getVariables();
      const previewKeys = [
        'caption_state',
        'audio_level',
        'audio_active',
        'last_word',
        'last_translated_word',
        'translation_mode',
        'target_language',
        'translation_model_status',
        'pip_active',
        'pip_content',
        'window_state',
        'is_popout',
        'broadcast_active',
        'broadcast_join_code',
        'broadcast_viewers',
      ];
      varGrid.replaceChildren(
        ...previewKeys.map((key) => {
          const cell = document.createElement('div');
          cell.className = 'var-cell';
          const name = document.createElement('span');
          name.className = 'var-name';
          name.textContent = `$(zipcaptions:${key})`;
          const val = document.createElement('span');
          val.className = 'var-val';
          val.setAttribute('data-var-val', key);
          val.textContent = String(vars[key] === '' ? '—' : vars[key]);
          cell.append(name, val);
          return cell;
        }),
      );
    }

    this._patchMeterRegions();
  }

  _bindEvents() {
    this._mountRoot.querySelectorAll('[data-mode-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this._mode = btn.getAttribute('data-mode-btn');
        this.render();
      });
    });

    this._mountRoot.querySelectorAll('[data-deck-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextDeck = btn.getAttribute('data-deck-btn');
        if (!DECK_SIZES[nextDeck] || nextDeck === this._deck) return;
        this._deck = nextDeck;
        this._slots = getStarterSlots(this._layout, this._deck);
        this._selectedSlot = 0;
        this.render();
        this._emitConfigChange();
      });
    });

    const layoutSelect = this._mountRoot.querySelector('#layout-select');
    if (layoutSelect) {
      layoutSelect.addEventListener('change', () => {
        const nextLayout = layoutSelect.value;
        if (!STARTER_LAYOUTS[nextLayout]) return;
        this._layout = nextLayout;
        this._slots = getStarterSlots(this._layout, this._deck);
        this._selectedSlot = 0;
        this.render();
        this._emitConfigChange();
      });
    }

    this._mountRoot.querySelectorAll('[data-spoken-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-spoken-btn');
        this.simulator.setSpokenLanguage(code);
        this.render();
      });
    });

    this._mountRoot.querySelectorAll('[data-action-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-action-btn');
        if (action === 'toggle-protocol') {
          this._showProtocol = !this._showProtocol;
          this.render();
        } else if (action === 'reset-demo') {
          this.simulator.reset({ uiLang: this._lang });
          this._announce(t(this._lang, 'announcedReset'));
        } else if (action === 'reset-layout') {
          this._slots = getStarterSlots(this._layout, this._deck);
          this._selectedSlot = 0;
          this.render();
          this._announce(t(this._lang, 'announcedLayoutReset'));
        } else if (action === 'pip-return') {
          this.simulator.executeAction('pip_close', {});
        } else if (action === 'dock-window') {
          this.simulator.executeAction('window_popout', { mode: 'dock' });
        } else if (action === 'exit-fullscreen') {
          this.simulator.executeAction('window_state', { state: 'normal' });
        } else if (action === 'download-model') {
          this.simulator.triggerModelDownload();
        } else if (action === 'restart-broadcast') {
          this.simulator.restartBroadcast();
        }
      });
    });

    // Stream Deck key events
    this._mountRoot.querySelectorAll('.deck-key').forEach((btn) => {
      const slotIdx = Number(btn.getAttribute('data-slot'));

      btn.addEventListener('click', () => {
        if (this._mode === 'customize') {
          this._selectedSlot = slotIdx;
          this._mountRoot.querySelectorAll('.deck-key').forEach((el) => {
            el.setAttribute('data-selected', Number(el.getAttribute('data-slot')) === slotIdx ? 'true' : 'false');
          });
          const badge = this._mountRoot.querySelector('[data-selected-badge]');
          if (badge) {
            badge.textContent = t(this._lang, 'catalogSelectedSlot', { slot: slotIdx + 1 });
          }
          return;
        }

        const presetId = this._slots[slotIdx];
        if (!presetId) return;
        const preset = PRESET_BY_ID.get(presetId);
        if (!preset || !preset.action) return;

        btn.classList.add('pressed');
        setTimeout(() => btn.classList.remove('pressed'), 120);
        this.simulator.executeAction(preset.action.actionId, preset.action.options);
        this._announce(
          t(this._lang, 'announcedAction', {
            name: getPresetDisplayName(preset, this._lang),
          }),
        );
      });

      btn.addEventListener('dragstart', (ev) => {
        if (this._mode !== 'customize' || !this._slots[slotIdx]) {
          ev.preventDefault();
          return;
        }
        this._dragSource = { kind: 'slot', index: slotIdx };
        if (ev.dataTransfer) {
          ev.dataTransfer.effectAllowed = 'move';
          ev.dataTransfer.setData('text/plain', `slot:${slotIdx}`);
        }
      });

      btn.addEventListener('dragover', (ev) => {
        if (this._mode !== 'customize') return;
        ev.preventDefault();
        btn.setAttribute('data-drag-over', 'true');
      });

      btn.addEventListener('dragleave', () => {
        btn.removeAttribute('data-drag-over');
      });

      btn.addEventListener('drop', (ev) => {
        if (this._mode !== 'customize') return;
        ev.preventDefault();
        btn.removeAttribute('data-drag-over');
        if (!this._dragSource) return;

        if (this._dragSource.kind === 'slot') {
          const from = this._dragSource.index;
          if (from !== slotIdx) {
            const tmp = this._slots[slotIdx];
            this._slots[slotIdx] = this._slots[from];
            this._slots[from] = tmp;
            this._selectedSlot = slotIdx;
            this.render();
            this._announce(
              t(this._lang, 'announcedSwapped', { from: from + 1, to: slotIdx + 1 }),
            );
          }
        } else if (this._dragSource.kind === 'preset') {
          this._assignPresetToSlot(this._dragSource.id, slotIdx);
        }
        this._dragSource = null;
      });
    });

    // Preset catalog controls
    this._mountRoot.querySelectorAll('[data-cat-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this._catalogCategory = btn.getAttribute('data-cat-btn');
        this.render();
      });
    });

    const searchInput = this._mountRoot.querySelector('#preset-search');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        this._catalogQuery = searchInput.value;
        const caret = searchInput.selectionStart;
        const grid = this._mountRoot.querySelector('[data-preset-grid]');
        if (grid) {
          const filtered = this._getFilteredPresets();
          const lang = this._lang;
          const s = this.simulator.state;
          const emptyHtml = this._catalogQuery.trim()
            ? ''
            : `
              <button type="button" class="preset-item" data-preset-id="__empty__" draggable="true">
                <span class="preset-thumb empty">—</span>
                <span class="preset-meta">
                  <span class="preset-name">${escapeHtml(t(lang, 'catalogEmptySlot'))}</span>
                  <span class="preset-desc">${escapeHtml(t(lang, 'catalogEmptySlotDesc'))}</span>
                </span>
              </button>
            `;
          grid.innerHTML =
            emptyHtml +
            (filtered
              .map((preset) => {
                const rendered = preset.renderButton(s);
                const name = getPresetDisplayName(preset, lang);
                const desc = getPresetDisplayDesc(preset, lang);
                return `
                  <button type="button" class="preset-item" data-preset-id="${preset.id}" draggable="true" title="${escapeHtml(desc)}">
                    <span class="preset-thumb" style="--key-bg:${rendered.bgcolor};--key-fg:${rendered.color}">${escapeHtml(rendered.text)}${rendered?.meter ? this._renderMeterBarsHtml(rendered.meter) : ''}</span>
                    <span class="preset-meta">
                      <span class="preset-name">${escapeHtml(name)}</span>
                      <span class="preset-desc">${escapeHtml(desc)}</span>
                    </span>
                  </button>
                `;
              })
              .join('') || `<p class="catalog-hint">${escapeHtml(t(lang, 'catalogNoMatches'))}</p>`);
          this._bindPresetItems();
        }
        if (typeof caret === 'number') {
          searchInput.setSelectionRange(caret, caret);
        }
      });
    }

    this._bindPresetItems();
  }

  _bindPresetItems() {
    this._mountRoot.querySelectorAll('.preset-item').forEach((item) => {
      const presetId = item.getAttribute('data-preset-id');
      item.addEventListener('click', () => {
        this._assignPresetToSlot(presetId, this._selectedSlot);
      });
      item.addEventListener('dragstart', (ev) => {
        this._dragSource = { kind: 'preset', id: presetId };
        if (ev.dataTransfer) {
          ev.dataTransfer.effectAllowed = 'copy';
          ev.dataTransfer.setData('text/plain', `preset:${presetId}`);
        }
      });
    });
  }

  _assignPresetToSlot(presetId, slotIdx) {
    if (slotIdx < 0 || slotIdx >= this._slots.length) return;
    if (presetId === '__empty__') {
      this._slots[slotIdx] = null;
      this.render();
      this._announce(t(this._lang, 'announcedCleared', { slot: slotIdx + 1 }));
      return;
    }
    const preset = PRESET_BY_ID.get(presetId);
    if (!preset) return;
    this._slots[slotIdx] = preset.id;
    this.render();
    this._announce(
      t(this._lang, 'announcedAssigned', {
        name: getPresetDisplayName(preset, this._lang),
        slot: slotIdx + 1,
      }),
    );
  }

  render() {
    this._lastStructureKey = this._getStructureKey();
    const activeEl = this.shadow.activeElement;
    const focusId = activeEl?.id || null;
    const focusSlot = activeEl?.getAttribute?.('data-slot') ?? null;

    this._mountRoot.innerHTML = `
      ${this._renderToolbarHtml()}
      <div class="workbench" data-deck="${this._deck}">
        ${this._renderStageHtml()}
        ${this._renderDeckHtml()}
      </div>
      ${this._renderCatalogHtml()}
      ${this._renderProtocolHtml()}
      <div id="demo-announcer" class="sr-only" aria-live="polite"></div>
    `;

    this._mountRoot.removeEventListener('keydown', this._handleKeyDown);
    this._mountRoot.addEventListener('keydown', this._handleKeyDown);

    this._bindEvents();
    this._patchLiveRegions();

    if (focusId) {
      const target = this.shadow.getElementById(focusId);
      if (target && typeof target.focus === 'function') target.focus();
    } else if (focusSlot !== null) {
      const target = this.shadow.querySelector(`.deck-key[data-slot="${focusSlot}"]`);
      if (target && typeof target.focus === 'function') target.focus();
    }
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('zip-companion-demo')) {
  customElements.define('zip-companion-demo', ZipCompanionDemoElement);
}
