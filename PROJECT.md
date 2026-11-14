# Устройство проекта

Краткое описание структуры и ключевых механик. Пользовательское описание
проекта – в [README.md](README.md).

Для запуска – `pip install -r requirements.txt` и `python app.py`.
Открыть `http://127.0.0.1:5000`

## Файловая структура

```
.
├── app.py                  # точка входа: Flask app, cookie-сессия, g.user
├── data.py                 # моки SESSIONS + словари анкеты (шкалы, вопросы)
├── requirements.txt        # Flask>=3.0
├── README.md               # описание проекта
├── PROJECT.md              # этот файл
│
├── routes/                 # Flask blueprints (роутинг)
│   ├── main.py             # /, /create, /join, /logout
│   ├── session.py          # /session/<id>, /data, /add-participant, /remove-participant
│   ├── survey.py           # /session/<id>/survey (GET + POST)
│   └── result.py           # /session/<id>/result, /distribute
│
├── services/               # чистая логика, без Flask
│   └── distribution.py     # distribute_teams (пока рандом)
│
├── templates/              # Jinja-шаблоны
│   ├── base.html           # общий каркас: head, SVG-спрайт, toast
│   ├── index.html          # главная
│   ├── create.html         # создание сессии
│   ├── join.html           # вход по коду
│   ├── session.html        # сессия (организатор / участник)
│   ├── survey.html         # анкета
│   └── result.html         # результат распределения
│
└── static/
    ├── css/                # style.css + по одному файлу на страницу
    │   ├── style.css
    │   ├── index.css
    │   ├── create.css
    │   ├── join.css
    │   ├── session.css
    │   ├── survey.css
    │   └── result.css
    ├── js/
    │   ├── common.js       # App.escapeHtml / App.initials / App.showToast
    │   ├── index.js
    │   ├── create.js
    │   ├── join.js
    │   ├── session.js
    │   ├── survey.js
    │   └── result.js
    └── fonts/              # Inter_18pt-{Regular,Medium,SemiBold,Bold}.ttf
```

## Данные

Всё в памяти, в `data.py`. Перезапустил `app.py` – потерял все сессии. SQLite не подключён.

`SESSIONS` – словарь. Ключ – код сессии (`AB12-CD34`). Значение:
- `id`, `code`, `title`, `organizer`, `organizer_id`, `organizer_in_distribution`, `password`
- `participants` – список людей: `{id, name, connected, survey, organizer}`
- `responses` – ответы анкеты: `{user_id: {python: 3, java: 2, ..., m1: 5}}`
- `teams` – результат распределения `[[id, ...], ...]`, `None` пока не сформировали
- `distribution_params` – `{mode, value}` последнего запуска

`MIN_PARTICIPANTS = 4`. Ниже в файле – контент анкеты: секции, шкалы, вопросы, группы мотивации.

## Идентификация

При создании сессии или входе через `/join` в cookie пишется `{user_id, code}`. Кука подписана `app.secret_key`, живёт 7 дней.

На каждом запросе `app.before_request` читает куку и кладёт в `g.user`. Если `user_id` совпадает с `organizer_id`, а организатора нет в `participants` (не участвует) – собирает «виртуального» организатора на лету.

Роль = флаг `organizer` у пользователя.

## Пароль организатора

На `/create` – необязательное поле. Хранится открытым текстом (MVP).

На `/join` – если человек выбрал в списке организатора и пароль задан, показывается поле ввода. Не совпало – 403.

Защищает только вход под именем организатора. Участники входят по коду без пароля.

## Участие организатора

Тумблер `participate` на `/create`:
- **включён** – организатор в `participants`, видит «Свою анкету», проходит её, участвует в распределении
- **выключен** – организатора нет в списке, нет блока анкеты, `/survey` редиректит на сессию. На `/join` он виден – можно вернуться по паролю

## Работа с участниками

Добавление и удаление – через `POST`, ответ содержит свежий `participants`, JS перерисовывает список локально. Перезагрузки страницы нет.

Удаление – двойной клик по «×» (первый – включает подтверждение, второй – удаляет). У организатора и у самого себя кнопки нет.

Раз в 5 секунд клиент дёргает `GET /session/<id>/data`. Если данные отличаются – перерисовка. Если сервер вернул 403 (тебя удалили) – редирект на `/join?code=...`.

## Анкета

Два шага – техника и мотивация. Валидация: шаг 1 не заполнен – на шаг 2 не перейти; что-то не заполнено в конце – submit не пройдёт.

`GET /session/<id>/survey` отдаёт `existing` – прошлые ответы. JS восстанавливает отмеченные radio.

`POST /session/<id>/survey` принимает плоский dict `{python: 3, ..., m1: 5}`, кладёт в `SESSIONS[code]['responses'][user_id]`, ставит участнику `survey=True`.

Организатор без участия при попытке открыть анкету редиректится на сессию.

## Распределение

Кнопка «Сформировать команды» на сессии. Активна, когда `total >= 4` и все анкеты заполнены. Шлёт `POST /session/<id>/distribute`.

Сервер проверяет `MIN_PARTICIPANTS` и что все `survey=True`, берёт только заполнивших.

`services/distribution.py::distribute_teams` – `shuffle` + round-robin в N команд. Навыки и мотивацию не учитывает, это TODO.

Два режима: `mode=size` (участников в команде) и `mode=count` (количество команд).

Результат кладётся в `SESSIONS[code]['teams']`, редирект на `/session/<id>/result`.

На result – 3 метрики (всего / команд / среднее) и карточки команд. «Переформировать» видит только организатор.

## Что НЕ реализовано (точки роста)

- Реальный алгоритм распределения с учётом технических навыков и мотивации.
- Хранение данных между перезапусками (SQLite).
- Хеширование пароля (`werkzeug.security`).
- CSRF-защита (`Flask-WTF`).
- Боевой `secret_key` через переменные окружения.
- WebSocket вместо polling (для real-time).
- Приглашения по уникальным токенам.
