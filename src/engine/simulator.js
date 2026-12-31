import {
  DEFAULT_DOWNLOADED_LANGUAGES,
  DEMO_TRANSCRIPT_SEGMENTS,
  LANGUAGE_BY_ID,
} from '../data/captions.js';

export const PROTOCOL_VERSION = 2;
export const TEXT_SIZES = [
  { id: 'textSize-lg', label: 'LG', rem: 0.82 },
  { id: 'textSize-xl', label: 'XL', rem: 0.94 },
  { id: 'textSize-2xl', label: '2XL', rem: 1.04 },
  { id: 'textSize-3xl', label: '3XL', rem: 1.2 },
  { id: 'textSize-4xl', label: '4XL', rem: 1.38 },
  { id: 'textSize-5xl', label: '5XL', rem: 1.6 },
];

export const LINE_HEIGHTS = [
  { id: 'lineHeight-tight', label: 'Tight', value: 1.18 },
  { id: 'lineHeight-snug', label: 'Snug', value: 1.32 },
  { id: 'lineHeight-normal', label: 'Normal', value: 1.48 },
  { id: 'lineHeight-relaxed', label: 'Relaxed', value: 1.68 },
];

const TRANSLATION_MODE_CYCLE = ['split', 'translated-only', 'original-only'];
const PIP_CONTENT_CYCLE = ['original', 'translated', 'split'];
const ROUTE_MAP = {
  '/': 'captions',
  '/stream': 'broadcast',
  '/settings': 'settings',
};

function lastWordOf(text) {
  const cleaned = String(text || '').trim().replace(/[.,!?;:]+$/u, '');
  if (!cleaned) return '';
  const parts = cleaned.split(/\s+/);
  return parts[parts.length - 1] || '';
}

function splitWords(text) {
  const str = String(text || '').trim();
  if (!str) return [];
  // Split CJK text into 2-char chunks so streaming looks natural for zh/ja
  if (/[\u3040-\u30ff\u4e00-\u9faf]/.test(str) && !str.includes(' ')) {
    const chunks = [];
    for (let i = 0; i < str.length; i += 2) {
      chunks.push(str.slice(i, i + 2));
    }
    return chunks;
  }
  return str.split(/\s+/);
}

