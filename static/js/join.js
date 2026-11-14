(() => {
    'use strict';

    const SESSION = window.SESSION;
    const ORGANIZER_LOWER = SESSION.organizer.toLowerCase();

    document.getElementById('sessionTitle').textContent = SESSION.title;
    document.getElementById('sessionCode').textContent = SESSION.code;
    document.getElementById('organizerName').textContent = SESSION.organizer;
    document.title = `Подключение к сессии: ${SESSION.title}`;

    const wrap = document.getElementById('joinNames');
    const joinBtn = document.getElementById('joinBtn');
    const addForm = document.getElementById('addSelfForm');
    const addInput = document.getElementById('addSelfInput');
    const selectPassInput = document.getElementById('joinSelectPassword');
    const addPassInput = document.getElementById('addSelfPassword');

    let selectedIndex = -1;

    function updateSelectPasswordVisibility() {
        const person = selectedIndex >= 0 ? SESSION.people[selectedIndex] : null;
        const show = SESSION.has_password && person && person.name.toLowerCase() === ORGANIZER_LOWER;
        selectPassInput.style.display = show ? '' : 'none';
        if (!show) selectPassInput.value = '';
    }

    function updateAddPasswordVisibility() {
        const name = addInput.value.trim();
        const show = SESSION.has_password && name.toLowerCase() === ORGANIZER_LOWER;
        addPassInput.style.display = show ? '' : 'none';
        if (!show) addPassInput.value = '';
    }

    function render() {
        wrap.innerHTML = SESSION.people.map((person, index) => {
            const classes = 'join-name' + (index === selectedIndex ? ' is-selected' : '');
            const crown = person.organizer
                ? '<svg class="join-name-crown" width="12" height="12"><use href="#i-crown"/></svg>'
                : '';
            return `
                <button type="button" class="${classes}" data-index="${index}">
                    <span class="avatar avatar--sm">${App.escapeHtml(App.initials(person.name))}</span>
                    <span class="join-name-text">${App.escapeHtml(person.name)}${crown}</span>
                </button>
            `;
        }).join('');

        wrap.querySelectorAll('.join-name').forEach(btn => {
            btn.addEventListener('click', () => {
                selectedIndex = Number(btn.dataset.index);
                joinBtn.disabled = false;
                render();
                updateSelectPasswordVisibility();
            });
        });
    }

    async function submitJoin(name, password) {
        try {
            const resp = await fetch(`/join/${SESSION.id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, password })
            });
            const data = await resp.json();
            if (!data.ok) {
                App.showToast(data.error || 'Ошибка', 'error');
                return;
            }
            window.location.href = `/session/${data.code}`;
        } catch (_) {
            App.showToast('Ошибка сети', 'error');
        }
    }

    joinBtn.addEventListener('click', () => {
        if (selectedIndex < 0) return;
        const person = SESSION.people[selectedIndex];
        const isOrg = person.name.toLowerCase() === ORGANIZER_LOWER;
        const pass = (isOrg && SESSION.has_password) ? selectPassInput.value : '';
        submitJoin(person.name, pass);
    });

    addForm.addEventListener('submit', e => {
        e.preventDefault();
        const name = addInput.value.trim().replace(/\s+/g, ' ');
        if (name.length < 2) { addInput.focus(); return; }
        const isOrg = name.toLowerCase() === ORGANIZER_LOWER;
        const pass = (isOrg && SESSION.has_password) ? addPassInput.value : '';
        submitJoin(name, pass);
    });

    addInput.addEventListener('input', updateAddPasswordVisibility);

    render();
})();