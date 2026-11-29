(() => {
  'use strict';
  const root = document.documentElement;
  // The season ends after 14 January 2027 (Moscow time).
  const end = Date.UTC(2027, 0, 14, 21);
  if (!root.hasAttribute('data-ac-theme') || Date.now() >= end) return;
  root.setAttribute('data-ac-winter', '');

  const bannerSelector = '.hero,.leader-hero,.support-hero';
  let bannerObserver;
  function garland(banner) {
    if (!banner || banner.classList.contains('ac-winter-garland-host')) return;
    banner.classList.add('ac-winter-garland-host');
    const trim = document.createElement('span');
    trim.className = 'ac-winter-banner-garland';
    trim.setAttribute('aria-hidden', 'true');
    const ns = 'http://www.w3.org/2000/svg';
    const wire = document.createElementNS(ns, 'svg');
    wire.setAttribute('viewBox', '0 0 300 40');
    wire.setAttribute('preserveAspectRatio', 'none');
    const curve = document.createElementNS(ns, 'path');
    curve.setAttribute('d', 'M2 36C1 20 3 8 16 5C34 0 47 12 64 11S91 1 110 5S135 12 150 11S176 1 194 5S218 12 234 11S257 2 278 5C294 6 299 19 298 36');
    curve.setAttribute('vector-effect', 'non-scaling-stroke');
    wire.append(curve);
    trim.append(wire);
    const bulbs = [
      [3,29,-27],[10,12,-23],[22,5,11],[41,8,13],[62,11,2],
      [87,6,-12],[110,5,11],[133,10,10],[155,10,-5],[177,5,-12],
      [199,6,12],[221,11,8],[245,8,-13],[266,5,-3],[289,9,23],[297,26,28]
    ];
    const tones = ['gold','red','mint','gold','white'];
    for (const [i,[x,y,tilt]] of bulbs.entries()) {
      const lamp = document.createElement('span');
      lamp.className = 'ac-winter-banner-lamp';
      lamp.dataset.tone = tones[i % tones.length];
      lamp.style.setProperty('--banner-x', (x / 3) + '%');
      lamp.style.setProperty('--banner-y', (y / .4) + '%');
      lamp.style.setProperty('--banner-tilt', tilt + 'deg');
      lamp.style.setProperty('--banner-delay', (-i * .47) + 's');
      trim.append(lamp);
    }
    banner.append(trim);
  }
  document.querySelectorAll(bannerSelector).forEach(garland);
  garland(document.getElementById('nickname')?.closest('.header'));
  // Only these two Academy views create their banner after the network result.
  // Watch their direct children, without observing or scanning the entire page.
  const academyViews = ['courseView','supportView'].map(id=>document.getElementById(id)).filter(Boolean);
  if (academyViews.length) {
    const paintAcademy = () => academyViews.forEach(view=>view.querySelectorAll(bannerSelector).forEach(garland));
    bannerObserver = new MutationObserver(paintAcademy);
    for (const view of academyViews) bannerObserver.observe(view,{childList:true});
    paintAcademy();
  }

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
      bannerObserver?.disconnect();
      document.removeEventListener('visibilitychange', syncVisibility);
      return;
    }
    root.toggleAttribute('data-ac-winter-paused', document.hidden);
  }
  syncVisibility();
  document.addEventListener('visibilitychange', syncVisibility);
})();
