/* Shadow Genetics UI — public behaviour entry point. */
(function () {
  var SGUI = window.SGUI = window.SGUI || {};

  SGUI.syncDockFrame = function (page) {
    var shell = page.querySelector('.sg-page-shell');
    var dock = page.querySelector('.sg-dock');
    if (!shell || !dock) return;

    var update = function () {
      shell.style.setProperty('--sg-dock-frame-height', dock.dataset.sgDockState === 'hidden' ? '0px' : dock.offsetHeight + 'px');
    };

    update();

    if (window.ResizeObserver) {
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
}());
