(function () {
  var SGUI = window.SGUI = window.SGUI || {};
  var frame = function (dock) { return dock.closest('[data-sg-page]').querySelector('.sg-page-shell'); };
  var sync = function (dock) { var shell = frame(dock); shell.style.setProperty('--sg-dock-frame-height', dock.offsetHeight + 'px'); };
  var setState = function (dock, state) {
    var panel = dock.querySelector('.sg-dock__panel');
    var menu = dock.closest('[data-sg-page]').querySelector('[data-sg-dock-menu]');
    var shell = frame(dock);
    var dockStyle = getComputedStyle(dock);
    var paddingBottom = parseFloat(dockStyle.paddingBottom) || 0;
    var panelHeight = 0;
    if (panel && state === 'expanded') {
      var panelStyle = getComputedStyle(panel);
      if (panelStyle.flexDirection === 'column') {
        var items = Array.from(panel.children).filter(function (item) { return getComputedStyle(item).display !== 'none'; });
        panelHeight = items.reduce(function (total, item) { return total + item.getBoundingClientRect().height; }, 0) + Math.max(0, items.length - 1) * (parseFloat(panelStyle.rowGap) || 0);
      } else {
        panelHeight = panel.scrollHeight;
      }
      dock.style.setProperty('--sg-panel-height', panelHeight + 'px');
    }
    var height = state === 'expanded' && panel ? panelHeight + (parseFloat(dockStyle.getPropertyValue('--sg-dock-padding')) || 0) + paddingBottom : paddingBottom;
    shell.style.setProperty('--sg-dock-frame-height', height + 'px');
    dock.dataset.sgDockState = state;
    if (panel) panel.inert = state !== 'expanded';
    if (menu) menu.setAttribute('aria-expanded', String(state === 'expanded'));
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
      window.addEventListener('resize', function () { setState(dock, dock.dataset.sgDockState); });

      menu.addEventListener('click', function () { setState(dock, dock.dataset.sgDockState === 'expanded' ? 'collapsed' : 'expanded'); menu.setAttribute('aria-expanded', dock.dataset.sgDockState === 'expanded'); });
      back.addEventListener('click', function () { if (page.dispatchEvent(new CustomEvent('sg:back', {bubbles:true,cancelable:true}))) { if (history.length > 1) history.back(); dock.dataset.sgCanGoBack = 'false'; } });
      content.addEventListener('scroll', function () { if (dock.dataset.sgDockState === 'expanded') setState(dock, 'collapsed'); }, { passive: true });
      document.addEventListener('pointerdown', function (event) { if (dock.dataset.sgDockState === 'expanded' && !dock.contains(event.target) && !menu.contains(event.target)) setState(dock, 'collapsed'); });
      document.addEventListener('keydown', function (event) {
        if (dock.dataset.sgDockState !== 'expanded' || !actions.length) return;
        var index = actions.indexOf(document.activeElement);
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); actions[(index + 1 + actions.length) % actions.length].focus(); }
        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); actions[(index - 1 + actions.length) % actions.length].focus(); }
      });
      actions.forEach(function (action) { action.addEventListener('click', function () { setState(dock, 'collapsed'); }); });
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { SGUI.initialiseDock(); });
  else SGUI.initialiseDock();
}());
