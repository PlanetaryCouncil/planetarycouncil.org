/* Stable website entry point. Keep the current artwork in index.html. */
(() => {
  const script = document.currentScript;
  if (!script || document.getElementById('pc-loader')) return;

  const contentSelector = script.dataset.content || '#site-root';
  const previewURL = new URL('index.html?embed=1', script.src);
  const style = document.createElement('style');
  style.textContent = `
    html.pc-loading { overflow: hidden; }
    #pc-loader { position: fixed; inset: 0; z-index: 10000; background: #080407;
      opacity: 1; transition: opacity .18s ease; }
    #pc-loader.pc-loader-done { opacity: 0; pointer-events: none; }
    #pc-loader iframe { width: 100%; height: 100%; border: 0; display: block; }
    #pc-loader button { position: absolute; right: 20px; bottom: 20px;
      padding: 10px 16px; border: 1px solid #ae8995; border-radius: 999px;
      color: #fff2d6; background: #140c12; font: 14px system-ui, sans-serif;
      cursor: pointer; }
    #pc-loader button:focus-visible { outline: 2px solid #ffbe73; outline-offset: 4px; }
    @media (prefers-reduced-motion: reduce) { #pc-loader { transition: none; } }
  `;
  document.head.append(style);

  const overlay = document.createElement('div');
  overlay.id = 'pc-loader';
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-label', 'Loading Planetary Council');
  const frame = document.createElement('iframe');
  frame.title = 'Planetary Council loading animation';
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  const skip = document.createElement('button');
  skip.type = 'button';
  skip.textContent = 'Skip animation';
  overlay.append(frame, skip);
  document.body.prepend(overlay);
  document.documentElement.classList.add('pc-loading');

  let content, wasInert = false, finished = false, artworkReady = false;
  let pageReady = document.readyState !== 'loading';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(fallback);
    window.removeEventListener('message', receive);
    window.removeEventListener('pagehide', finish);
    reduce.removeEventListener('change', motionChanged);
    document.removeEventListener('DOMContentLoaded', ready);
    document.documentElement.classList.remove('pc-loading');
    if (content) content.inert = wasInert;
    if (document.activeElement === skip) skip.blur();
    overlay.setAttribute('aria-hidden', 'true');
    overlay.classList.add('pc-loader-done');
    if (artworkReady) frame.contentWindow.postMessage({ type: 'pc-loader:finish' }, previewURL.origin);
    setTimeout(() => { overlay.remove(); style.remove(); }, reduce.matches ? 0 : 200);
  }

  function ready() {
    pageReady = true;
    if (finished) return;
    content = document.querySelector(contentSelector);
    if (content) { wasInert = content.inert; content.inert = true; }
    if (artworkReady) finish();
  }

  function receive(event) {
    if (event.source !== frame.contentWindow || event.origin !== previewURL.origin) return;
    if (event.data?.type !== 'pc-loader:ready') return;
    artworkReady = true;
    if (pageReady) finish();
  }

  function motionChanged() { if (reduce.matches) finish(); }

  // A missing or unfinished loader must never prevent access to the website.
  const fallback = setTimeout(finish, 5000);
  skip.addEventListener('click', finish);
  frame.addEventListener('error', finish);
  window.addEventListener('message', receive);
  window.addEventListener('pagehide', finish);
  reduce.addEventListener('change', motionChanged);
  if (pageReady) ready();
  else document.addEventListener('DOMContentLoaded', ready, { once: true });
  if (reduce.matches) finish();
  else frame.src = previewURL.href;
})();
