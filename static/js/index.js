(() => {
    'use strict';

    const form = document.getElementById('joinCodeForm');
    const input = document.getElementById('joinCodeInput');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = input.value.trim().toUpperCase();
        if (!code) {
            input.focus();
            return;
        }
        window.location.href = `/join?code=${encodeURIComponent(code)}`;
    });
})();