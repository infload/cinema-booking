# Антракт: афиша и бронирование мест

React SPA и ASP.NET Core Web API. База данных SQLite через Entity Framework Core.

## Что нужно установить

1. .NET SDK 8: https://dotnet.microsoft.com/download/dotnet/8.0
2. Node.js 18 или новее: https://nodejs.org
3. Git

Проверка: в терминале `dotnet --version` и `node --version`.

## Запуск

Нужны два терминала.

Терминал 1, сервер:

    cd backend/Cinema.Api
    dotnet restore
    dotnet run

Сервер стартует на http://localhost:5080. При первом запуске сам создаст файл базы `cinema.db`, залы, семь мероприятий с сеансами и администратора.

Терминал 2, клиент:

    cd frontend
    npm install
    npm run dev

Сайт откроется на http://localhost:5173. Запросы на `/api` Vite сам перенаправляет на сервер.

## Вход в админку

Адрес: http://localhost:5173/admin

Логин `admin`, пароль `admin123`. Меняются в `backend/Cinema.Api/appsettings.json`, раздел `Admin`. Пароль попадает в таблицу `Users` только в виде BCrypt-хеша. Если менять логин или пароль после первого запуска, удалите файл `cinema.db`, он пересоздастся.

Перед сдачей поменяйте `Jwt:Key` в `appsettings.json` на свою длинную строку.

## Если что-то не работает

1. Порт 5080 занят: поменяйте его в `Program.cs` (`UseUrls`) и в `frontend/vite.config.js` (`proxy`).
2. Ошибка про базу после изменения моделей: удалите `backend/Cinema.Api/cinema.db` и запустите сервер заново.
3. Шрифты не загрузились: сайт работает и без них, подставится системный шрифт. Нужен интернет.
4. `dotnet restore` не может скачать пакеты: проверьте интернет и прокси.

## API

| Метод | Адрес | Доступ | Назначение |
|---|---|---|---|
| GET | /api/events?date=&genre=&age=&page=&pageSize= | все | список с фильтрами на сервере и пагинацией |
| GET | /api/events/{id} | все | карточка и будущие сеансы (`all=true` отдаёт все) |
| GET | /api/genres | все | список жанров для фильтра |
| GET | /api/sessions/{id}/seats | все | схема зала и занятые места |
| POST | /api/bookings | все | создать бронь, 201 или 409 если место занято |
| GET | /api/bookings/{code} | все | данные брони по коду |
| POST | /api/auth/login | все | получить JWT |
| POST, PUT, DELETE | /api/events, /api/events/{id} | админ | управление афишей |
| GET | /api/halls | админ | список залов |
| POST, PUT, DELETE | /api/sessions, /api/sessions/{id} | админ | управление сеансами |
| GET | /api/bookings?eventId=&sessionId=&date= | админ | список броней с фильтрами |
| DELETE | /api/bookings/{id} | админ | отменить бронь и освободить места |

Коды ответов: 200 и 201 при успехе, 204 без тела, 400 ошибка данных, 401 нет входа, 404 не найдено, 409 место уже занято.

## Публикация на GitHub

    git init
    git add .
    git commit -m "Афиша и бронирование мест"
    git branch -M main
    git remote add origin https://github.com/ВАШ_ЛОГИН/cinema-booking.git
    git push -u origin main

Репозиторий создайте заранее на github.com, кнопка New repository, без README.

## Скриншоты для отчёта

1. Афиша: http://localhost:5173
2. Карточка мероприятия: клик по любому билету
3. Схема зала с выбранными местами: клик по времени сеанса, отметьте 2 или 3 места
4. Подтверждение брони: заполните форму и нажмите «Забронировать»
5. Управление мероприятиями: /admin, затем «Мероприятия»
6. Список бронирований: «Бронирования» в админке

Для мобильной версии откройте DevTools (F12) и включите режим устройства. Схему зала на узком экране можно прокручивать вправо.

Отчёт с ER-диаграммой, описанием таблиц и обоснованием лежит в `REPORT.md`.
