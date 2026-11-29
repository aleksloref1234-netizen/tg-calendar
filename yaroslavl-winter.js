(() => {
  'use strict';
  const root = document.documentElement;
  // The season ends after 14 January 2027 (Moscow time).
  const end = Date.UTC(2027, 0, 14, 21);
  if (!root.hasAttribute('data-ac-theme') || Date.now() >= end) return;
  root.setAttribute('data-ac-winter', '');

  // An embedded module keeps its own snowy edges. The shell already paints
  // the falling snow over its iframe, so do not animate a second layer.
  let shellHasSnow = false;
  try {
    shellHasSnow = window.parent !== window &&
      window.parent.document.documentElement.dataset.acWinterSnow === '1';
  } catch {} // A separate origin uses its own snow layer.
  let layer;
  if (!shellHasSnow) {
    layer = document.createElement('div');
    layer.className = 'ac-winter-snow';
    layer.setAttribute('aria-hidden', 'true');
    const flakes = document.createDocumentFragment();
    for (let i = 0; i < 24; i++) {
      const flake = document.createElement('span');
      const speed = 12 + (i * 37 % 92) / 10;
      flake.className = 'ac-winter-flake';
      flake.style.setProperty('--winter-x', (2 + i * 61 % 95) + '%');
      flake.style.setProperty('--winter-size', (1.25 + (i * 17 % 12) / 4) + 'px');
      flake.style.setProperty('--winter-alpha', (22 + (i * 13 % 29)) / 100);
      flake.style.setProperty('--winter-speed', speed + 's');
      flake.style.setProperty('--winter-delay', -(speed * ((i * 283 + 47) % 997) / 997) + 's');
      flake.style.setProperty('--winter-drift', ((i * 17 % 63) - 31) + 'px');
      flakes.append(flake);
    }
    layer.append(flakes);
    document.body.append(layer);
    root.dataset.acWinterSnow = '1';
  }
  function syncVisibility() {
    // Check on return from suspension so a tab kept open across the season's
    // end no longer shows the decorations without polling in the background.
    if (Date.now() >= end) {
      root.removeAttribute('data-ac-winter');
      delete root.dataset.acWinterSnow;
      layer?.remove();
      document.removeEventListener('visibilitychange', syncVisibility);
      return;
    }
    root.toggleAttribute('data-ac-winter-paused', document.hidden);
  }
  syncVisibility();
  document.addEventListener('visibilitychange', syncVisibility);
})();
