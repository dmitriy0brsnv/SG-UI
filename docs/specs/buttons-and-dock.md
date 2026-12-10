# SG UI — Buttons and Action Dock

Статус: `v0.1`. Источник визуальных правил: Button и Action Dock в Figma.
Этот слой не зависит от фреймворка и работает в Tilda как HTML, CSS и JS.

## Dynamic Space

`--sg-color-dynamic-space` — единый фон Dock и дефолтных компонентов.

| Режим | Значение |
|---|---:|
| Dark | `#121212` |
| Light | `#FFFFFF` |

Установить `data-sg-theme="light"` на корневом `.sg-ui`, чтобы сменить токен.
Компоненты не хранят собственный дефолтный цвет фона.

## Button

```html
<button class="sg-button"
  data-sg-role="action-item"
  data-sg-show-label="true"
  data-sg-show-icon="false"
  data-sg-icon="menu">Меню</button>
```

| Атрибут | Значения / default |
|---|---|
| `data-sg-role` | `primary`, `action-item`, `destructive`; default — `action-item` |
| `data-sg-show-label` | `true` по умолчанию; `false` для icon-only |
| `data-sg-show-icon` | `false` по умолчанию |
| `data-sg-icon` | Имя иконки из `components/icons/icons.js`; default — `placeholder` |

Кнопка имеет hug-ширину, поля `24px`, gap `18px` и слот иконки `36px`.
`primary` использует pill-радиус, `action-item` и `destructive` — 32px.
Поддержаны состояния default, hover, pressed, focus и disabled. Focus — это
`focus-visible`: он предназначен для Tab и управления стрелками, а не для мыши.

## Action Dock

Dock начинается свёрнутым. Контролы menu и back находятся не в Dock, а в
`.sg-dock-trigger` контентной поверхности — в 20px от её нижней границы.
При наличии внутренней истории `data-sg-can-go-back="true"` рядом появляется
back-кнопка; контейнер из двух контролов остаётся по центру viewport.

| Состояние | Поведение |
|---|---|
| `collapsed` | Видна menu-кнопка над Dock; сам Dock сохраняет только нижний `Dock Padding` 20px. |
| `expanded` | Menu/back скрыты; Dock показывает action items с gap 20px. |
| `hidden` | Dock скрыт после прокрутки контентного фрейма или клика вне открытой панели. |

Меню открывается клавишами Tab → Enter/Space. В раскрытой панели стрелки
переводят фокус между action item, Enter активирует выбранную кнопку. Любое
действие тестовой панели закрывает Dock и показывает back-кнопку.

Dock не является контентным overlay: его высота сокращает скролл-фрейм
`.sg-page-content`. Скрипт измеряет Dock и поддерживает это правило на всех
breakpoint.

## Файлы подключения

```html
<link rel="stylesheet" href=".../sg-ui.css">
<link rel="stylesheet" href=".../components/button/button.css">
<link rel="stylesheet" href=".../components/dock/dock.css">
<script defer src=".../sg-ui.js"></script>
<script defer src=".../components/icons/icons.js"></script>
<script defer src=".../components/button/button.js"></script>
<script defer src=".../components/dock/dock.js"></script>
```
