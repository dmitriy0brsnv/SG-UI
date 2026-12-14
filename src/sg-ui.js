/* Shadow Genetics UI — public behaviour entry point. */
(function () {
  var SGUI = window.SGUI = window.SGUI || {};
  var source = document.currentScript && document.currentScript.src;
  var base = source ? source.replace(/sg-ui\.js(?:\?.*)?$/, '') : '';
  SGUI.assetBase = base;

  SGUI.loadComponent = function (path) {
    return new Promise(function (resolve) {
      if (!base) return resolve();
      var script = document.createElement('script');
      script.src = base + path;
      script.onload = resolve;
      script.onerror = resolve;
      document.head.appendChild(script);
    });
  };

  SGUI.syncDockFrame = function (page) {
    var shell = page.querySelector('.sg-page-shell');
    var dock = page.querySelector('.sg-dock');
    if (!shell || !dock) return;

    var update = function () {
      shell.style.setProperty('--sg-dock-frame-height', dock.dataset.sgDockState === 'hidden' ? '0px' : dock.offsetHeight + 'px');
    };

    update();

    if (window.ResizeObserver && dock.dataset.sgInteractive !== 'true') {
      var observer = new ResizeObserver(update);
      observer.observe(dock);
    }
  };

  var initialise = function () {
    document.querySelectorAll('[data-sg-page]').forEach(SGUI.syncDockFrame);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialise);
  } else {
    initialise();
  }

  SGUI.loadComponent('components/icons/icons.js')
    .then(function () { return SGUI.loadComponent('components/button/button.js'); })
    .then(function () { return SGUI.loadComponent('components/dock/dock.js'); })
    .then(function () { return SGUI.loadComponent('components/case-content/case-content.js'); })
    .then(function () { return SGUI.loadComponent('components/cases/cases.js'); });
}());
