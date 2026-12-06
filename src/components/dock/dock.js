(function () {
  var SGUI = window.SGUI = window.SGUI || {};
  var frame = function (dock) { return dock.closest('[data-sg-page]').querySelector('.sg-page-shell'); };
  var sync = function (dock) { var shell = frame(dock); shell.style.setProperty('--sg-dock-frame-height', dock.dataset.sgDockState === 'hidden' ? '0px' : dock.offsetHeight + 'px'); };
  var setState = function (dock, state) {
    dock.dataset.sgDockState = state;
    var panel = dock.querySelector('.sg-dock__panel');
    var menu = dock.closest('[data-sg-page]').querySelector('[data-sg-dock-menu]');
    if (panel) panel.inert = state !== 'expanded';
    if (menu) menu.setAttribute('aria-expanded', String(state === 'expanded'));
    sync(dock);
  };

  SGUI.initialiseDock = function (scope) {
    (scope || document).querySelectorAll('.sg-dock[data-sg-interactive="true"]').forEach(function (dock) {
      if (dock.dataset.sgReady) return;
      dock.dataset.sgReady = 'true';
      var page = dock.closest('[data-sg-page]');
      var content = page.querySelector('.sg-content-scroll') || page.querySelector('.sg-page-content');
      var menu = page.querySelector('[data-sg-dock-menu]');
      var back = page.querySelector('[data-sg-dock-back]');
      var actions = Array.from(dock.querySelectorAll('[data-sg-dock-action]'));
      setState(dock, 'collapsed');

      menu.addEventListener('click', function () { setState(dock, dock.dataset.sgDockState === 'expanded' ? 'collapsed' : 'expanded'); menu.setAttribute('aria-expanded', dock.dataset.sgDockState === 'expanded'); });
      back.addEventListener('click', function () { if (history.length > 1) history.back(); dock.dataset.sgCanGoBack = 'false'; });
      content.addEventListener('scroll', function () { if (dock.dataset.sgDockState === 'expanded') setState(dock, 'collapsed'); }, { passive: true });
      document.addEventListener('pointerdown', function (event) { if (dock.dataset.sgDockState === 'expanded' && !dock.contains(event.target) && !menu.contains(event.target)) setState(dock, 'collapsed'); });
      document.addEventListener('keydown', function (event) {
        if (dock.dataset.sgDockState !== 'expanded' || !actions.length) return;
        var index = actions.indexOf(document.activeElement);
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); actions[(index + 1 + actions.length) % actions.length].focus(); }
        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); actions[(index - 1 + actions.length) % actions.length].focus(); }
      });
      actions.forEach(function (action) { action.addEventListener('click', function () { dock.dataset.sgCanGoBack = 'true'; setState(dock, 'collapsed'); }); });
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { SGUI.initialiseDock(); });
  else SGUI.initialiseDock();
}());
