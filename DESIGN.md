# ExoVet · правила интерфейса

[UI-kit в Figma](https://www.figma.com/design/qXTSPkqrTBbUzUhhJs9VoS/ExoVet?node-id=703-3409) · локальная копия ExoVet.fig от 15 декабря 2026 года, страница «Дизайн (итог)». [Основной сценарий](https://www.figma.com/design/qXTSPkqrTBbUzUhhJs9VoS/ExoVet?node-id=666-1140).

## Как собрать экран

1. Перед вёрсткой выбери раздел. Для главной используй bg-fade-home, для обсуждений bg-fade-topics, для врача bg-fade-doctors, для медкарты bg-fade-records. Кнопки и навигация используют bg-fade-button и text-on-primary.
2. Заголовок страницы получает text-display, блока — text-title. Для чтения используй text-body, для действий text-action, для коротких меток text-caption. Каждый класс задаёт размер, насыщенность и высоту строки.
3. Используй общие компоненты кнопок и карточек. Карточка получает bg-tile, rounded-card и shadow-card. Поле получает rounded-control. Начни с одной колонки на 375 px, на 768 и 1440 px проверь переносы и ширину карточек.
4. Подготовь загрузку, пустой результат, ошибку и успех. При ошибке предложи повторить запрос, при пустой ленте — сбросить фильтр. Форме нужны ошибка и подтверждение отправки.

## Запреты

- Не указывай цвета, размеры текста, отступы, тени и радиусы литералами в компонентах, в том числе в произвольных классах Tailwind.
- Не переопределяй вес или высоту строки у класса типографики. Если нужен другой стиль, сначала обнови токены и эту таблицу.
- Не заменяй текст и интерактивные элементы скриншотом макета.
- Не меняй классы оформления готового экрана отдельно от правил или токенов.

## Соответствие макету

Локальный Nunito подключён через next/font/local. Размеры взяты из связанных стилей Exovet/Типографика. Капсула использует большой радиус для любой высоты. Для ошибок выбран тёмный оттенок «Линька», для успеха — акцент обсуждений. Это назначение ролей в коде. Градиенты разделов направлены сверху вниз. Базовый шаг Tailwind равен 4 px, например p-5 даёт 20 px.

| Токен | Значение | Стиль в UI-kit |
| --- | --- | --- |
| --font-nunito | Nunito 400, 600, 700, 800 | Типографика Nunito |
| `--color-ink` | #211C19 | Основной |
| `--color-secondary` | #6C625B | Вторичный |
| `--color-on-primary` | #FCF8F0 | На тёмном |
| `--color-canvas` | #FCF8F0 | Начало фонов |
| `--color-surface` | #FFFFFF | Белая |
| `--color-tile` | #FFFCF8 | Плитка |
| `--color-line` | #E9DED0 | Обводка плитки |
| `--color-muted` | #EDE3F7 | Плашка врача |
| `--color-primary` | #171412 | Чёрная |
| `--color-primary-hover` | #2F2926 | Светлый край |
| `--color-danger` | #8F4561 | Линька |
| `--color-success` | #40543A | Обсуждения |
| `--color-food` | #A34D21 | Питание |
| `--color-weight` | #42613A | Вес |
| `--color-habitat` | #66408C | Террариум |
| `--color-medicine` | #356677 | Лекарства |
| `--color-bath` | #75583F | Купание |
| `--color-home` | #FDE6D2 | Главная и трекеры |
| `--color-doctors` | #E8DDF6 | Врачи |
| `--color-records` | #F6C9D8 | Медкарта |
| `--color-topics` | #E7F0D8 | Обсуждения, фон |
| `--text-accent` | 42.8px | Акцент |
| `--text-accent--font-weight` | 800 | Акцент |
| `--text-accent--line-height` | 1.2 | Акцент |
| `--text-display` | 33px | Заголовок экрана |
| `--text-display--font-weight` | 800 | Заголовок экрана |
| `--text-display--line-height` | 1.2 | Заголовок экрана |
| `--text-title` | 25.4px | Заголовок блока |
| `--text-title--font-weight` | 700 | Заголовок блока |
| `--text-title--line-height` | 1.2 | Заголовок блока |
| `--text-subtitle` | 19.5px | Подзаголовок |
| `--text-subtitle--font-weight` | 700 | Подзаголовок |
| `--text-subtitle--line-height` | 1.2 | Подзаголовок |
| `--text-body` | 15px | Основной текст |
| `--text-body--font-weight` | 400 | Основной текст |
| `--text-body--line-height` | 1.3 | Основной текст |
| `--text-action` | 15px | Действие |
| `--text-action--font-weight` | 700 | Действие |
| `--text-action--line-height` | 1.2 | Действие |
| `--text-caption` | 11.5px | Подпись |
| `--text-caption--font-weight` | 600 | Подпись |
| `--text-caption--line-height` | 1.2 | Подпись |
| `--spacing` | 4px | Базовый шаг |
| `--spacing-gap-4` | 4px | Отступы и промежутки |
| `--spacing-gap-8` | 8px | Отступы и промежутки |
| `--spacing-gap-10` | 10px | Отступы и промежутки |
| `--spacing-gap-12` | 12px | Отступы и промежутки |
| `--spacing-gap-16` | 16px | Отступы и промежутки |
| `--spacing-gap-20` | 20px | Отступы и промежутки |
| `--spacing-gap-24` | 24px | Отступы и промежутки |
| `--spacing-gap-28` | 28px | Отступы и промежутки |
| `--spacing-gap-32` | 32px | Отступы и промежутки |
| `--radius-ui-10` | 10px | Радиусы скругления |
| `--radius-ui-12` | 12px | Радиусы скругления |
| `--radius-ui-16` | 16px | Радиусы скругления |
| `--radius-ui-20` | 20px | Радиусы скругления |
| `--radius-ui-24` | 24px | Радиусы скругления |
| `--radius-ui-36` | 36px | Радиусы скругления |
| `--radius-ui-57` | 57px | Радиусы скругления |
| `--radius-control` | 16px | Радиусы скругления |
| `--radius-card` | 24px | Радиусы скругления |
| `--radius-pill` | 9999px | Капсула |
| `--shadow-card` | 0 2px 6px rgb(43 33 26 / 13%) | Мягкая |
| `--shadow-raised` | 0 4px 9px rgb(43 33 26 / 24%) | Объёмная |
| `--background-image-fade-home` | linear-gradient(var(--color-canvas), var(--color-home)) | Градиенты / Главная и трекеры |
| `--background-image-fade-doctors` | linear-gradient(var(--color-canvas), var(--color-doctors)) | Градиенты / Врачи |
| `--background-image-fade-records` | linear-gradient(var(--color-canvas), var(--color-records)) | Градиенты / Питомцы и медкарта |
| `--background-image-fade-topics` | linear-gradient(var(--color-canvas), var(--color-topics)) | Градиенты / Обсуждения |
| `--background-image-fade-button` | linear-gradient(var(--color-primary-hover), var(--color-primary)) | Градиенты / Кнопка и тёмная навигация |

## Главная по исходным фреймам

[Без трекеров](https://www.figma.com/design/qXTSPkqrTBbUzUhhJs9VoS/ExoVet?node-id=666-2625) и [с трекерами](https://www.figma.com/design/qXTSPkqrTBbUzUhhJs9VoS/ExoVet?node-id=670-3591). Сохраняем одну колонку. Единица --u равна ширине контейнера, делённой на 513, максимум 1 px. Размеры и интервалы в app/home.css следуют координатам этих фреймов. Системное время и индикаторы устройства оставляем браузеру и ОС. На широких экранах выравниваем приложение по центру.

| Токен | Значение | Источник |
| --- | --- | --- |
| --color-food-light / --color-food-bright | #FFE9D6 / #FF9D58 | Градиент активной кнопки главной |
| --color-pet-glass | Белый 70% | Адаптация матового фона карточек для браузера |
| --color-pet-shadow | #7F461322 | Мягкая тень под гекконом |
| --shadow-pet-raised | Внутренний блик и тень | Упрощение эффектов круглых кнопок |
| --text-pet-min / --text-pet-copy-min / --text-pet-tile-min | 10 / 12 / 9 px | Ограничение уменьшения подписей, текста и меток на узких экранах |

## Обсуждения

[Лента из основного сценария](https://www.figma.com/design/qXTSPkqrTBbUzUhhJs9VoS/ExoVet?node-id=687-883). Лента и ветка используют общий фон bg-fade-topics. Прокручивается список, навигация остаётся снизу. Активная вкладка подсвечена зелёным. Фильтры открываются снизу, знакомство — по центру. Метки статусов повторяют смысл цветового выделения текстом.

| Токен | Значение | Стиль в UI-kit |
| --- | --- | --- |
| --color-topic-selected | #DDE8CB | Герпетология · Питание |
| --color-topic-active | #98BA64 | Активная вкладка обсуждений |
| --color-topic-rule | #D9E1D0 | Разделитель обсуждений |

## Профиль врача

[Профиль](https://www.figma.com/design/qXTSPkqrTBbUzUhhJs9VoS/ExoVet?node-id=666-2002) и [чат](https://www.figma.com/design/qXTSPkqrTBbUzUhhJs9VoS/ExoVet?node-id=666-2072) используют bg-fade-doctors. Показатели расположены в три колонки. Кнопка чата вынесена из прокручиваемой области для видимости на коротких экранах.

| Токен | Значение | Стиль в UI-kit |
| --- | --- | --- |
| --color-doctor-active | #CEB4F3 | Градиент иконки «Врачи», нижняя точка |

## КТ-3 · Приёмы

Экран /appointments использует Nunito и существующие токены. Форма и запись оформлены как карточки tile, действия используют fade-button и muted. Состояния «Назначен», «Отменён» и «Завершён» подписаны текстом. На узком экране форма расположена над записями, на широком они стоят рядом. В кабинете врача расписание занимает всю колонку.
