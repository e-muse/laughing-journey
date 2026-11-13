/* =============================================================
   ОБЩИЙ JS ДЛЯ ВСЕХ СТРАНИЦ
============================================================= */
'use strict';

(function () {
    let toastTimer = null;

    const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);

    const initials = name => name.trim().split(/\s+/).filter(Boolean).slice(0, 2)
        .map(part => part[0].toLocaleUpperCase('ru')).join('');

    window.App = {
        _closers: [],

        registerCloser(fn) {
            this._closers.push(fn);
        },

        closeAll() {
            this._closers.forEach(fn => fn());
        },

        escapeHtml,

        initials,

        showToast(message, type = 'success') {
            const el = document.getElementById('toast');
            if (!el) return;
            el.textContent = message;
            el.className = 'toast show ' + (type === 'error' ? 'is-error' : 'is-success');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
        }
    };

    /* ----- Escape: глобальный закрыватель ----- */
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