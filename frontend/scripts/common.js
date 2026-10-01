/* =============================================================
   ОБЩИЙ JS ДЛЯ ВСЕХ СТРАНИЦ
   -------------------------------------------------------------
   Что тут:
   - Инициализация темы (светлая/тёмная) и её сохранение
   - Переключатель темы в топбаре
   - Меню пользователя (открытие/закрытие, Escape, клик вне)

   Как пользоваться:
   - Подключай этот файл ПЕРЕД своим inline-скриптом
   - Если на странице есть свой попап (например, пикер),
     зарегистрируй его через window.App.registerCloser(fn) —
     тогда он будет закрываться вместе с меню пользователя.
============================================================= */
'use strict';

window.App = {
    _closers: [],

    /* Регистрация закрывателя (для попапов конкретной страницы) */
    registerCloser(fn) {
        this._closers.push(fn);
    },

    /* Закрыть всё: меню пользователя + зарегистрированные попапы */
    closeAll() {
        this._closers.forEach(fn => fn());
    }
};

(function () {
    const root = document.documentElement;
    const THEME_KEY = 'theme';

    /* ----- Тема: инициализация ----- */
    (function initTheme() {
        let saved = null;
        try { saved = localStorage.getItem(THEME_KEY); } catch (_) {}
        if (saved === 'light' || saved === 'dark') {
            root.setAttribute('data-theme', saved);
            return;
        }
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    })();

    /* ----- Тема: переключатель ----- */
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';

            /* включаем глобальный плавный переход */
            root.classList.add('theme-transition');

            /* меняем тему */
            root.setAttribute('data-theme', next);
            try { localStorage.setItem(THEME_KEY, next); } catch (_) {}

            /* через 400ms снимаем — чуть дольше, чем 0.35s, чтобы не оборвать анимацию */
            setTimeout(() => {
                root.classList.remove('theme-transition');
            }, 400);
        });
    }

    /* ----- Escape: глобальный закрыватель -----
       Навешивается всегда, независимо от того, есть ли на
       странице меню пользователя. Иначе на страницах без меню
       Escape не закроет попапы, зарегистрированные через App. */
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') window.App.closeAll();
    });

    /* ----- Меню пользователя ----- */
    const userMenu = document.querySelector('.user-menu');
    if (userMenu) {
        const userChip = userMenu.querySelector('.user-chip');

        function closeUserMenu() {
            userMenu.classList.remove('open');
        }

        window.App.registerCloser(closeUserMenu);

        userChip.addEventListener('click', (e) => {
            e.stopPropagation();
            const wasOpen = userMenu.classList.contains('open');
            window.App.closeAll();
            if (!wasOpen) {
                userMenu.classList.add('open');
            }
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.user-menu')) closeUserMenu();
        });
    }
})();