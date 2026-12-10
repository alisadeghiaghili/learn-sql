import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { hideBootSplash } from './boot';
import { applyDefaultLocale } from './defaultLocale';

// Self-hosted fonts (no Google Fonts / no runtime network for type).
// Latin UI + SQL: IBM Plex Sans / Mono. Persian: Vazirmatn. BMC button: Cookie.
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-sans/700.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
import '@fontsource/ibm-plex-mono/700.css';
import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/500.css';
import '@fontsource/vazirmatn/600.css';
import '@fontsource/vazirmatn/700.css';
import '@fontsource/cookie/400.css';

import './styles/global.css';
import './styles/toolbar-mobile.css';

// Always open in English; learners can switch languages from the toolbar.
applyDefaultLocale();

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root element #root not found');
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Safety net: the boot splash is dismissed by App once the SQL engine is
// live; if the engine never loads (blocked wasm, cache miss) the page must
// never stay wedged behind the splash.
window.setTimeout(hideBootSplash, 25_000);
