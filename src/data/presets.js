import { TRANSLATION_LANGUAGES } from './captions.js';

export const COLORS = {
  black: '#000000',
  white: '#ffffff',
  green: '#00aa55',
  brightGreen: '#00dc64',
  amber: '#eba500',
  red: '#c82828',
  blue: '#236ed2',
  indigo: '#5546b9',
  purple: '#8241b4',
  teal: '#009196',
  slate: '#323a46',
  darkBg: '#14181e',
};

export const CATEGORIES = [
  { id: 'all', labelKey: 'catAll' },
  { id: 'core', labelKey: 'catCore' },
  { id: 'translation', labelKey: 'catTranslation' },
  { id: 'languages', labelKey: 'catLanguages' },
  { id: 'pip', labelKey: 'catPip' },
  { id: 'display', labelKey: 'catDisplay' },
  { id: 'window', labelKey: 'catWindow' },
  { id: 'obs', labelKey: 'catObs' },
];

export const DECK_SIZES = {
  mini: { id: 'mini', cols: 3, rows: 2, count: 6, labelKey: 'deckMini', modelKey: 'deckModelMini' },
  standard: {
    id: 'standard',
    cols: 5,
    rows: 3,
    count: 15,
    labelKey: 'deckStandard',
    modelKey: 'deckModelStandard',
  },
  xl: { id: 'xl', cols: 8, rows: 4, count: 32, labelKey: 'deckXl', modelKey: 'deckModelXl' },
};

function makePreset(def) {
  return {
    id: def.id,
    category: def.category,
    nameKey: def.nameKey || def.id,
    descKey: def.descKey || def.id,
    langCode: def.langCode || null,
    langLabel: def.langLabel || null,
    action: def.action || null,
    isToggle: Boolean(def.isToggle),
    renderButton: def.renderButton,
  };
}

