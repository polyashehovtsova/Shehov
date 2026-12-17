# ExoVet

Учебный веб-проект для поиска ветеринаров для экзотических питомцев. На главной показаны питомцы и трекеры. Каталог вымышленных специалистов доступен по адресу /doctors.

## Локальный запуск

Понадобятся Git и Node.js **24 LTS**. Проверьте, что `node -v` начинается с `v24.`. npm входит в установку Node.js.

```sh
git clone https://github.com/polyashehovtsova/Shehov.git
cd Shehov
npm ci
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000) или адрес, указанный в терминале. Для просмотра главной достаточно файлов репозитория. В PowerShell при блокировке `npm.ps1` используйте `npm.cmd ci` и `npm.cmd run dev`.

## Переменные окружения

Главную и каталог можно посмотреть без базы. Для входа и записи на приём настройте Supabase по инструкции ниже. Скопируйте .env.example в .env.local, заполните два публичных параметра и перезапустите сервер. Для готовой сборки задайте их до npm run build.

| Имя | Назначение |
| --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | Адрес проекта Supabase |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Публичный ключ клиента Supabase |
| VERCEL_OIDC_TOKEN | Серверная авторизация Vercel AI Gateway на Vercel |
| AI_GATEWAY_API_KEY | Альтернативный серверный ключ для локального подбора врача. Имеет приоритет над OIDC |
| CI | Playwright определяет режим CI. GitHub Actions задаёт переменную автоматически |
| EXOVET_TEST_ACCOUNTS | Путь к локальному JSON с учебными аккаунтами для отдельного теста записи |

Конфигурация Playwright сама передаёт серверу COURSE_DEMO и LLM_MODE. Тест локального времени задаёт TZ дочернему процессу. Вручную задавать эти три переменные не нужно. Храните .env.local и данные для входа вне Git.

## Проверки

```sh
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

При блокировке `npx.ps1` используйте `npx.cmd playwright install chromium`. Playwright запускает отдельный сервер на порту 3100. GitHub Actions прогоняет проверки при push и pull request. Перед тестами остановите запущенный вручную сервер разработки. Для повторного запуска собранного приложения используйте npm start, для тестов в режиме наблюдения — npm run test:watch.

## Файлы проекта

- `app/page.tsx` — главная страница с трекерами.
- `components/doctor-search.tsx` — данные врачей, фильтр и карточки.
- `app/api/health/route.ts` — серверный маршрут для проверки запуска.
- `components/course-card.tsx` — исходный пример компонента для МЗ‑2.
- `components/ui/button.tsx` — локальный компонент на Radix Slot.
- `app/globals.css` — токены оформления Tailwind.
- `PRODUCT.md`, `CLAUDE.md`, `DESIGN.md`, `DECISIONS.md` — продукт, правила, дизайн и журнал решений.
- `docs/specs/doctor-search.md` — спецификация и план первой фичи.

## КТ-2 · Главная

| Экран | Состояние | Локальный адрес |
| --- | --- | --- |
| Главная | Загрузка | http://localhost:3000/?state=loading |
| Главная | Нет трекеров | http://localhost:3000/?state=empty |
| Главная | Ошибка | http://localhost:3000/?state=error |
| Главная | Успех | http://localhost:3000/?state=success |

Без параметра открывается пустое состояние. Загрузка и ошибка имитируются для демонстрации. Повтор переводит в успешное состояние. Выбор питомцев и трекеров хранится в памяти открытой страницы. Данные вымышлены. Скриншоты находятся в docs/screens/.

## КТ-2 · Обсуждения

