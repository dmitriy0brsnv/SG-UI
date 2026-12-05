# Shadow Genetics UI

**SG UI** — динамичная дизайн-система, в которой интерфейс меняет композицию
в зависимости от сценария и удерживает фокус на важном.

## Подключение в Tilda

Добавьте в **Настройки сайта → Ещё → HTML-код для HEAD**:

```html
<link rel="stylesheet" href="https://dmitriy0brsnv.github.io/SG-UI/sg-ui.css">
<script defer src="https://dmitriy0brsnv.github.io/SG-UI/sg-ui.js"></script>
```

Адрес заработает после первого успешного запуска публикации GitHub Pages.
Каждое изменение, отправленное в `main`, автоматически становится доступно по
этим же ссылкам.

## Структура

```
src/
  sg-ui.css       # дизайн-токены и стили компонентов
  sg-ui.js        # поведение интерактивных компонентов
  index.html      # страница для проверки библиотеки
.github/workflows/deploy-pages.yml
```

Первый компонент системы — Action Dock — будет размещён в `src/` отдельными
CSS- и JS-модулями, когда утвердим его сценарии и состояния.

## Основа страницы

Базовые правила SG UI зафиксированы в [спецификации Page Shell](docs/specs/page-shell.md).
Готовая разметка находится в [шаблоне страницы](src/templates/page-shell.html),
а опубликованный пример — на [странице библиотеки](https://dmitriy0brsnv.github.io/SG-UI/).

Для быстрой проверки в Tilda используйте [инструкцию и тестовый embed](docs/integrations/tilda.md).
Правила [кнопок и Action Dock](docs/specs/buttons-and-dock.md) находятся в отдельной спецификации.