const CORE_PRESETS = [
  makePreset({
    id: 'listen_toggle',
    category: 'core',
    isToggle: true,
    action: { actionId: 'listen_control', options: { mode: 'toggle' } },
    renderButton(state) {
      if (state.captionState === 'running') {
        return { text: 'LIVE\nSTOP', bgcolor: COLORS.green, color: COLORS.white, active: true };
      }
      if (state.captionState === 'paused') {
        return { text: 'PAUSED\nSTOP', bgcolor: COLORS.amber, color: COLORS.black, active: true };
      }
      if (state.captionState === 'error') {
        return { text: 'MIC\nERROR', bgcolor: COLORS.red, color: COLORS.white, active: false };
      }
      return {
        text: `LISTEN\n${state.captionState}`,
        bgcolor: COLORS.slate,
        color: COLORS.white,
        active: false,
      };
    },
  }),
  makePreset({
    id: 'listen_with_meter',
    category: 'core',
    isToggle: true,
    action: { actionId: 'listen_control', options: { mode: 'toggle' } },
    renderButton(state) {
      const meter = {
        style: 'right',
        level: state.audioLevel || 0,
        peak: state.audioPeakLevel || 0,
      };
      if (state.captionState === 'running') {
        return {
          text: 'LIVE\nSTOP',
          bgcolor: COLORS.green,
          color: COLORS.white,
          active: true,
          meter,
        };
      }
      if (state.captionState === 'paused') {
        return {
          text: 'PAUSED\nSTOP',
          bgcolor: COLORS.amber,
          color: COLORS.black,
          active: true,
          meter,
        };
      }
      if (state.captionState === 'error') {
        return {
          text: 'MIC\nERROR',
          bgcolor: COLORS.red,
          color: COLORS.white,
          active: false,
          meter,
        };
      }
      return {
        text: `LISTEN\n${state.captionState}`,
        bgcolor: COLORS.slate,
        color: COLORS.white,
        active: false,
        meter,
      };
    },
  }),
  makePreset({
    id: 'audio_meter',
    category: 'core',
    action: null,
    renderButton(state) {
      const active = state.captionState === 'running' || Boolean(state.broadcastActive);
      const level = state.audioLevel || 0;
      const isHot = level >= 85;
      const isSilent = active && level < 5;
      return {
        text: `MIC\n${level}%`,
        bgcolor: isHot ? COLORS.red : isSilent ? COLORS.amber : COLORS.darkBg,
        color: isSilent ? COLORS.black : COLORS.white,
        active: active && level > 0,
        meter: {
          style: 'bottom',
          level,
          peak: state.audioPeakLevel || 0,
        },
      };
    },
  }),
  makePreset({
    id: 'pause_toggle',
    category: 'core',
    isToggle: true,
    action: { actionId: 'pause_control', options: { mode: 'toggle' } },
    renderButton(state) {
      if (state.captionState === 'paused') {
        return { text: 'PAUSED\nRESUME', bgcolor: COLORS.amber, color: COLORS.black, active: true };
      }
      if (state.captionState === 'running') {
        return { text: 'RUNNING\nPAUSE', bgcolor: COLORS.green, color: COLORS.white, active: true };
      }
      return { text: 'PAUSE\nRESUME', bgcolor: COLORS.slate, color: COLORS.white, active: false };
    },
  }),
  makePreset({
    id: 'clear_screen',
    category: 'core',
    action: { actionId: 'clear_screen', options: {} },
    renderButton() {
      return { text: 'CLEAR\nSCREEN', bgcolor: COLORS.red, color: COLORS.white, active: false };
    },
  }),
  makePreset({
    id: 'last_word_monitor',
    category: 'core',
    action: null,
    renderButton(state) {
      return {
        text: state.lastWord || '—',
        bgcolor: state.captionActivity ? COLORS.teal : COLORS.darkBg,
        color: COLORS.white,
        active: Boolean(state.captionActivity),
        compact: true,
      };
    },
  }),
  makePreset({
    id: 'last_translated_word_monitor',
    category: 'core',
    action: null,
    renderButton(state) {
      const lang = (state.targetLanguage || '—').toUpperCase();
      return {
        text: `${lang}\n${state.lastTranslatedWord || '—'}`,
        bgcolor: state.translationEnabled ? COLORS.indigo : COLORS.darkBg,
        color: COLORS.white,
        active: Boolean(state.translationEnabled),
        compact: true,
      };
    },
  }),
  makePreset({
    id: 'extension_status',
    category: 'core',
    action: { actionId: 'tab_focus', options: { openIfMissing: true } },
    renderButton(state) {
      if (state.connectionState !== 'connected') {
        return {
          text: `ZC\n${state.connectionState}`,
          bgcolor: COLORS.red,
          color: COLORS.white,
          active: false,
        };
      }
      if (!state.tabOpen) {
        return { text: 'NO TAB\nOPEN', bgcolor: COLORS.amber, color: COLORS.black, active: false };
      }
      return { text: 'READY\nFOCUS', bgcolor: COLORS.green, color: COLORS.white, active: true };
    },
  }),

  // --- Translation ---
  makePreset({
    id: 'translation_toggle',
    category: 'translation',
    isToggle: true,
    action: { actionId: 'translation_enable', options: { mode: 'toggle' } },
    renderButton(state) {
      if (state.translationModelStatus === 'failing') {
        return { text: 'TRANS\nERROR', bgcolor: COLORS.red, color: COLORS.white, active: false };
      }
      if (state.translationModelStatus === 'downloadable') {
        return {
          text: 'DL MODEL\nIN CHROME',
          bgcolor: COLORS.amber,
          color: COLORS.black,
          active: false,
          compact: true,
        };
      }
      if (state.translationEnabled) {
        return {
          text: `TRANS ON\n${(state.targetLanguage || '').toUpperCase()}`,
          bgcolor: COLORS.indigo,
          color: COLORS.white,
          active: true,
        };
      }
      return { text: 'TRANS\nOFF', bgcolor: COLORS.slate, color: COLORS.white, active: false };
    },
  }),
  makePreset({
    id: 'translation_mode_split',
    category: 'translation',
    isToggle: true,
    action: { actionId: 'translation_mode', options: { mode: 'split' } },
    renderButton(state) {
      const active = state.translationMode === 'split';
      return {
        text: 'MODE\nSPLIT',
        bgcolor: active ? COLORS.indigo : COLORS.slate,
        color: COLORS.white,
        active,
      };
    },
  }),
  makePreset({
    id: 'translation_mode_translated',
    category: 'translation',
    isToggle: true,
    action: { actionId: 'translation_mode', options: { mode: 'translated-only' } },
    renderButton(state) {
      const active = state.translationMode === 'translated-only';
      return {
        text: 'MODE\nTRANS',
        bgcolor: active ? COLORS.indigo : COLORS.slate,
        color: COLORS.white,
        active,
      };
    },
  }),
  makePreset({
    id: 'translation_mode_original',
    category: 'translation',
    isToggle: true,
    action: { actionId: 'translation_mode', options: { mode: 'original-only' } },
    renderButton(state) {
      const active = state.translationMode === 'original-only';
      return {
        text: 'MODE\nORIG',
        bgcolor: active ? COLORS.indigo : COLORS.slate,
        color: COLORS.white,
        active,
      };
    },
  }),
  makePreset({
    id: 'translation_mode_cycle',
    category: 'translation',
    isToggle: true,
    action: { actionId: 'translation_mode', options: { mode: 'cycle' } },
    renderButton(state) {
      const labels = {
        split: 'MODE\nSPLIT',
        'translated-only': 'MODE\nTRANS',
        'original-only': 'MODE\nORIG',
        off: 'MODE\nOFF',
      };
      const active = state.translationMode !== 'off';
      return {
        text: labels[state.translationMode] || `MODE\n${state.translationMode}`,
        bgcolor: active ? COLORS.indigo : COLORS.slate,
        color: COLORS.white,
        active,
      };
    },
  }),
  makePreset({
    id: 'translation_orientation_toggle',
    category: 'translation',
    isToggle: true,
    action: { actionId: 'translation_orientation', options: { orientation: 'toggle' } },
    renderButton(state) {
      if (state.splitOrientation === 'horizontal') {
        return {
          text: 'SPLIT\nSIDE/SIDE',
          bgcolor: COLORS.indigo,
          color: COLORS.white,
          active: true,
          compact: true,
        };
      }
      return { text: 'SPLIT\nSTACKED', bgcolor: COLORS.slate, color: COLORS.white, active: false };
    },
  }),
  makePreset({
    id: 'translation_swap_panes',
    category: 'translation',
    action: { actionId: 'translation_swap_panes', options: {} },
    renderButton() {
      return { text: 'SWAP\nPANES', bgcolor: COLORS.slate, color: COLORS.white, active: false };
    },
  }),
  makePreset({
    id: 'translation_model_status',
    category: 'translation',
    action: { actionId: 'trigger_model_download', options: {} },
    renderButton(state) {
      if (state.translationModelStatus === 'ready') {
        return { text: 'MODEL\nready', bgcolor: COLORS.green, color: COLORS.white, active: true };
      }
      if (state.translationModelStatus === 'downloadable') {
        return {
          text: 'DL MODEL\nIN CHROME',
          bgcolor: COLORS.amber,
          color: COLORS.black,
          active: false,
          compact: true,
        };
      }
      if (state.translationModelStatus === 'downloading') {
        return {
          text: `DL ${state.translationDownloadProgress}%`,
          bgcolor: COLORS.blue,
          color: COLORS.white,
          active: true,
        };
      }
      if (state.translationModelStatus === 'failing') {
        return { text: 'TRANS\nERROR', bgcolor: COLORS.red, color: COLORS.white, active: false };
      }
      return {
        text: `MODEL\n${state.translationModelStatus}`,
        bgcolor: COLORS.slate,
        color: COLORS.white,
        active: false,
        compact: true,
      };
    },
  }),

  // --- Document PiP ---
  makePreset({
    id: 'pip_toggle',
    category: 'pip',
    isToggle: true,
    action: {
      actionId: 'pip_toggle',
      options: { mode: 'toggle', shortcutKey: '', focusDelayMs: 150 },
    },
    renderButton(state) {
      if (state.pipActive) {
        return { text: 'CLOSE\nPiP', bgcolor: COLORS.teal, color: COLORS.white, active: true };
      }
      return { text: 'OPEN\nPiP', bgcolor: COLORS.slate, color: COLORS.white, active: false };
    },
  }),
  makePreset({
    id: 'pip_close',
    category: 'pip',
    action: { actionId: 'pip_close', options: {} },
    renderButton(state) {
      if (state.pipActive) {
        return { text: 'CLOSE\nPiP', bgcolor: COLORS.teal, color: COLORS.white, active: true };
      }
      return { text: 'PiP\nCLOSED', bgcolor: COLORS.slate, color: COLORS.white, active: false };
    },
  }),
  makePreset({
    id: 'pip_feed_original',
    category: 'pip',
    isToggle: true,
    action: { actionId: 'pip_content', options: { content: 'original' } },
    renderButton(state) {
      const active = state.pipContent === 'original';
      return {
        text: 'PiP\nORIG',
        bgcolor: active ? COLORS.teal : COLORS.slate,
        color: COLORS.white,
        active,
      };
    },
  }),
  makePreset({
    id: 'pip_feed_translated',
    category: 'pip',
    isToggle: true,
    action: { actionId: 'pip_content', options: { content: 'translated' } },
    renderButton(state) {
      const active = state.pipContent === 'translated';
      return {
        text: 'PiP\nTRANS',
        bgcolor: active ? COLORS.teal : COLORS.slate,
        color: COLORS.white,
        active,
      };
    },
  }),
  makePreset({
    id: 'pip_feed_split',
    category: 'pip',
    isToggle: true,
    action: { actionId: 'pip_content', options: { content: 'split' } },
    renderButton(state) {
      const active = state.pipContent === 'split';
      return {
        text: 'PiP\nSPLIT',
        bgcolor: active ? COLORS.teal : COLORS.slate,
        color: COLORS.white,
        active,
      };
    },
  }),
  makePreset({
    id: 'pip_feed_cycle',
    category: 'pip',
    action: { actionId: 'pip_content', options: { content: 'cycle' } },
    renderButton(state) {
      const label =
        state.pipContent === 'original'
          ? 'ORIG'
          : state.pipContent === 'translated'
            ? 'TRANS'
            : 'SPLIT';
      return {
        text: `PiP\n${label}`,
        bgcolor: state.pipActive ? COLORS.teal : COLORS.slate,
        color: COLORS.white,
        active: Boolean(state.pipActive),
      };
    },
  }),

  // --- Display & Layout ---
  makePreset({
    id: 'text_size_inc',
    category: 'display',
    action: { actionId: 'text_size', options: { direction: 'increase' } },
    renderButton() {
      return { text: 'SIZE +', bgcolor: COLORS.blue, color: COLORS.white, active: false };
    },
  }),
  makePreset({
    id: 'text_size_dec',
    category: 'display',
    action: { actionId: 'text_size', options: { direction: 'decrease' } },
    renderButton() {
      return { text: 'SIZE -', bgcolor: COLORS.blue, color: COLORS.white, active: false };
    },
  }),
  makePreset({
    id: 'line_height_inc',
    category: 'display',
    action: { actionId: 'line_height', options: { direction: 'increase' } },
    renderButton() {
      return { text: 'LINE +', bgcolor: COLORS.blue, color: COLORS.white, active: false };
    },
  }),
  makePreset({
    id: 'line_height_dec',
    category: 'display',
    action: { actionId: 'line_height', options: { direction: 'decrease' } },
    renderButton() {
      return { text: 'LINE -', bgcolor: COLORS.blue, color: COLORS.white, active: false };
    },
  }),
  makePreset({
    id: 'history_inc',
    category: 'display',
    action: { actionId: 'render_history', options: { direction: 'increase' } },
    renderButton(state) {
      return {
        text: `HIST +\n${state.renderHistory}`,
        bgcolor: COLORS.blue,
        color: COLORS.white,
        active: false,
      };
    },
  }),
  makePreset({
    id: 'history_dec',
    category: 'display',
    action: { actionId: 'render_history', options: { direction: 'decrease' } },
    renderButton(state) {
      return {
        text: `HIST -\n${state.renderHistory}`,
        bgcolor: COLORS.blue,
        color: COLORS.white,
        active: false,
      };
    },
  }),
  makePreset({
    id: 'text_flow_toggle',
    category: 'display',
    isToggle: true,
    action: { actionId: 'text_flow', options: { flow: 'toggle' } },
    renderButton(state) {
      if (state.textFlow === 'top-down') {
        return { text: 'FLOW\nDOWN', bgcolor: COLORS.blue, color: COLORS.white, active: true };
      }
      return { text: 'FLOW\nUP', bgcolor: COLORS.slate, color: COLORS.white, active: false };
    },
  }),

  // --- Window & Browser ---
  makePreset({
    id: 'tab_focus',
    category: 'window',
    action: { actionId: 'tab_focus', options: { openIfMissing: true } },
    renderButton() {
      return { text: 'FOCUS\nAPP', bgcolor: COLORS.slate, color: COLORS.white, active: false };
    },
  }),
  makePreset({
    id: 'tab_reload',
    category: 'window',
    action: { actionId: 'tab_reload', options: {} },
    renderButton() {
      return { text: 'RELOAD\nTAB', bgcolor: COLORS.amber, color: COLORS.black, active: false };
    },
  }),
  makePreset({
    id: 'window_fullscreen',
    category: 'window',
    isToggle: true,
    action: { actionId: 'window_state', options: { state: 'toggle_fullscreen' } },
    renderButton(state) {
      if (state.windowState === 'fullscreen') {
        return { text: 'EXIT\nFULL', bgcolor: COLORS.blue, color: COLORS.white, active: true };
      }
      return { text: 'FULL\nSCREEN', bgcolor: COLORS.slate, color: COLORS.white, active: false };
    },
  }),
  makePreset({
    id: 'window_popout',
    category: 'window',
    isToggle: true,
    action: { actionId: 'window_popout', options: { mode: 'toggle', useBounds: false } },
    renderButton(state) {
      if (state.isPopout) {
        return { text: 'DOCK\nWINDOW', bgcolor: COLORS.teal, color: COLORS.white, active: true };
      }
      return { text: 'POPOUT\nWINDOW', bgcolor: COLORS.slate, color: COLORS.white, active: false };
    },
  }),
  makePreset({
    id: 'nav_captions',
    category: 'window',
    isToggle: true,
    action: { actionId: 'tab_navigate', options: { route: '/' } },
    renderButton(state) {
      const active = state.tabRoute === 'captions';
      return {
        text: 'GO\nCAPTIONS',
        bgcolor: active ? COLORS.blue : COLORS.slate,
        color: COLORS.white,
        active,
        compact: true,
      };
    },
  }),
  makePreset({
    id: 'nav_broadcast',
    category: 'window',
    isToggle: true,
    action: { actionId: 'tab_navigate', options: { route: '/stream' } },
    renderButton(state) {
      const active = state.tabRoute === 'broadcast';
      return {
        text: 'GO\nSHARE',
        bgcolor: active ? COLORS.blue : COLORS.slate,
        color: COLORS.white,
        active,
      };
    },
  }),
  makePreset({
    id: 'nav_settings',
    category: 'window',
    isToggle: true,
    action: { actionId: 'tab_navigate', options: { route: '/settings' } },
    renderButton(state) {
      const active = state.tabRoute === 'settings';
      return {
        text: 'GO\nSETTINGS',
        bgcolor: active ? COLORS.amber : COLORS.slate,
        color: active ? COLORS.black : COLORS.white,
        active,
        compact: true,
      };
    },
  }),

  // --- OBS & Broadcast ---
  makePreset({
    id: 'obs_status_monitor',
    category: 'obs',
    action: null,
    renderButton(state) {
      const map = {
        streaming: COLORS.green,
        connected: COLORS.blue,
        error: COLORS.red,
      };
      return {
        text: `OBS\n${state.obsStatus}`,
        bgcolor: map[state.obsStatus] || COLORS.slate,
        color: COLORS.white,
        active: state.obsStatus === 'streaming',
        compact: true,
      };
    },
  }),
  makePreset({
    id: 'broadcast_join_code',
    category: 'obs',
    action: null,
    renderButton(state) {
      return {
        text: `JOIN\n${state.broadcastActive ? state.broadcastJoinCode : 'OFF'}`,
        bgcolor: state.broadcastActive ? COLORS.red : COLORS.darkBg,
        color: COLORS.white,
        active: Boolean(state.broadcastActive),
        compact: true,
      };
    },
  }),
  makePreset({
    id: 'broadcast_start',
    category: 'obs',
    action: {
      actionId: 'broadcast_start',
      options: {
        roomMode: 'default',
        roomId: '',
        requireJoinCode: 'default',
        autoAcceptModal: true,
      },
    },
    renderButton(state) {
      if (state.broadcastActive) {
        return {
          text: `LIVE\n${state.broadcastJoinCode || 'ON'}`,
          bgcolor: COLORS.red,
          color: COLORS.white,
          active: true,
          compact: true,
        };
      }
      return { text: 'START\nSHARE', bgcolor: COLORS.teal, color: COLORS.white, active: false };
    },
  }),
  makePreset({
    id: 'broadcast_toggle',
    category: 'obs',
    isToggle: true,
    action: {
      actionId: 'broadcast_toggle',
      options: {
        roomMode: 'default',
        roomId: '',
        requireJoinCode: 'default',
        autoAcceptModal: true,
        confirmEnd: true,
      },
    },
    renderButton(state) {
      if (state.broadcastActive) {
        return {
          text: `END\n${state.broadcastJoinCode || 'LIVE'}`,
          bgcolor: COLORS.red,
          color: COLORS.white,
          active: true,
          compact: true,
        };
      }
      return { text: 'START\nSHARE', bgcolor: COLORS.teal, color: COLORS.white, active: false };
    },
  }),
  makePreset({
    id: 'broadcast_end',
    category: 'obs',
    action: { actionId: 'broadcast_end', options: { confirm: true } },
    renderButton() {
      return { text: 'END\nSHARE', bgcolor: COLORS.red, color: COLORS.white, active: false };
    },
  }),
];