| Экран | Состояние | Локальный адрес |
| --- | --- | --- |
| Обсуждения | Знакомство | http://localhost:3000/discussions?state=intro |
| Обсуждения | Лента | http://localhost:3000/discussions?state=success |
| Обсуждения | Выбор тем | http://localhost:3000/discussions?state=filters |
| Обсуждения | По темам | http://localhost:3000/discussions?state=filtered |
| Обсуждения | Ветка и ответ врача | http://localhost:3000/discussions?state=thread |
| Обсуждения | Загрузка | http://localhost:3000/discussions?state=loading |
| Обсуждения | Пустая лента | http://localhost:3000/discussions?state=empty |
| Обсуждения | Ошибка | http://localhost:3000/discussions?state=error |
| Ответ | Ошибка | http://localhost:3000/discussions?state=reply-error |
| Ответ | Успех | http://localhost:3000/discussions?state=reply-success |
| Создание ветки | Ошибка | http://localhost:3000/discussions?state=new-error |
| Создание ветки | Успех | http://localhost:3000/discussions?state=new-success |

Ветка открывается из уже загруженной ленты. У неё нет отдельного сетевого запроса. Выберите «Темы», затем «Линька» и «Показать обсуждения». Откройте вопрос о Бублике. Введите ответ и нажмите стрелку. Новые сообщения и ветки сохраняются до перезагрузки. Форма создания доступна по кнопке «Новая ветка». Данные демонстрационные.

## КТ-2 · Профиль и чат

| Экран | Состояние | Локальный адрес |
| --- | --- | --- |
| Профиль врача | Успех | http://localhost:3000/doctors/sokolova?state=success |
| Профиль врача | Нет профиля | http://localhost:3000/doctors/sokolova?state=empty |
| Профиль врача | Ошибка | http://localhost:3000/doctors/sokolova?state=error |
| Профиль врача | Загрузка | http://localhost:3000/doctors/sokolova?state=loading |
| Чат | Переписка | http://localhost:3000/doctors/sokolova?state=chat |
| Чат | Ошибка ввода | http://localhost:3000/doctors/sokolova?state=chat-error |
| Чат | Сообщение добавлено | http://localhost:3000/doctors/sokolova?state=chat-success |

В ветке про Бублика нажмите «Профиль врача», затем «Написать в чат». Переписка входит в профиль, отдельного запроса к серверу для неё нет. Пустое сообщение вызывает ошибку. Непустое появляется в конце диалога. Переписка учебная. Кнопка «Записаться» открывает /appointments с данными Supabase.

## КТ-3 · Приёмы

1. Для новой базы примените обе SQL-миграции из supabase/migrations в порядке имён после проверки. На учебной базе ExoVet они уже применены.
2. В локальном .env.local задайте NEXT_PUBLIC_SUPABASE_URL и NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY по .env.example. Для подтверждения регистрации разрешите адрес /appointments с нужным доменом в Supabase Auth.
3. Запустите npm ci и npm run dev. Откройте /appointments из меню, профиля на главной или чата врача.
4. Владелец регистрируется по почте, добавляет питомца и выбирает время. Для кабинета врача используйте отдельный аккаунт с профилем doctors, назначенным администратором. Самостоятельная регистрация врача закрыта.

[Схема](docs/schema.md) · [Права и проверка API](docs/security.md) · [Сценарий записи экрана](docs/kt3-video.md)

### Дополнительная проверка записи с Supabase

Этот сценарий запускается отдельно от npm run test:e2e. Используйте учебную базу. Тест создаёт, переносит, отменяет и удаляет тестовую запись. У владельца должен быть питомец «Бублик · Геккон», а у врача — профиль «Анна Соколова · Герпетолог».

Укажите в EXOVET_TEST_ACCOUNTS абсолютный путь к JSON-файлу вне репозитория. Внутри нужен массив объектов с полями role, email и password для ролей owner и doctor. После установки Chromium и настройки Supabase выполните в первом терминале

~~~sh
npm run build
npm start -- --hostname 127.0.0.1 --port 3137
~~~

Во втором терминале из корня проекта выполните

~~~sh
npx playwright test --config playwright.live.config.ts
~~~

## Подбор врача с ИИ

На /doctors укажите вид питомца. Для реального ответа нужен доступ к Vercel AI Gateway. Ключ хранится только на сервере. Без доступа остаётся ручной фильтр. Состояния для демонстрации открываются по адресам /doctors?llm=loading, /doctors?llm=error и /doctors?llm=timeout. При открытии этих ссылок запрос к модели не выполняется.
