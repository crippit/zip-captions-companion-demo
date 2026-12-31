import assert from 'node:assert/strict';
import test from 'node:test';
import { DEMO_TRANSCRIPT_SEGMENTS, TRANSLATION_LANGUAGES } from '../src/data/captions.js';
import { STRINGS, t } from '../src/data/i18n.js';
import {
  CATEGORIES,
  DECK_SIZES,
  PRESETS,
  PRESET_BY_ID,
  STARTER_LAYOUTS,
  getStarterSlots,
} from '../src/data/presets.js';
import { VARIABLE_CATALOG } from '../src/data/variables.js';
import { CompanionSimulator } from '../src/engine/simulator.js';

test('all 58 presets map to valid categories, EN/FR strings, and render button visuals', () => {
  assert.equal(PRESETS.length, 58);
  const validCategories = new Set(CATEGORIES.map((c) => c.id));
  const sim = new CompanionSimulator();

  for (const preset of PRESETS) {
    assert.ok(validCategories.has(preset.category), `Invalid category on ${preset.id}`);
    if (preset.langCode) {
      assert.ok(TRANSLATION_LANGUAGES.some((l) => l.id === preset.langCode));
    } else {
      assert.ok(STRINGS.en.presetNames[preset.id], `Missing EN name for ${preset.id}`);
      assert.ok(STRINGS.fr.presetNames[preset.id], `Missing FR name for ${preset.id}`);
      assert.ok(STRINGS.en.presetDesc[preset.id], `Missing EN desc for ${preset.id}`);
      assert.ok(STRINGS.fr.presetDesc[preset.id], `Missing FR desc for ${preset.id}`);
    }
    const visual = preset.renderButton(sim.state);
    assert.equal(typeof visual.text, 'string');
    assert.match(visual.bgcolor, /^#[0-9a-f]{6}$/i);
    assert.match(visual.color, /^#[0-9a-f]{6}$/i);
  }
  assert.ok(t('fr', 'pageHeading').includes('Stream Deck'));
  sim.destroy();
});

test('all starter layouts across mini, standard, and xl decks contain exact slot counts and valid preset IDs', () => {
  for (const layoutId of Object.keys(STARTER_LAYOUTS)) {
    for (const [deckId, size] of Object.entries(DECK_SIZES)) {
      const slots = getStarterSlots(layoutId, deckId);
      assert.equal(slots.length, size.count, `${layoutId}/${deckId} length mismatch`);
      for (const id of slots) {
        if (id !== null) {
          assert.ok(PRESET_BY_ID.has(id), `${layoutId}/${deckId} references unknown preset ${id}`);
        }
      }
    }
  }
});

test('every demo transcript segment includes translations for all 17 supported languages', () => {
  assert.equal(TRANSLATION_LANGUAGES.length, 17);
  assert.ok(DEMO_TRANSCRIPT_SEGMENTS.length >= 8);
  for (const [idx, seg] of DEMO_TRANSCRIPT_SEGMENTS.entries()) {
    for (const lang of TRANSLATION_LANGUAGES) {
      assert.ok(
        typeof seg[lang.id] === 'string' && seg[lang.id].trim().length > 0,
        `Segment ${idx} missing translation for "${lang.id}"`,
      );
    }
  }
});

test('CompanionSimulator handles recognition, audio meter, clear screen, translation, model download, PiP, display, window, and broadcast transitions', async () => {
  const sim = new CompanionSimulator({ uiLang: 'en' });
  assert.equal(sim.state.captionState, 'running');
  assert.equal(sim.state.captionLines.length, 2);

  // Audio meter ticks when active and snaps to 0 when idle
  sim.tickAudioMeter();
  assert.ok(sim.state.audioLevel >= 8 && sim.state.audioLevel <= 96);
  assert.ok(sim.state.audioPeakLevel >= sim.state.audioLevel);

  // Pause / resume / stop / start
  sim.executeAction('pause_control', { mode: 'toggle' });
  assert.equal(sim.state.captionState, 'paused');
  sim.executeAction('pause_control', { mode: 'resume' });
  assert.equal(sim.state.captionState, 'running');
  sim.executeAction('listen_control', { mode: 'stop' });
  assert.equal(sim.state.captionState, 'stopped');
  sim.executeAction('listen_control', { mode: 'start' });
  assert.equal(sim.state.captionState, 'running');

  // Tick streams words into liveText & liveTranslatedText
  sim.tickWord();
  assert.ok(sim.state.liveText.length > 0);
  assert.ok(sim.state.lastWord.length > 0);

  // Clear screen wipes history & live line
  sim.executeAction('clear_screen', {});
  assert.equal(sim.state.captionLines.length, 0);
  assert.equal(sim.state.liveText, '');
  assert.equal(sim.state.lastWord, '');

  // Cached vs uncached language translation & model download
  sim.executeAction('translation_target_language', { language: 'es' });
  assert.equal(sim.state.translationModelStatus, 'ready');
  sim.executeAction('translation_target_language', { language: 'ko' });
  assert.equal(sim.state.translationModelStatus, 'downloadable');
  sim.triggerModelDownload();
  assert.equal(sim.state.translationModelStatus, 'downloading');

  // Translation modes, orientation, swap
  sim.executeAction('translation_mode', { mode: 'translated-only' });
  assert.equal(sim.state.translationMode, 'translated-only');
  sim.executeAction('translation_mode', { mode: 'cycle' });
  assert.equal(sim.state.translationMode, 'original-only');
  sim.executeAction('translation_orientation', { orientation: 'toggle' });
  assert.equal(sim.state.splitOrientation, 'vertical');
  sim.executeAction('translation_swap_panes', {});
  assert.equal(sim.state.paneOrder, 'translated-first');
  sim.executeAction('translation_enable', { mode: 'off' });
  assert.equal(sim.state.translationEnabled, false);

  // Document PiP
  sim.executeAction('pip_toggle', { mode: 'toggle' });
  assert.equal(sim.state.pipActive, true);
  sim.executeAction('pip_content', { content: 'original' });
  assert.equal(sim.state.pipContent, 'original');
  sim.executeAction('pip_content', { content: 'cycle' });
  assert.equal(sim.state.pipContent, 'translated');
  sim.executeAction('pip_close', {});
  assert.equal(sim.state.pipActive, false);

  // Display controls
  const startSize = sim.state.textSizeIndex;
  sim.executeAction('text_size', { direction: 'increase' });
  assert.equal(sim.state.textSizeIndex, startSize + 1);
  const startLh = sim.state.lineHeightIndex;
  sim.executeAction('line_height', { direction: 'decrease' });
  assert.equal(sim.state.lineHeightIndex, startLh - 1);
  sim.executeAction('render_history', { direction: 'increase' });
  assert.equal(sim.state.renderHistory, 16);
  sim.executeAction('text_flow', { flow: 'toggle' });
  assert.equal(sim.state.textFlow, 'top-down');

  // Window, routes, and broadcast start / toggle / end
  sim.executeAction('window_state', { state: 'toggle_fullscreen' });
  assert.equal(sim.state.windowState, 'fullscreen');
  sim.executeAction('window_popout', { mode: 'popout' });
  assert.equal(sim.state.isPopout, true);
  assert.equal(sim.state.windowState, 'normal');
  sim.executeAction('tab_navigate', { route: '/stream' });
  assert.equal(sim.state.tabRoute, 'broadcast');
  sim.executeAction('broadcast_end', { confirm: true });
  assert.equal(sim.state.broadcastActive, false);

  // Audio snaps to 0 when stopped & not broadcasting
  sim.executeAction('listen_control', { mode: 'stop' });
  sim.tickAudioMeter();
  assert.equal(sim.state.audioLevel, 0);
  assert.equal(sim.state.audioPeakLevel, 0);

  // broadcast_toggle restarts broadcast with join code & viewers
  sim.executeAction('broadcast_toggle', { roomMode: 'specific', roomId: 'main-hall' });
  assert.equal(sim.state.broadcastActive, true);
  assert.equal(sim.state.broadcastRoomId, 'main-hall');
  assert.equal(sim.state.broadcastViewers, 28);

  // broadcast_start works idempotently with anonymous no-join-code mode
  sim.executeAction('broadcast_end', { confirm: true });
  sim.executeAction('broadcast_start', { roomMode: 'anonymous', requireJoinCode: 'none' });
  assert.equal(sim.state.broadcastActive, true);
  assert.equal(sim.state.broadcastJoinCode, '');

  const vars = sim.getVariables();
  assert.equal(vars.tab_route, 'broadcast');
  assert.equal(vars.broadcast_active, true);
  assert.equal(vars.broadcast_viewers, 28);
  assert.equal(vars.is_popout, true);
  assert.equal('audio_level' in vars, true);
  assert.equal('audio_active' in vars, true);

  sim.destroy();
});

test('all 45 documented Companion variables match simulator output and PiP labels use clear wording', () => {
  assert.equal(VARIABLE_CATALOG.length, 45);
  const ids = new Set(VARIABLE_CATALOG.map((entry) => entry.id));
  assert.equal(ids.size, 45, 'VARIABLE_CATALOG contains duplicate IDs');

  const sim = new CompanionSimulator({ uiLang: 'en' });
  const vars = sim.getVariables();

  for (const entry of VARIABLE_CATALOG) {
    assert.ok(
      Object.prototype.hasOwnProperty.call(vars, entry.id),
      `Simulator missing variable "${entry.id}"`,
    );
    assert.ok(
      typeof entry.descEn === 'string' && entry.descEn.trim().length > 0,
      `Missing EN description for "${entry.id}"`,
    );
    assert.ok(
      typeof entry.descFr === 'string' && entry.descFr.trim().length > 0,
      `Missing FR description for "${entry.id}"`,
    );
  }

  assert.equal(
    PRESET_BY_ID.get('pip_toggle').renderButton({ ...sim.state, pipActive: true }).text,
    'CLOSE\nPiP',
  );
  assert.equal(
    PRESET_BY_ID.get('pip_feed_cycle').renderButton({
      ...sim.state,
      pipContent: 'split',
      pipActive: true,
    }).text,
    'PiP\nSPLIT',
  );

  sim.destroy();
});