const LANGUAGE_PRESETS = TRANSLATION_LANGUAGES.map((lang) => {
  const codeUpper = lang.id.toUpperCase();
  return makePreset({
    id: `lang_${lang.id}`,
    category: 'languages',
    langCode: lang.id,
    langLabel: lang.label,
    isToggle: true,
    action: { actionId: 'translation_target_language', options: { language: lang.id } },
    renderButton(state) {
      const active = state.targetLanguage === lang.id;
      return {
        text: `LANG\n${codeUpper}`,
        bgcolor: active ? COLORS.purple : COLORS.slate,
        color: COLORS.white,
        active,
      };
    },
  });
});

export const PRESETS = [...CORE_PRESETS, ...LANGUAGE_PRESETS];
export const PRESET_BY_ID = new Map(PRESETS.map((p) => [p.id, p]));

export const STARTER_LAYOUTS = {
  'live-event': {
    id: 'live-event',
    labelKey: 'layoutLiveEvent',
    mini: [
      'listen_with_meter',
      'pause_toggle',
      'clear_screen',
      'audio_meter',
      'broadcast_toggle',
      'pip_toggle',
    ],
    standard: [
      'listen_with_meter',
      'pause_toggle',
      'clear_screen',
      'audio_meter',
      'broadcast_toggle',
      'translation_toggle',
      'translation_mode_cycle',
      'translation_orientation_toggle',
      'lang_fr',
      'lang_es',
      'pip_toggle',
      'pip_feed_cycle',
      'text_size_inc',
      'text_size_dec',
      'window_fullscreen',
    ],
    xl: [
      'listen_with_meter',
      'pause_toggle',
      'clear_screen',
      'audio_meter',
      'last_word_monitor',
      'last_translated_word_monitor',
      'obs_status_monitor',
      'broadcast_toggle',
      'translation_toggle',
      'translation_mode_split',
      'translation_mode_translated',
      'translation_mode_original',
      'translation_orientation_toggle',
      'translation_swap_panes',
      'broadcast_start',
      'broadcast_join_code',
      'lang_fr',
      'lang_en',
      'lang_es',
      'lang_de',
      'lang_ja',
      'lang_ar',
      'lang_uk',
      'lang_ko',
      'pip_toggle',
      'pip_feed_original',
      'pip_feed_translated',
      'pip_feed_split',
      'text_size_inc',
      'text_size_dec',
      'window_popout',
      'broadcast_end',
    ],
  },
  translator: {
    id: 'translator',
    labelKey: 'layoutTranslator',
    mini: [
      'listen_toggle',
      'translation_toggle',
      'translation_mode_cycle',
      'lang_fr',
      'lang_es',
      'lang_ko',
    ],
    standard: [
      'listen_toggle',
      'translation_toggle',
      'translation_mode_cycle',
      'translation_orientation_toggle',
      'translation_swap_panes',
      'lang_fr',
      'lang_es',
      'lang_de',
      'lang_ar',
      'lang_ja',
      'lang_uk',
      'lang_ko',
      'translation_model_status',
      'last_translated_word_monitor',
      'clear_screen',
    ],
    xl: [
      'listen_toggle',
      'pause_toggle',
      'clear_screen',
      'translation_toggle',
      'translation_mode_split',
      'translation_mode_translated',
      'translation_mode_original',
      'translation_model_status',
      'translation_orientation_toggle',
      'translation_swap_panes',
      'pip_toggle',
      'pip_feed_split',
      'last_word_monitor',
      'last_translated_word_monitor',
      'lang_fr',
      'lang_en',
      'lang_es',
      'lang_de',
      'lang_it',
      'lang_pt',
      'lang_uk',
      'lang_ar',
      'lang_zh',
      'lang_ja',
      'lang_ko',
      'lang_hi',
      'lang_vi',
      'lang_ru',
      'lang_nl',
      'lang_pl',
      'lang_tr',
      'window_fullscreen',
    ],
  },
  classroom: {
    id: 'classroom',
    labelKey: 'layoutClassroom',
    mini: [
      'listen_toggle',
      'pause_toggle',
      'clear_screen',
      'text_size_inc',
      'text_size_dec',
      'pip_toggle',
    ],
    standard: [
      'listen_toggle',
      'pause_toggle',
      'clear_screen',
      'pip_toggle',
      'pip_feed_cycle',
      'text_size_inc',
      'text_size_dec',
      'line_height_inc',
      'line_height_dec',
      'text_flow_toggle',
      'history_inc',
      'history_dec',
      'translation_toggle',
      'lang_es',
      'window_fullscreen',
    ],
    xl: [
      'listen_toggle',
      'pause_toggle',
      'clear_screen',
      'last_word_monitor',
      'pip_toggle',
      'pip_close',
      'pip_feed_original',
      'pip_feed_translated',
      'text_size_inc',
      'text_size_dec',
      'line_height_inc',
      'line_height_dec',
      'history_inc',
      'history_dec',
      'text_flow_toggle',
      'window_popout',
      'translation_toggle',
      'translation_mode_split',
      'translation_orientation_toggle',
      'translation_swap_panes',
      'lang_fr',
      'lang_es',
      'lang_ar',
      'lang_uk',
      'lang_zh',
      'lang_ko',
      'nav_captions',
      'nav_broadcast',
      'nav_settings',
      'tab_focus',
      'tab_reload',
      'window_fullscreen',
    ],
  },
  streamer: {
    id: 'streamer',
    labelKey: 'layoutStreamer',
    mini: [
      'listen_with_meter',
      'audio_meter',
      'obs_status_monitor',
      'broadcast_toggle',
      'pip_toggle',
      'window_popout',
    ],
    standard: [
      'listen_with_meter',
      'audio_meter',
      'clear_screen',
      'obs_status_monitor',
      'broadcast_toggle',
      'pip_toggle',
      'pip_feed_original',
      'pip_feed_translated',
      'window_popout',
      'window_fullscreen',
      'nav_captions',
      'nav_broadcast',
      'nav_settings',
      'broadcast_start',
      'broadcast_end',
    ],
    xl: [
      'listen_with_meter',
      'pause_toggle',
      'clear_screen',
      'audio_meter',
      'last_word_monitor',
      'extension_status',
      'obs_status_monitor',
      'broadcast_join_code',
      'pip_toggle',
      'pip_close',
      'pip_feed_original',
      'pip_feed_translated',
      'pip_feed_split',
      'pip_feed_cycle',
      'window_popout',
      'window_fullscreen',
      'nav_captions',
      'nav_broadcast',
      'nav_settings',
      'broadcast_start',
      'broadcast_toggle',
      'broadcast_end',
      'translation_toggle',
      'translation_mode_original',
      'translation_mode_split',
      'translation_mode_translated',
      'translation_swap_panes',
      'lang_fr',
      'lang_es',
      'lang_ja',
      'text_size_inc',
      'text_size_dec',
    ],
  },
};

export function getStarterSlots(layoutId, deckId) {
  const layout = STARTER_LAYOUTS[layoutId] || STARTER_LAYOUTS['live-event'];
  const size = DECK_SIZES[deckId] || DECK_SIZES.standard;
  const slots = (layout[size.id] || layout.standard).slice(0, size.count);
  while (slots.length < size.count) slots.push(null);
  return slots;
}
