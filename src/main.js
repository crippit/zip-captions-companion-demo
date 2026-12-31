import './component/zip-companion-demo.js';
import { normalizeLang, t } from './data/i18n.js';

const params = new URLSearchParams(window.location.search);
const isEmbed = params.get('embed') === '1' || params.get('embed') === 'true';
const initialLang = normalizeLang(params.get('lang') || 'en');
const initialTheme = ['light', 'dark'].includes(params.get('theme'))
  ? params.get('theme')
  : 'auto';
const initialDeck = ['mini', 'standard', 'xl'].includes(params.get('deck'))
  ? params.get('deck')
  : 'standard';
const initialLayout = ['live-event', 'translator', 'classroom', 'streamer'].includes(
  params.get('layout'),
)
  ? params.get('layout')
  : 'live-event';

let currentLang = initialLang;
let currentTheme = initialTheme;
let currentDeck = initialDeck;
let currentLayout = initialLayout;
let activeSnippetTab = 'component';

const rootEl = document.documentElement;
const demoEl = document.getElementById('demo-widget');

if (isEmbed) {
  rootEl.setAttribute('data-embed', 'true');
  demoEl.setAttribute('embed', '');
}

if (params.get('protocol') === '1') {
  demoEl.setAttribute('show-protocol', '');
}

function getEffectiveTheme() {
  if (currentTheme === 'light' || currentTheme === 'dark') return currentTheme;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function applyTheme() {
  if (currentTheme === 'light' || currentTheme === 'dark') {
    rootEl.setAttribute('data-theme', currentTheme);
    demoEl.setAttribute('theme', currentTheme);
  } else {
    rootEl.removeAttribute('data-theme');
    demoEl.removeAttribute('theme');
  }
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.textContent =
      getEffectiveTheme() === 'dark'
        ? t(currentLang, 'toggleThemeLight')
        : t(currentLang, 'toggleThemeDark');
  }
}

function buildComponentSnippet() {
  const hostBase = window.location.origin === 'null' ? 'https://demo.zipsolutions.org' : window.location.origin;
  const themeAttr = currentTheme === 'auto' ? '' : `\n  theme="${currentTheme}"`;
  return `<!-- Astro / HTML embed (Zip Solutions) -->
<script type="module" src="${hostBase}/zip-companion-demo.js"></script>
<zip-companion-demo
  lang="${currentLang}"
  deck="${currentDeck}"
  layout="${currentLayout}"${themeAttr}
></zip-companion-demo>`;
}

function buildIframeSnippet() {
  const hostBase = window.location.origin === 'null' ? 'https://demo.zipsolutions.org' : window.location.origin;
  const qs = new URLSearchParams({
    embed: '1',
    lang: currentLang,
    deck: currentDeck,
    layout: currentLayout,
  });
  if (currentTheme !== 'auto') qs.set('theme', currentTheme);
  const src = `${hostBase}/?${qs.toString()}`;
  return `<iframe
  id="zip-companion-demo-frame"
  src="${src}"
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
</script>`;
}

function updateSnippets() {
  const codeEl = document.getElementById('snippet-code');
  const noteEl = document.getElementById('snippet-note');
  const panelEl = document.getElementById('panel-snippet');
  const tabComp = document.getElementById('tab-component');
  const tabFrame = document.getElementById('tab-iframe');
  if (!codeEl || !noteEl) return;

  const isComp = activeSnippetTab === 'component';
  if (tabComp) tabComp.setAttribute('aria-selected', String(isComp));
  if (tabFrame) tabFrame.setAttribute('aria-selected', String(!isComp));
  if (panelEl) panelEl.setAttribute('aria-labelledby', isComp ? 'tab-component' : 'tab-iframe');

  codeEl.textContent = isComp ? buildComponentSnippet() : buildIframeSnippet();
  noteEl.textContent = isComp
    ? t(currentLang, 'embedComponentNote')
    : t(currentLang, 'embedIframeNote');
}

function applyLanguage() {
  rootEl.setAttribute('lang', currentLang);
  document.title = t(currentLang, 'pageTitle');
  demoEl.setAttribute('lang', currentLang);

  const setText = (id, key) => {
    const el = document.getElementById(id);
    if (el) el.textContent = t(currentLang, key);
  };

  setText('brand-name', 'brandName');
  setText('page-heading', 'pageHeading');
  setText('page-subtitle', 'pageSubtitle');
  setText('link-module', 'viewModule');
  setText('link-extension', 'viewExtension');
  setText('link-app', 'tryZipCaptions');
  setText('embed-heading', 'embedHeading');
  setText('embed-description', 'embedDescription');
  setText('tab-component', 'embedTabComponent');
  setText('tab-iframe', 'embedTabIframe');
  setText('copy-snippet', 'copySnippet');

  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) {
    langBtn.textContent = t(currentLang, 'switchLang');
    langBtn.setAttribute('aria-label', t(currentLang, 'switchLangLabel'));
  }

  applyTheme();
  updateSnippets();
}

demoEl.setAttribute('deck', currentDeck);
demoEl.setAttribute('layout', currentLayout);
applyLanguage();

demoEl.addEventListener('zip-demo:config', (e) => {
  if (e.detail?.deck) currentDeck = e.detail.deck;
  if (e.detail?.layout) currentLayout = e.detail.layout;
  updateSnippets();
});

document.getElementById('lang-toggle')?.addEventListener('click', () => {
  currentLang = currentLang === 'en' ? 'fr' : 'en';
  applyLanguage();
});

document.getElementById('theme-toggle')?.addEventListener('click', () => {
  currentTheme = getEffectiveTheme() === 'dark' ? 'light' : 'dark';
  applyTheme();
  updateSnippets();
});

document.getElementById('tab-component')?.addEventListener('click', () => {
  activeSnippetTab = 'component';
  updateSnippets();
});

document.getElementById('tab-iframe')?.addEventListener('click', () => {
  activeSnippetTab = 'iframe';
  updateSnippets();
});

document.getElementById('copy-snippet')?.addEventListener('click', async () => {
  const code = document.getElementById('snippet-code')?.textContent || '';
  const btn = document.getElementById('copy-snippet');
  try {
    await navigator.clipboard.writeText(code);
    if (btn) {
      btn.textContent = t(currentLang, 'copied');
      setTimeout(() => {
        btn.textContent = t(currentLang, 'copySnippet');
      }, 1500);
    }
  } catch {
    if (btn) btn.textContent = t(currentLang, 'copySnippet');
  }
});

// Post live height updates to parent page when running inside an iframe (?embed=1)
if (isEmbed && typeof ResizeObserver !== 'undefined') {
  let lastHeight = 0;
  const postHeight = () => {
    const h = Math.ceil(document.documentElement.getBoundingClientRect().height);
    if (h > 0 && Math.abs(h - lastHeight) >= 2) {
      lastHeight = h;
      window.parent?.postMessage({ type: 'zip-companion-demo:resize', height: h }, '*');
    }
  };
  const ro = new ResizeObserver(postHeight);
  ro.observe(document.documentElement);
  window.addEventListener('load', postHeight);
}
