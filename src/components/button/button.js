(function () {
  var SGUI = window.SGUI = window.SGUI || {};

  SGUI.initialiseButtons = function (scope) {
    (scope || document).querySelectorAll('.sg-button').forEach(function (button) {
      if (button.dataset.sgReady) return;
      button.dataset.sgReady = 'true';
      var label = button.textContent.trim();
      var showLabel = button.dataset.sgShowLabel !== 'false';
      var showIcon = button.dataset.sgShowIcon === 'true';
      var iconName = button.dataset.sgIcon || 'placeholder';
      button.textContent = '';

      var icon = document.createElement('span');
      icon.className = 'sg-button__icon';
      icon.hidden = !showIcon;
      icon.innerHTML = (SGUI.icons && SGUI.icons[iconName]) || SGUI.icons.placeholder;

      var text = document.createElement('span');
      text.className = 'sg-button__label';
      text.hidden = !showLabel;
      text.textContent = button.dataset.sgLabel || label || 'Button';
      button.append(icon, text);
    });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { SGUI.initialiseButtons(); });
  else SGUI.initialiseButtons();
}());
