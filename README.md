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

Откройте [http://localhost:3000](http://localhost:3000) или адрес, указанный в терминале. Для первого запуска достаточно файлов репозитория. В PowerShell при блокировке `npm.ps1` используйте `npm.cmd ci` и `npm.cmd run dev`.

## Проверки

```sh
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

При блокировке `npx.ps1` используйте `npx.cmd playwright install chromium`. Playwright запускает отдельный сервер на порту 3100. GitHub Actions прогоняет проверки при push и pull request.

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
