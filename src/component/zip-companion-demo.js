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
import { VARIABLE_CATALOG, VARIABLE_CATEGORIES } from '../data/variables.js';
import { CompanionSimulator, LINE_HEIGHTS, TEXT_SIZES } from '../engine/simulator.js';

const ICONS = {
  sliders: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="2" y1="14" x2="6" y2="14"/><line x1="10" y1="8" x2="14" y2="8"/><line x1="18" y1="16" x2="22" y2="16"/></svg>`,
  grid: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>`,
  rotateCcw: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,
  terminal: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`,
  x: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  lock: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  zipBolt: `<svg class="zc-logo-svg" viewBox="0 0 437.48 439.23" fill="currentColor" aria-hidden="true"><path d="m0,0h437.48v439.23H0V0Zm5.2,433.83h426.75V5.73H5.2v428.1Z"/><path d="m192.01,182.27c-.97-2.62-1.51-4.32-2.21-5.95-15.96-37.35-31.96-74.69-47.91-112.04-4.4-10.31-.58-16.04,10.68-16.05,38.65-.02,77.31-.02,115.96,0,8.39,0,11.16,2.21,13.39,10.33,16.96,61.72,33.94,123.43,50.89,185.15,2.41,8.76-1.26,13.56-10.25,13.64-1.17,0-2.33,0-3.5,0-18.66,0-37.32,0-55.98,0h-6.63c.78,3.02,1.24,5.23,1.92,7.37,12.1,37.69,24.2,75.38,36.38,113.05,1.22,3.79,1.62,7.65-1.72,10.04-2.3,1.65-5.82,2.59-8.61,2.27-2.24-.26-4.51-2.62-6.24-4.53-24.8-27.44-49.5-54.96-74.23-82.46-31.08-34.56-62.17-69.11-93.24-103.68-1.11-1.23-2.26-2.49-3.07-3.92-2.93-5.19-.45-11.13,5.35-12.53,2.39-.58,4.95-.67,7.43-.67,21.66-.05,43.32-.03,64.98-.03,1.93,0,3.86,0,6.61,0Zm22.27-119.9c-15.82,0-31.65,0-47.47,0-1.5,0-3.28-.37-4.41.31-1.5.9-3.54,2.73-3.44,4.01.12,1.62,1.87,3.73,3.46,4.47,1.82.85,4.23.55,6.39.55,28.98.03,57.97.1,86.95-.06,4.35-.02,6.57,1.19,7.77,5.61,11.96,44.12,24.11,88.19,36.21,132.28,2.64,9.62,5.32,19.22,7.96,28.84.83,3.03,2.32,5.49,5.88,4.59,3.47-.87,4.02-3.56,3.03-6.72-.2-.63-.24-1.31-.42-1.95-15.2-55.15-30.45-110.3-45.54-165.48-1.27-4.65-3.54-6.57-8.38-6.52-15.99.18-31.98.07-47.97.07Zm-47.71,133.97c-9.49,0-18.98.04-28.46-.02-3.16-.02-6.01.7-6.02,4.34,0,3.55,2.76,4.54,5.94,4.54,18.81,0,37.62,0,56.43,0,3.12,0,5.88-.71,5.93-4.45.05-3.81-2.72-4.43-5.85-4.42-9.32.04-18.64.01-27.97.01Zm102.35,146.69c-.72-2.58-1.11-4.19-1.61-5.76-4.75-14.87-9.5-29.75-14.29-44.61-.46-1.41-.76-3.22-1.78-4.02-1.38-1.09-3.87-2.35-5.01-1.79-1.48.73-2.36,3.11-3,4.95-.31.9.49,2.21.84,3.32,4.82,15.02,9.64,30.04,14.47,45.05.46,1.42.64,3.2,1.6,4.12,1.29,1.23,3.41,2.7,4.82,2.39,1.6-.34,2.82-2.52,3.95-3.65Z"/></svg>`,
  mic: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>`,
  micOff: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="2" y1="2" x2="22" y2="22"/><path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2"/><path d="M5 10v2a7 7 0 0 0 12 5"/><path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12"/><line x1="12" y1="19" x2="12" y2="22"/></svg>`,
  broadcast: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.9 16.1C1 12.2 1 5.8 4.9 1.9"/><path d="M7.8 4.7a6.14 6.14 0 0 0-.8 7.5"/><circle cx="12" cy="9" r="2"/><path d="M16.2 4.8c2 2 2.26 5.11.8 7.47"/><path d="M19.1 1.9a9.96 9.96 0 0 1 0 14.1"/><path d="M9.5 18h5"/><path d="m8 22 4-11 4 11"/></svg>`,
  menu: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`,
  chevronLeft: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>`,
  chevronRight: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>`,
  pause: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`,
  play: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
  globe: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  pip: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><rect x="12" y="11" width="7" height="6" rx="1" fill="currentColor" fill-opacity="0.25"/></svg>`,
  fullscreen: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>`,
  textPlus: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 19L8.5 5h1L15 19"/><path d="M5.2 14h7.6"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="16" y1="11" x2="22" y2="11"/></svg>`,
  textMinus: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 19L8.5 5h1L15 19"/><path d="M5.2 14h7.6"/><line x1="16" y1="11" x2="22" y2="11"/></svg>`,
  arrowsVertical: `<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 6 4-4 4 4"/><path d="m8 18 4 4 4-4"/><line x1="12" y1="2" x2="12" y2="22"/></svg>`,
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
    this._zcDrawerOpen = false;
    this._selectedSlot = 0;
    this._catalogCategory = 'all';
    this._catalogQuery = '';
    this._varCategory = 'all';
    this._varQuery = '';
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
      s.translationEnabled ? 'te1' : 'te0',
      s.translationMode,
      s.splitOrientation,
      s.paneOrder,
      s.pipContent,
      s.reloading ? 'r1' : 'r0',
      s.broadcastActive ? 'b1' : 'b0',
      s.broadcastJoinCode,
      s.broadcastRoomId,
      s.captionState,
      this._zcDrawerOpen ? 'd1' : 'd0',
      s.obsStatus,
      this._varCategory,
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
          <div class="mode-tabs" role="group" aria-label="Mode">
            <button type="button" class="mode-tab" data-mode-btn="operate" aria-pressed="${
              this._mode === 'operate'
            }">${ICONS.grid}<span>${escapeHtml(t(lang, 'modeOperate'))}</span></button>
            <button type="button" class="mode-tab" data-mode-btn="customize" aria-pressed="${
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
    const langCode = isTrans ? s.targetLanguage : s.spokenLanguage;
    const langMeta = LANGUAGE_BY_ID.get(langCode);
    const label = lang === 'fr' ? langMeta?.labelFr || langMeta?.label || langCode : langMeta?.label || langCode;
    const roleLabel = isTrans ? `${t(lang, 'paneTranslated')} · ${label}` : label;
    const dir = langMeta?.rtl ? 'rtl' : 'ltr';

    return `
      <section class="caption-pane" data-kind="${kind}" dir="${dir}" aria-label="${escapeHtml(roleLabel)}">
        <div class="pane-label" data-pane-lang="${kind}">${escapeHtml(roleLabel)}</div>
        <div class="pane-scroll" data-pane-scroll="${kind}" data-flow="${s.textFlow}"></div>
      </section>
    `;
  }

  _renderZcDrawerHtml() {
    const lang = this._lang;
    const s = this.simulator.state;
    const isPaused = s.captionState === 'paused';
    const handleIcon = this._zcDrawerOpen ? ICONS.chevronRight : ICONS.chevronLeft;

    return `
      ${
        this._zcDrawerOpen
          ? `
            <div class="zc-drawer-panel" role="toolbar" aria-label="${escapeHtml(t(lang, 'zcDrawerToggleAria'))}">
              <button type="button" class="zc-drawer-btn ${isPaused ? 'is-active' : ''}" data-zc-drawer-action="pause" title="${escapeHtml(
                t(lang, 'presetNames').pause_toggle,
              )}" aria-label="${escapeHtml(t(lang, 'presetNames').pause_toggle)}">${isPaused ? ICONS.play : ICONS.pause}</button>
              <button type="button" class="zc-drawer-btn" data-zc-drawer-action="size-inc" title="${escapeHtml(
                t(lang, 'presetNames').text_size_inc,
              )}" aria-label="${escapeHtml(t(lang, 'presetNames').text_size_inc)}">${ICONS.textPlus}</button>
              <button type="button" class="zc-drawer-btn" data-zc-drawer-action="size-dec" title="${escapeHtml(
                t(lang, 'presetNames').text_size_dec,
              )}" aria-label="${escapeHtml(t(lang, 'presetNames').text_size_dec)}">${ICONS.textMinus}</button>
              <button type="button" class="zc-drawer-btn ${s.translationEnabled ? 'is-active' : ''}" data-zc-drawer-action="translation" title="${escapeHtml(
                t(lang, 'presetNames').translation_toggle,
              )}" aria-label="${escapeHtml(t(lang, 'presetNames').translation_toggle)}">${ICONS.globe}</button>
              <button type="button" class="zc-drawer-btn" data-zc-drawer-action="flow" title="${escapeHtml(
                t(lang, 'presetNames').text_flow_toggle,
              )}" aria-label="${escapeHtml(t(lang, 'presetNames').text_flow_toggle)}">${ICONS.arrowsVertical}</button>
              <button type="button" class="zc-drawer-btn" data-zc-drawer-action="fullscreen" title="${escapeHtml(
                t(lang, 'presetNames').window_fullscreen,
              )}" aria-label="${escapeHtml(t(lang, 'presetNames').window_fullscreen)}">${ICONS.fullscreen}</button>
              <button type="button" class="zc-drawer-btn" data-zc-drawer-action="pip" title="${escapeHtml(
                t(lang, 'presetNames').pip_toggle,
              )}" aria-label="${escapeHtml(t(lang, 'presetNames').pip_toggle)}">${ICONS.pip}</button>
            </div>
          `
          : ''
      }
      <button type="button" class="zc-drawer-handle ${this._zcDrawerOpen ? 'is-open' : ''}" data-action-btn="toggle-zc-drawer" aria-expanded="${
        this._zcDrawerOpen
      }" aria-label="${escapeHtml(t(lang, 'zcDrawerToggleAria'))}">${handleIcon}</button>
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
          <div class="bcast-banner">
            <div class="bcast-join-group">
              <div class="bcast-label">${escapeHtml(t(lang, 'broadcastJoinLabel'))}</div>
              <div class="bcast-join-code">${s.broadcastActive ? escapeHtml(s.broadcastJoinCode || 'OPEN') : '---'}</div>
            </div>
            <div class="bcast-status-group">
              <div class="bcast-label">${escapeHtml(t(lang, 'broadcastRoomHeading'))}</div>
              <div class="bcast-value ${s.broadcastActive ? 'good' : ''}">${
                s.broadcastActive ? escapeHtml(t(lang, 'browserListening')) : escapeHtml(t(lang, 'browserStopped'))
              }</div>
              ${
                s.broadcastActive
                  ? ''
                  : `<button type="button" class="bcast-restart" data-action-btn="restart-broadcast">${escapeHtml(
                      t(lang, 'broadcastRestart'),
                    )}</button>`
              }
            </div>
          </div>
          ${
            s.broadcastActive
              ? ''
              : `<p class="bcast-ended-note">${escapeHtml(t(lang, 'broadcastEndedBanner'))}</p>`
          }
          <div class="bcast-meta-list">
            <div class="bcast-meta-row">
              <span class="bcast-label">${escapeHtml(t(lang, 'broadcastRoomIdLabel'))}</span>
              <span class="bcast-meta-val">${escapeHtml(s.broadcastRoomId)}</span>
            </div>
            <div class="bcast-meta-row">
              <span class="bcast-label">${escapeHtml(t(lang, 'broadcastViewersLabel'))}</span>
              <span class="bcast-meta-val">${s.broadcastActive ? s.broadcastViewers : 0}</span>
            </div>
            <div class="bcast-meta-row">
              <span class="bcast-label">${escapeHtml(t(lang, 'broadcastObsLabel'))}</span>
              <span class="bcast-meta-val good">${escapeHtml(s.obsStatus)}</span>
            </div>
          </div>
        </div>
      `;
    }

    if (s.tabRoute === 'settings') {
      const targetInfo = LANGUAGE_BY_ID.get(s.targetLanguage);
      const targetLabel = lang === 'fr' ? targetInfo?.labelFr || s.targetLanguage : targetInfo?.label || s.targetLanguage;
      return `
        <div class="settings-panel">
          <div class="settings-head">
            <h3 class="pip-opener-title">${escapeHtml(t(lang, 'settingsHeading'))}</h3>
            <p class="pip-opener-copy">${escapeHtml(t(lang, 'settingsSubheading'))}</p>
          </div>
          <div class="settings-list">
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

    const pauseOverlay =
      s.captionState === 'paused'
        ? `
          <div class="zc-paused-overlay" role="status">
            <span class="zc-paused-text">${escapeHtml(t(lang, 'zcPausedTitle'))}</span>
            <button type="button" class="zc-resume-btn" data-action-btn="resume-captions">${escapeHtml(
              t(lang, 'zcResume'),
            )}</button>
          </div>
        `
        : '';

    const drawerHtml = s.captionState !== 'stopped' ? this._renderZcDrawerHtml() : '';

    return `
      ${modelBanner}
      <div class="panes" data-layout="${layoutAttr}">
        ${paneOrder.map((kind) => this._renderCaptionPaneHtml(kind)).join('')}
      </div>
      ${pauseOverlay}
      ${drawerHtml}
    `;
  }

  _renderStageHtml() {
    const lang = this._lang;
    const s = this.simulator.state;
    const isActive = s.captionState !== 'stopped';
    const level = Math.max(0, Math.min(100, Math.round(s.audioLevel || 0)));
    const isAudioLive = s.captionState === 'running' || Boolean(s.broadcastActive);
    const levelLabel = isAudioLive
      ? t(lang, 'zcMicLevel', { level })
      : t(lang, 'browserStopped');
    const micBgStyle =
      s.captionState === 'running' && level > 0
        ? `background-image:linear-gradient(to top, #00008b, #00008b ${Math.max(
            0,
            level - 5,
          )}%, transparent ${Math.min(100, level + 5)}%, transparent);`
        : 'background-image:none;';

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

    if (s.windowState === 'fullscreen') {
      return `
        <div class="stage-card" data-window-state="fullscreen" data-popout="false">
          <div class="fullscreen-exit-bar">
            <span>${escapeHtml(routeUrl)} · ${escapeHtml(statusText)}</span>
            <button type="button" class="chrome-action-btn" data-action-btn="exit-fullscreen">${escapeHtml(
              t(lang, 'exitFullscreen'),
            )}</button>
          </div>
          ${innerContent}
        </div>
      `;
    }

    const obsIndicator =
      s.obsStatus === 'streaming'
        ? `<span class="zc-obs-indicator"><span class="zc-obs-dot" aria-hidden="true"></span>OBS</span>`
        : '';

    const broadcastLink =
      s.broadcastActive && s.broadcastJoinCode
        ? `<button type="button" class="zc-broadcast-link" data-zc-nav="/stream">${escapeHtml(
            t(lang, 'zcBroadcastBanner', { code: s.broadcastJoinCode }),
          )}</button>`
        : '';

    return `
      <div class="stage-card" data-window-state="${s.windowState}" data-popout="false">
        <div class="zc-browser-strip">
          <span class="zc-strip-url">${ICONS.lock}<span>${escapeHtml(routeUrl)}</span></span>
          <span class="zc-strip-sim">${escapeHtml(t(lang, 'zcSimLabel'))}</span>
        </div>
        <header class="zc-header" data-active="${isActive ? 'true' : 'false'}">
          <button type="button" class="zc-logo-btn" data-zc-nav="/" title="ZipCaptions">
            ${ICONS.zipBolt}
            <span class="zc-brand">${escapeHtml(
              isActive ? t(lang, 'zcAppTitleActive') : t(lang, 'zcAppTitle'),
            )}</span>
          </button>
          ${broadcastLink}
          <div class="zc-header-actions">
            ${obsIndicator}
            ${
              s.tabRoute !== 'broadcast'
                ? `<button type="button" class="zc-icon-btn" data-zc-nav="/stream" title="${escapeHtml(
                    t(lang, 'presetNames').nav_broadcast,
                  )}" aria-label="${escapeHtml(t(lang, 'presetNames').nav_broadcast)}">${ICONS.broadcast}</button>`
                : ''
            }
            <button
              type="button"
              class="zc-mic-btn"
              data-zc-mic-btn
              data-state="${s.captionState}"
              aria-label="${escapeHtml(t(lang, 'zcMicToggleAria'))}"
              aria-pressed="${isActive ? 'true' : 'false'}"
              title="${escapeHtml(t(lang, 'zcMicToggleAria'))}"
              style="${micBgStyle}"
            >${isActive ? ICONS.mic : ICONS.micOff}</button>
            ${
              !isActive
                ? `<button type="button" class="zc-icon-btn" data-zc-nav="${
                    s.tabRoute === 'settings' ? '/' : '/settings'
                  }" title="${escapeHtml(
                    t(lang, 'presetNames').nav_settings,
                  )}" aria-label="${escapeHtml(t(lang, 'presetNames').nav_settings)}">${ICONS.menu}</button>`
                : ''
            }
          </div>
        </header>
        ${innerContent}
        <footer class="zc-footer">
          <div class="zc-footer-spoken">
            <span>${escapeHtml(t(lang, 'spokenLangLabel'))}:</span>
            <button type="button" class="zc-footer-lang" data-spoken-btn="en" aria-pressed="${
              s.spokenLanguage === 'en'
            }">${escapeHtml(t(lang, 'spokenEn'))}</button>
            <button type="button" class="zc-footer-lang" data-spoken-btn="fr" aria-pressed="${
              s.spokenLanguage === 'fr'
            }">${escapeHtml(t(lang, 'spokenFr'))}</button>
          </div>
          <div class="zc-footer-meta">
            <span class="zc-footer-level" data-stage-meter-val>${escapeHtml(levelLabel)}</span>
            <span aria-hidden="true">·</span>
            <span>© Zip Solutions</span>
          </div>
        </footer>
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

  _getFilteredVariables() {
    const lang = this._lang;
    const q = this._varQuery.trim().toLowerCase();
    return VARIABLE_CATALOG.filter((item) => {
      if (this._varCategory !== 'all' && item.category !== this._varCategory) {
        return false;
      }
      if (!q) return true;
      const label = (lang === 'fr' ? item.labelFr : item.labelEn).toLowerCase();
      const desc = (lang === 'fr' ? item.descFr : item.descEn).toLowerCase();
      return (
        item.id.toLowerCase().includes(q) ||
        label.includes(q) ||
        desc.includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }

  _renderVariableItemsHtml(varsMap) {
    const lang = this._lang;
    const items = this._getFilteredVariables();
    if (items.length === 0) {
      return `<p class="var-empty">${escapeHtml(t(lang, 'varEmpty'))}</p>`;
    }
    return items
      .map((item) => {
        const token = `$(zipcaptions:${item.id})`;
        const rawVal = varsMap[item.id];
        const displayVal = rawVal === '' || rawVal === undefined ? '—' : String(rawVal);
        const desc = lang === 'fr' ? item.descFr : item.descEn;
        return `
          <div class="var-ref-item" data-var-item="${item.id}">
            <div class="var-ref-top">
              <button
                type="button"
                class="var-token-btn"
                data-copy-var="${escapeHtml(token)}"
                title="${escapeHtml(token)}"
              >${escapeHtml(token)}</button>
              <span class="var-val" data-var-val="${item.id}">${escapeHtml(displayVal)}</span>
            </div>
            <p class="var-desc">${escapeHtml(desc)}</p>
          </div>
        `;
      })
      .join('');
  }

  _renderProtocolHtml() {
    if (!this._showProtocol) return '';
    const lang = this._lang;
    const vars = this.simulator.getVariables();
    const catTabs = VARIABLE_CATEGORIES.map(
      (cat) =>
        `<button type="button" class="var-cat-btn" data-var-cat-btn="${cat.id}" aria-pressed="${
          this._varCategory === cat.id
        }">${escapeHtml(t(lang, cat.labelKey))}</button>`,
    ).join('');

    return `
      <section class="protocol-panel" id="protocol-panel" aria-label="${escapeHtml(t(lang, 'protocolHeading'))}">
        <div class="proto-top-row">
          <div>
            <h3 class="proto-title">${escapeHtml(t(lang, 'protocolHeading'))}</h3>
            <p class="proto-subtitle">${escapeHtml(t(lang, 'protocolSubtitle'))}</p>
          </div>
        </div>
        <div class="proto-cmd-block">
          <h4 class="proto-heading">${escapeHtml(t(lang, 'lastCommandLabel'))}</h4>
          <pre class="proto-json" data-proto-json></pre>
        </div>
        <div class="proto-vars-block">
          <div class="proto-vars-head">
            <h4 class="proto-heading">${escapeHtml(t(lang, 'variablesLabel'))}</h4>
            <label class="sr-only" for="var-search">${escapeHtml(t(lang, 'varSearchPlaceholder'))}</label>
            <input
              id="var-search"
              class="var-search-input"
              type="search"
              placeholder="${escapeHtml(t(lang, 'varSearchPlaceholder'))}"
              value="${escapeHtml(this._varQuery)}"
            />
          </div>
          <div class="var-filter-bar" role="group" aria-label="Variable categories">${catTabs}</div>
          <div class="var-ref-grid" data-var-grid>
            ${this._renderVariableItemsHtml(vars)}
          </div>
        </div>
      </section>
    `;
  }

  _patchMeterRegions() {
    const s = this.simulator.state;
    const level = Math.max(0, Math.min(100, Math.round(s.audioLevel || 0)));
    const peak = Math.max(0, Math.min(100, Math.round(s.audioPeakLevel || 0)));

    const micBtn = this.shadow.querySelector('[data-zc-mic-btn]');
    if (micBtn) {
      if (s.captionState === 'running' && level > 0) {
        micBtn.style.backgroundImage = `linear-gradient(to top, #00008b, #00008b ${Math.max(
          0,
          level - 5,
        )}%, transparent ${Math.min(100, level + 5)}%, transparent)`;
      } else {
        micBtn.style.backgroundImage = 'none';
      }
    }
    const stageVal = this.shadow.querySelector('[data-stage-meter-val]');
    if (stageVal) {
      const isAudioLive = s.captionState === 'running' || Boolean(s.broadcastActive);
      stageVal.textContent = isAudioLive
        ? t(this._lang, 'zcMicLevel', { level })
        : t(this._lang, 'browserStopped');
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
        const langCode = kind === 'translated' ? s.targetLanguage : s.spokenLanguage;
        const langMeta = LANGUAGE_BY_ID.get(langCode);
        const label =
          lang === 'fr' ? langMeta?.labelFr || langMeta?.label || langCode : langMeta?.label || langCode;
        langTag.textContent = kind === 'translated' ? `${t(lang, 'paneTranslated')} · ${label}` : label;
      }
      const paneEl = scrollEl.closest('.caption-pane');
      if (paneEl) {
        const meta = LANGUAGE_BY_ID.get(kind === 'translated' ? s.targetLanguage : s.spokenLanguage);
        paneEl.setAttribute('dir', meta?.rtl ? 'rtl' : 'ltr');
      }

      const nodes = [];
      const linesToRender =
        s.textFlow === 'top-down' ? [...s.captionLines].reverse() : s.captionLines;
      const liveText = kind === 'translated' ? s.liveTranslatedText : s.liveText;

      const buildLine = (text, isLive) => {
        const p = document.createElement('p');
        p.className = isLive ? 'cap-line live' : 'cap-line';
        const fontRem = isLive ? Number((sizeSpec.rem * 1.16).toFixed(3)) : sizeSpec.rem;
        p.style.fontSize = `${fontRem}rem`;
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

    // Patch Document PiP floating body (with real split-pane layout respecting splitOrientation and paneOrder)
    const pipBody = this.shadow.querySelector('[data-pip-body]');
    if (pipBody) {
      const isSplit = s.pipContent === 'split';
      pipBody.setAttribute('data-pip-layout', isSplit ? s.splitOrientation : 'single');
      const pipLabel = this.shadow.querySelector('[data-pip-feed-label]');
      if (pipLabel) {
        if (isSplit) {
          const orient = s.splitOrientation === 'vertical' ? 'STACKED' : 'SIDE-BY-SIDE';
          pipLabel.textContent = `SPLIT · ${orient}`;
        } else {
          pipLabel.textContent = s.pipContent.toUpperCase();
        }
      }
      const latestLine = s.captionLines[s.captionLines.length - 1];
      const origText = s.liveText || latestLine?.original || '';
      const transText = s.liveTranslatedText || latestLine?.translated || '';
      const spokenMeta = LANGUAGE_BY_ID.get(s.spokenLanguage);
      const transMeta = LANGUAGE_BY_ID.get(s.targetLanguage);
      const spokenLabel =
        lang === 'fr'
          ? spokenMeta?.labelFr || spokenMeta?.label || s.spokenLanguage
          : spokenMeta?.label || s.spokenLanguage;
      const transLabel =
        lang === 'fr'
          ? transMeta?.labelFr || transMeta?.label || s.targetLanguage
          : transMeta?.label || s.targetLanguage;

      const pipOrder =
        isSplit && s.paneOrder === 'translated-first'
          ? ['translated', 'original']
          : isSplit
            ? ['original', 'translated']
            : s.pipContent === 'translated'
              ? ['translated']
              : ['original'];

      const pipScaleRem = Number(Math.min(1.24, Math.max(0.82, sizeSpec.rem * 0.92)).toFixed(3));
      const pipNodes = pipOrder.map((kind) => {
        const isTrans = kind === 'translated';
        const pane = document.createElement('div');
        pane.className = 'pip-pane';
        pane.setAttribute('data-kind', kind);
        pane.setAttribute('dir', (isTrans ? transMeta?.rtl : spokenMeta?.rtl) ? 'rtl' : 'ltr');

        const lbl = document.createElement('span');
        lbl.className = 'pip-pane-label';
        lbl.textContent = isTrans ? `${t(lang, 'paneTranslated')} · ${transLabel}` : spokenLabel;

        const p = document.createElement('p');
        p.className = isTrans ? 'pip-feed-line trans' : 'pip-feed-line';
        p.style.fontSize = `${pipScaleRem}rem`;
        p.textContent = (isTrans ? transText : origText) || t(lang, 'emptyCaptions');

        pane.append(lbl, p);
        return pane;
      });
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

    // Patch protocol panel in place without losing focus or scroll position
    const jsonEl = this.shadow.querySelector('[data-proto-json]');
    if (jsonEl) {
      jsonEl.textContent = s.lastCommand
        ? JSON.stringify(s.lastCommand, null, 2)
        : t(lang, 'noCommandYet');
    }
    const varGrid = this.shadow.querySelector('[data-var-grid]');
    if (varGrid) {
      const vars = this.simulator.getVariables();
      varGrid.querySelectorAll('[data-var-val]').forEach((valEl) => {
        const key = valEl.getAttribute('data-var-val');
        if (!key || !(key in vars)) return;
        const raw = vars[key];
        valEl.textContent = raw === '' || raw === undefined ? '—' : String(raw);
      });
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

    this._mountRoot.querySelectorAll('[data-zc-mic-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.simulator.executeAction('listen_control', { mode: 'toggle' });
      });
    });

    this._mountRoot.querySelectorAll('[data-zc-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const route = btn.getAttribute('data-zc-nav') || '/';
        this.simulator.executeAction('tab_navigate', { route });
      });
    });

    this._mountRoot.querySelectorAll('[data-zc-drawer-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.getAttribute('data-zc-drawer-action');
        if (act === 'pause') {
          this.simulator.executeAction('pause_control', { mode: 'toggle' });
        } else if (act === 'size-inc') {
          this.simulator.executeAction('text_size', { direction: 'increase' });
        } else if (act === 'size-dec') {
          this.simulator.executeAction('text_size', { direction: 'decrease' });
        } else if (act === 'translation') {
          this.simulator.executeAction('translation_enable', { mode: 'toggle' });
        } else if (act === 'flow') {
          this.simulator.executeAction('text_flow', { flow: 'toggle' });
        } else if (act === 'fullscreen') {
          this.simulator.executeAction('window_state', { state: 'toggle_fullscreen' });
        } else if (act === 'pip') {
          this.simulator.executeAction('pip_toggle', { mode: 'toggle' });
        }
      });
    });

    this._mountRoot.querySelectorAll('[data-action-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-action-btn');
        if (action === 'toggle-protocol') {
          this._showProtocol = !this._showProtocol;
          this.render();
          if (this._showProtocol) {
            requestAnimationFrame(() => {
              const panel = this.shadow.getElementById('protocol-panel');
              if (panel && typeof panel.scrollIntoView === 'function') {
                panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }
            });
          }
        } else if (action === 'toggle-zc-drawer') {
          this._zcDrawerOpen = !this._zcDrawerOpen;
          this.render();
        } else if (action === 'resume-captions') {
          this.simulator.executeAction('pause_control', { mode: 'resume' });
        } else if (action === 'reset-demo') {
          this._zcDrawerOpen = false;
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

    // Protocol & Variables explorer controls
    this._mountRoot.querySelectorAll('[data-var-cat-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this._varCategory = btn.getAttribute('data-var-cat-btn') || 'all';
        this.render();
      });
    });

    const varSearch = this._mountRoot.querySelector('#var-search');
    if (varSearch) {
      varSearch.addEventListener('input', () => {
        this._varQuery = varSearch.value;
        const caret = varSearch.selectionStart;
        const grid = this._mountRoot.querySelector('[data-var-grid]');
        if (grid) {
          grid.innerHTML = this._renderVariableItemsHtml(this.simulator.getVariables());
          this._bindVarCopyButtons();
        }
        if (typeof caret === 'number') {
          varSearch.setSelectionRange(caret, caret);
        }
      });
    }

    this._bindVarCopyButtons();
  }

  _bindVarCopyButtons() {
    this._mountRoot.querySelectorAll('[data-copy-var]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const token = btn.getAttribute('data-copy-var') || '';
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(token);
          }
        } catch {
          // Ignore clipboard denial in restricted contexts; still show visual feedback
        }
        const orig = btn.textContent;
        btn.textContent = `${t(this._lang, 'varCopied')}!`;
        btn.setAttribute('data-copied', 'true');
        this._announce(`${t(this._lang, 'varCopied')}: ${token}`);
        setTimeout(() => {
          btn.textContent = orig;
          btn.removeAttribute('data-copied');
        }, 1200);
      });
    });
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