export class CompanionSimulator {
  constructor(options = {}) {
    this.listeners = new Set();
    this.streamTimer = null;
    this.meterTimer = null;
    this.activityTimer = null;
    this.downloadTimer = null;
    this.reloadTimer = null;
    this.segmentIndex = 0;
    this.wordIndex = 0;
    this.lineSeq = 1;
    this.meterPhase = 0;
    this.audioPeakExpiresAt = 0;
    this.reset(options, false);
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emit(kind = 'state', payload = null) {
    for (const listener of this.listeners) {
      listener(this.state, kind, payload);
    }
  }

  reset({ uiLang = 'en', spokenLanguage, targetLanguage } = {}, notify = true) {
    this.clearTransientTimers();
    const spoken = spokenLanguage || (uiLang === 'fr' ? 'fr' : 'en');
    const target = targetLanguage || (spoken === 'fr' ? 'en' : 'fr');

    this.downloadedLanguages = new Set(DEFAULT_DOWNLOADED_LANGUAGES);
    this.segmentIndex = 2;
    this.wordIndex = 0;
    this.lineSeq = 1;
    this.meterPhase = 0;
    this.audioPeakExpiresAt = 0;

    const initialLines = [0, 1].map((idx) => this.buildLineRecord(idx, spoken, target));
    const latest = initialLines[initialLines.length - 1];

    this.state = {
      connectionState: 'connected',
      tabOpen: true,
      tabFocused: true,
      tabRoute: 'captions',
      windowState: 'normal',
      isPopout: false,

      captionState: 'running',
      recognitionError: '',
      recognitionEngine: 'web',
      spokenLanguage: spoken,
      spokenDialect: spoken === 'fr' ? 'fr-CA' : 'en-CA',
      audioLevel: 48,
      audioPeakLevel: 64,
      captionLines: initialLines,
      liveText: '',
      liveTranslatedText: '',
      lastWord: lastWordOf(latest.original),
      lastTranslatedWord: lastWordOf(latest.translated),
      captionActivity: false,

      translationEnabled: true,
      translationMode: 'split',
      targetLanguage: target,
      splitOrientation: 'horizontal',
      paneOrder: 'original-first',
      translationModelStatus: this.downloadedLanguages.has(target) ? 'ready' : 'downloadable',
      translationDownloadProgress: 0,

      pipSupported: true,
      pipActive: false,
      pipContent: 'split',
      togglePipShortcut: 'KeyI',
      fullscreenActive: false,

      textSizeIndex: 2,
      lineHeightIndex: 2,
      renderHistory: 15,
      textFlow: 'bottom-up',
      theme: 'Zip-Dark',
      fontFamily: 'Atkinson Hyperlegible',
      shortcutsEnabled: true,

      obsStatus: 'streaming',
      obsFeed: 'original',
      broadcastActive: true,
      broadcastRoomId: 'zip-live-482',
      broadcastJoinCode: '482-917',
      broadcastViewers: 28,
      transcriptionEnabled: false,

      reloading: false,
      lastCommand: null,
      commandLog: [],
    };

    if (notify) this.emit('reset');
  }

  buildLineRecord(segIdx, spoken, target) {
    const seg = DEMO_TRANSCRIPT_SEGMENTS[segIdx % DEMO_TRANSCRIPT_SEGMENTS.length];
    return {
      id: `line-${this.lineSeq++}`,
      segmentIndex: segIdx % DEMO_TRANSCRIPT_SEGMENTS.length,
      original: seg[spoken] || seg.en,
      translated: seg[target] || seg.fr,
      lang: target,
    };
  }

  rebuildExistingLineTranslations() {
    const spoken = this.state.spokenLanguage;
    const target = this.state.targetLanguage;
    const nextLines = this.state.captionLines.map((line) => {
      const seg = DEMO_TRANSCRIPT_SEGMENTS[line.segmentIndex];
      return {
        ...line,
        original: seg[spoken] || seg.en,
        translated: seg[target] || seg.fr,
        lang: target,
      };
    });
    this.state.captionLines = nextLines;
    const currentSeg = DEMO_TRANSCRIPT_SEGMENTS[this.segmentIndex % DEMO_TRANSCRIPT_SEGMENTS.length];
    const origWords = splitWords(currentSeg[spoken] || currentSeg.en);
    const transWords = splitWords(currentSeg[target] || currentSeg.fr);
    const progressRatio = origWords.length > 0 ? this.wordIndex / origWords.length : 0;
    const transCount = Math.min(transWords.length, Math.round(progressRatio * transWords.length));
    const transText = currentSeg[target] || currentSeg.fr;
    const isCjk = /[\u3040-\u30ff\u4e00-\u9faf]/.test(transText) && !transText.includes(' ');
    this.state.liveText = origWords.slice(0, this.wordIndex).join(' ');
    this.state.liveTranslatedText = transWords.slice(0, transCount).join(isCjk ? '' : ' ');
    const lastOrig = this.state.liveText || (nextLines[nextLines.length - 1]?.original ?? '');
    const lastTrans =
      this.state.liveTranslatedText || (nextLines[nextLines.length - 1]?.translated ?? '');
    this.state.lastWord = lastWordOf(lastOrig);
    this.state.lastTranslatedWord = lastWordOf(lastTrans);
  }

  setSpokenLanguage(code) {
    if (code !== 'en' && code !== 'fr') return;
    if (this.state.spokenLanguage === code) return;
    this.state.spokenLanguage = code;
    this.state.spokenDialect = code === 'fr' ? 'fr-CA' : 'en-CA';
    if (this.state.targetLanguage === code) {
      this.state.targetLanguage = code === 'fr' ? 'en' : 'fr';
      this.state.translationModelStatus = this.downloadedLanguages.has(this.state.targetLanguage)
        ? 'ready'
        : 'downloadable';
    }
    this.rebuildExistingLineTranslations();
    this.emit('state');
  }

  clearTransientTimers() {
    if (this.activityTimer) {
      clearTimeout(this.activityTimer);
      this.activityTimer = null;
    }
    if (this.downloadTimer) {
      clearInterval(this.downloadTimer);
      this.downloadTimer = null;
    }
    if (this.reloadTimer) {
      clearTimeout(this.reloadTimer);
      this.reloadTimer = null;
    }
  }

  startStream(intervalMs = 340) {
    if (!this.streamTimer) {
      this.streamTimer = setInterval(() => {
        if (this.state.captionState === 'running') {
          this.tickWord();
        }
      }, intervalMs);
    }
    if (!this.meterTimer) {
      this.meterTimer = setInterval(() => {
        this.tickAudioMeter();
      }, 120);
    }
  }

  stopStream() {
    if (this.streamTimer) {
      clearInterval(this.streamTimer);
      this.streamTimer = null;
    }
    if (this.meterTimer) {
      clearInterval(this.meterTimer);
      this.meterTimer = null;
    }
  }

  tickAudioMeter() {
    const active = this.state.captionState === 'running' || Boolean(this.state.broadcastActive);
    if (!active) {
      if (this.state.audioLevel !== 0 || this.state.audioPeakLevel !== 0) {
        this.state.audioLevel = 0;
        this.state.audioPeakLevel = 0;
        this.audioPeakExpiresAt = 0;
        this.emit('meter');
      }
      return;
    }

    this.meterPhase += 0.55;
    const envelope =
      0.52 +
      0.24 * Math.sin(this.meterPhase) +
      0.16 * Math.sin(this.meterPhase * 2.3 + 0.8) +
      0.1 * Math.cos(this.meterPhase * 0.43);
    const activityBoost = this.state.captionActivity ? 18 : -8;
    const rawLevel = Math.round(envelope * 78 + activityBoost);
    const nextLevel = Math.max(8, Math.min(96, rawLevel));

    const now = Date.now();
    let nextPeak = this.state.audioPeakLevel;
    if (nextLevel >= nextPeak) {
      nextPeak = nextLevel;
      this.audioPeakExpiresAt = now + 800;
    } else if (now >= this.audioPeakExpiresAt) {
      nextPeak = nextLevel;
      this.audioPeakExpiresAt = now + 800;
    }

    if (nextLevel !== this.state.audioLevel || nextPeak !== this.state.audioPeakLevel) {
      this.state.audioLevel = nextLevel;
      this.state.audioPeakLevel = nextPeak;
      this.emit('meter');
    }
  }

  destroy() {
    this.stopStream();
    this.clearTransientTimers();
    this.listeners.clear();
  }

  pulseActivity() {
    this.state.captionActivity = true;
    if (this.activityTimer) clearTimeout(this.activityTimer);
    this.activityTimer = setTimeout(() => {
      this.state.captionActivity = false;
      this.activityTimer = null;
      this.emit('tick');
    }, 650);
  }

  tickWord() {
    if (this.state.captionState !== 'running') return;
    const spoken = this.state.spokenLanguage;
    const target = this.state.targetLanguage;
    const seg = DEMO_TRANSCRIPT_SEGMENTS[this.segmentIndex % DEMO_TRANSCRIPT_SEGMENTS.length];
    const origText = seg[spoken] || seg.en;
    const transText = seg[target] || seg.fr;
    const origWords = splitWords(origText);
    const transWords = splitWords(transText);
    const isCjk = /[\u3040-\u30ff\u4e00-\u9faf]/.test(transText) && !transText.includes(' ');

    if (this.wordIndex < origWords.length) {
      this.wordIndex += 1;
      const ratio = this.wordIndex / origWords.length;
      const transCount = Math.min(transWords.length, Math.max(1, Math.round(ratio * transWords.length)));
      this.state.liveText = origWords.slice(0, this.wordIndex).join(' ');
      this.state.liveTranslatedText = transWords.slice(0, transCount).join(isCjk ? '' : ' ');
      this.state.lastWord = lastWordOf(this.state.liveText);
      this.state.lastTranslatedWord = isCjk
        ? transWords[transCount - 1] || ''
        : lastWordOf(this.state.liveTranslatedText);
      this.pulseActivity();
      this.emit('tick');
    } else {
      const record = this.buildLineRecord(this.segmentIndex, spoken, target);
      const next = [...this.state.captionLines, record];
      this.state.captionLines = next.slice(-Math.max(1, this.state.renderHistory));
      this.state.liveText = '';
      this.state.liveTranslatedText = '';
      this.segmentIndex = (this.segmentIndex + 1) % DEMO_TRANSCRIPT_SEGMENTS.length;
      this.wordIndex = 0;
      this.emit('tick');
    }
  }

  recordCommand(action, params = {}) {
    const cmd = {
      v: PROTOCOL_VERSION,
      type: 'command',
      action,
      params,
    };
    this.state.lastCommand = cmd;
    this.state.commandLog = [cmd, ...this.state.commandLog].slice(0, 6);
    return cmd;
  }

  triggerModelDownload() {
    if (this.state.translationModelStatus !== 'downloadable') return false;
    const lang = this.state.targetLanguage;
    this.state.translationModelStatus = 'downloading';
    this.state.translationDownloadProgress = 0;
    this.emit('state');

    if (this.downloadTimer) clearInterval(this.downloadTimer);
    let pct = 0;
    this.downloadTimer = setInterval(() => {
      pct += 25;
      if (pct >= 100) {
        clearInterval(this.downloadTimer);
        this.downloadTimer = null;
        this.downloadedLanguages.add(lang);
        this.state.translationDownloadProgress = 100;
        this.state.translationModelStatus = 'ready';
        this.emit('state');
      } else {
        this.state.translationDownloadProgress = pct;
        this.emit('tick');
      }
    }, 320);
    return true;
  }

  restartBroadcast() {
    this.state.broadcastActive = true;
    this.state.obsStatus = 'streaming';
    this.emit('state');
  }

  executeAction(actionId, options = {}) {
    if (!actionId) return null;

    if (actionId === 'trigger_model_download') {
      if (this.state.translationModelStatus === 'downloadable') {
        this.triggerModelDownload();
      }
      return this.recordCommand('translation_model_status', {});
    }

    const s = this.state;
    let cmd = null;

    switch (actionId) {
      case 'listen_control': {
        const mode = options.mode || 'toggle';
        cmd = this.recordCommand('listen', { mode });
        if (mode === 'start') {
          s.captionState = 'running';
        } else if (mode === 'stop') {
          s.captionState = 'stopped';
        } else {
          s.captionState = s.captionState === 'stopped' ? 'running' : 'stopped';
        }
        break;
      }

      case 'pause_control': {
        const mode = options.mode || 'toggle';
        cmd = this.recordCommand('pause', { mode });
        if (s.captionState === 'stopped') {
          if (mode === 'resume' || mode === 'toggle') s.captionState = 'running';
        } else if (mode === 'pause') {
          s.captionState = 'paused';
        } else if (mode === 'resume') {
          s.captionState = 'running';
        } else {
          s.captionState = s.captionState === 'paused' ? 'running' : 'paused';
        }
        break;
      }

      case 'clear_screen': {
        cmd = this.recordCommand('clear_screen', {});
        s.captionLines = [];
        s.liveText = '';
        s.liveTranslatedText = '';
        s.lastWord = '';
        s.lastTranslatedWord = '';
        this.wordIndex = 0;
        break;
      }

      case 'translation_enable': {
        const mode = options.mode || 'toggle';
        cmd = this.recordCommand('translation_enable', { mode });
        const target = mode === 'toggle' ? !s.translationEnabled : mode === 'on';
        s.translationEnabled = target;
        if (!target) {
          s.translationMode = 'off';
        } else if (s.translationMode === 'off') {
          s.translationMode = 'split';
        }
        break;
      }

      case 'translation_mode': {
        let mode = options.mode || 'cycle';
        cmd = this.recordCommand('translation_mode', { mode });
        if (mode === 'cycle') {
          const idx = TRANSLATION_MODE_CYCLE.indexOf(s.translationMode);
          mode = TRANSLATION_MODE_CYCLE[(idx + 1) % TRANSLATION_MODE_CYCLE.length];
        }
        s.translationMode = mode;
        s.translationEnabled = mode !== 'off';
        break;
      }

      case 'translation_target_language': {
        const lang = options.language;
        if (!lang || !LANGUAGE_BY_ID.has(lang)) return null;
        cmd = this.recordCommand('translation_target_language', { language: lang });
        if (this.downloadTimer) {
          clearInterval(this.downloadTimer);
          this.downloadTimer = null;
        }
        s.targetLanguage = lang;
        s.translationEnabled = true;
        if (s.translationMode === 'off') s.translationMode = 'split';
        s.translationDownloadProgress = 0;
        s.translationModelStatus = this.downloadedLanguages.has(lang) ? 'ready' : 'downloadable';
        this.rebuildExistingLineTranslations();
        break;
      }

      case 'translation_orientation': {
        const orientation = options.orientation || 'toggle';
        cmd = this.recordCommand('translation_orientation', { orientation });
        if (orientation === 'toggle') {
          s.splitOrientation = s.splitOrientation === 'vertical' ? 'horizontal' : 'vertical';
        } else {
          s.splitOrientation = orientation;
        }
        break;
      }

      case 'translation_swap_panes': {
        cmd = this.recordCommand('translation_swap_panes', {});
        s.paneOrder = s.paneOrder === 'original-first' ? 'translated-first' : 'original-first';
        break;
      }

      case 'pip_toggle': {
        const mode = options.mode || 'toggle';
        cmd = this.recordCommand('pip_toggle', {
          mode,
          shortcutKey: options.shortcutKey || '',
          focusDelayMs: options.focusDelayMs ?? 150,
        });
        if (mode === 'open') {
          s.pipActive = true;
        } else if (mode === 'close') {
          s.pipActive = false;
        } else {
          s.pipActive = !s.pipActive;
        }
        break;
      }

      case 'pip_close': {
        cmd = this.recordCommand('pip_close', {});
        s.pipActive = false;
        break;
      }

      case 'pip_content': {
        let content = options.content || 'cycle';
        cmd = this.recordCommand('pip_content', { content });
        if (content === 'cycle') {
          const idx = PIP_CONTENT_CYCLE.indexOf(s.pipContent);
          content = PIP_CONTENT_CYCLE[(idx + 1) % PIP_CONTENT_CYCLE.length];
        }
        s.pipContent = content;
        break;
      }

      case 'text_size': {
        const dir = options.direction === 'decrease' ? -1 : 1;
        cmd = this.recordCommand('text_size', {
          direction: options.direction === 'decrease' ? 'decrease' : 'increase',
        });
        s.textSizeIndex = Math.max(0, Math.min(TEXT_SIZES.length - 1, s.textSizeIndex + dir));
        break;
      }

      case 'line_height': {
        const dir = options.direction === 'decrease' ? -1 : 1;
        cmd = this.recordCommand('line_height', {
          direction: options.direction === 'decrease' ? 'decrease' : 'increase',
        });
        s.lineHeightIndex = Math.max(0, Math.min(LINE_HEIGHTS.length - 1, s.lineHeightIndex + dir));
        break;
      }

      case 'render_history': {
        const dir = options.direction === 'decrease' ? -1 : 1;
        cmd = this.recordCommand('render_history', {
          direction: options.direction === 'decrease' ? 'decrease' : 'increase',
        });
        s.renderHistory = Math.max(1, Math.min(25, s.renderHistory + dir));
        if (s.captionLines.length > s.renderHistory) {
          s.captionLines = s.captionLines.slice(-s.renderHistory);
        }
        break;
      }

      case 'text_flow': {
        const flow = options.flow || 'toggle';
        cmd = this.recordCommand('text_flow', { flow });
        if (flow === 'toggle') {
          s.textFlow = s.textFlow === 'top-down' ? 'bottom-up' : 'top-down';
        } else {
          s.textFlow = flow;
        }
        break;
      }

      case 'tab_focus': {
        cmd = this.recordCommand('tab_focus', {
          openIfMissing: options.openIfMissing !== false,
        });
        s.tabOpen = true;
        s.tabFocused = true;
        break;
      }

      case 'tab_reload': {
        cmd = this.recordCommand('tab_reload', {});
        s.reloading = true;
        if (this.reloadTimer) clearTimeout(this.reloadTimer);
        this.reloadTimer = setTimeout(() => {
          s.reloading = false;
          this.reloadTimer = null;
          this.emit('state');
        }, 700);
        break;
      }

      case 'window_state': {
        const requested = options.state || 'toggle_fullscreen';
        cmd = this.recordCommand('window_state', { state: requested });
        if (requested === 'toggle_fullscreen') {
          s.windowState = s.windowState === 'fullscreen' ? 'normal' : 'fullscreen';
        } else {
          s.windowState = requested;
        }
        if (s.windowState === 'fullscreen') s.isPopout = false;
        break;
      }

      case 'window_popout': {
        const mode = options.mode || 'toggle';
        cmd = this.recordCommand('window_popout', {
          mode,
          ...(options.useBounds ? { width: 640, height: 320 } : {}),
        });
        if (mode === 'popout') {
          s.isPopout = true;
        } else if (mode === 'dock') {
          s.isPopout = false;
        } else {
          s.isPopout = !s.isPopout;
        }
        if (s.isPopout) s.windowState = 'normal';
        break;
      }

      case 'tab_navigate': {
        const route = options.route || '/';
        cmd = this.recordCommand('tab_navigate', { route });
        s.tabRoute = ROUTE_MAP[route] || 'captions';
        break;
      }

      case 'broadcast_start': {
        const roomMode = options.roomMode || 'default';
        const roomId = String(options.roomId || '').trim();
        const requireJoinCode = options.requireJoinCode || 'default';
        const autoAcceptModal = options.autoAcceptModal !== false;
        cmd = this.recordCommand('broadcast_start', {
          roomMode,
          roomId,
          requireJoinCode,
          autoAcceptModal,
        });
        s.broadcastActive = true;
        s.tabRoute = 'broadcast';
        s.captionState = 'running';
        s.obsStatus = 'streaming';
        s.broadcastRoomId =
          roomMode === 'specific' && roomId ? roomId : 'zip-live-482';
        s.broadcastJoinCode = requireJoinCode === 'none' ? '' : '482-917';
        s.broadcastViewers = 28;
        break;
      }

      case 'broadcast_toggle': {
        if (s.broadcastActive) {
          cmd = this.recordCommand('broadcast_end', {
            confirm: options.confirmEnd !== false,
          });
          s.broadcastActive = false;
          s.obsStatus = 'connected';
          s.broadcastViewers = 0;
        } else {
          const roomMode = options.roomMode || 'default';
          const roomId = String(options.roomId || '').trim();
          const requireJoinCode = options.requireJoinCode || 'default';
          const autoAcceptModal = options.autoAcceptModal !== false;
          cmd = this.recordCommand('broadcast_start', {
            roomMode,
            roomId,
            requireJoinCode,
            autoAcceptModal,
          });
          s.broadcastActive = true;
          s.tabRoute = 'broadcast';
          s.captionState = 'running';
          s.obsStatus = 'streaming';
          s.broadcastRoomId =
            roomMode === 'specific' && roomId ? roomId : 'zip-live-482';
          s.broadcastJoinCode = requireJoinCode === 'none' ? '' : '482-917';
          s.broadcastViewers = 28;
        }
        break;
      }

      case 'broadcast_end': {
        cmd = this.recordCommand('broadcast_end', { confirm: options.confirm !== false });
        s.broadcastActive = false;
        s.obsStatus = 'connected';
        s.broadcastViewers = 0;
        break;
      }

      default:
        return null;
    }

    this.emit('action', { actionId, options, command: cmd });
    return cmd;
  }

  getVariables() {
    const s = this.state;
    const latestLine = s.captionLines[s.captionLines.length - 1];
    return {
      // Connection & Browser / Tab
      connection_state: s.connectionState,
      tab_open: s.tabOpen,
      tab_focused: s.tabFocused,
      tab_route: s.tabRoute,
      window_state: s.windowState,
      is_popout: s.isPopout,

      // Recognition & Audio
      caption_state: s.captionState,
      recognition_error: s.recognitionError,
      recognition_engine: s.recognitionEngine,
      spoken_language: s.spokenLanguage,
      spoken_dialect: s.spokenDialect,
      audio_level: s.audioLevel,
      audio_active: s.audioLevel > 0,

      // Captions
      last_word: s.lastWord,
      last_translated_word: s.lastTranslatedWord,
      live_text: s.liveText,
      live_translated_text: s.liveTranslatedText,
      last_line: latestLine?.original || '',
      last_translated_line: latestLine?.translated || '',

      // Translation
      translation_enabled: s.translationEnabled,
      translation_mode: s.translationMode,
      target_language: s.targetLanguage,
      split_orientation: s.splitOrientation,
      pane_order: s.paneOrder,
      translation_model_status: s.translationModelStatus,
      translation_download_progress: s.translationDownloadProgress,

      // Document PiP & Fullscreen
      pip_supported: s.pipSupported,
      pip_active: s.pipActive,
      pip_content: s.pipContent,
      toggle_pip_shortcut: s.togglePipShortcut,
      fullscreen_active: s.fullscreenActive,

      // Display & Layout
      text_size: TEXT_SIZES[s.textSizeIndex].id,
      line_height: LINE_HEIGHTS[s.lineHeightIndex].id,
      render_history: s.renderHistory,
      text_flow: s.textFlow,
      theme: s.theme,
      font_family: s.fontFamily,
      shortcuts_enabled: s.shortcutsEnabled,

      // OBS & Broadcast
      obs_status: s.obsStatus,
      obs_feed: s.obsFeed,
      broadcast_active: s.broadcastActive,
      broadcast_room_id: s.broadcastActive ? s.broadcastRoomId : '',
      broadcast_join_code: s.broadcastActive ? s.broadcastJoinCode : '',
      broadcast_viewers: s.broadcastActive ? s.broadcastViewers : 0,
      transcription_enabled: s.transcriptionEnabled,
    };
  }
}
