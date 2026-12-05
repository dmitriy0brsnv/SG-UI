# SG UI в Tilda

Ниже — минимальный способ проверить библиотеку на одной странице Tilda, не
меняя её остальные блоки.

## 1. Подключить библиотеку

В **Настройки сайта → Ещё → HTML-код для HEAD** вставьте:

```html
<link rel="stylesheet" href="https://dmitriy0brsnv.github.io/SG-UI/sg-ui.css">
<link rel="stylesheet" href="https://dmitriy0brsnv.github.io/SG-UI/components/button/button.css">
<link rel="stylesheet" href="https://dmitriy0brsnv.github.io/SG-UI/components/dock/dock.css">
<script defer src="https://dmitriy0brsnv.github.io/SG-UI/sg-ui.js"></script>
<script defer src="https://dmitriy0brsnv.github.io/SG-UI/components/icons/icons.js"></script>
<script defer src="https://dmitriy0brsnv.github.io/SG-UI/components/button/button.js"></script>
<script defer src="https://dmitriy0brsnv.github.io/SG-UI/components/dock/dock.js"></script>
```

Сохраните настройки.

## 2. Вставить тестовую страницу

На нужной странице добавьте блок **T123 — HTML-код**. Вставьте в него целиком
содержимое `src/examples/tilda-page-check.embed.html`, сохраните и опубликуйте
страницу. В примере уже есть небольшой script только для кнопки открытия Dock.
Подключённый `sg-ui.js` измеряет Dock и задаёт высоту скролл-фрейма контента.

У корневого элемента тестовой страницы есть классы `sg-ui sg-check`: поэтому
правила SG UI действуют только внутри этого блока и не переопределяют другие
блоки Tilda. Не нужно добавлять класс к `body` или менять CSS сайта.

## 3. Проверить

* На ширине до 767 px тёмная полоса растягивается от края до края.
* С 768 px контент ограничен 540 px, с 992 px — 780 px, с 1440 px — 1200 px,
  с 1920 px — 1440 px.
* Dock начинается с кнопкой «Меню» по центру; при открытии появляются три
  action item.
* Прокрутка контента скрывает Dock. Его высота вычитается из скролл-фрейма, а
  не накладывается поверх контента.
