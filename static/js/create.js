(() => {
    'use strict';

    /* =============================================================
       ЭЛЕМЕНТЫ
    ============================================================= */
    const form = document.getElementById('createForm');
    const sessionNameInput = document.getElementById('sessionName');
    const organizerInput = document.getElementById('organizerName');
    const toggle = document.getElementById('participateToggle');
    const nameInput = document.getElementById('participantName');
    const addBtn = document.getElementById('addParticipantBtn');
    const listEl = document.getElementById('participantsList');

    /* =============================================================
       СОСТОЯНИЕ
    ============================================================= */
    const participants = [];
    const colors = ['', 'avatar--violet', 'avatar--teal', 'avatar--amber', 'avatar--rose'];

    function getOrganizerName() {
        return organizerInput.value.trim().replace(/\s+/g, ' ');
    }

    function getSelfName() {
        if (!toggle.checked) return null;
        const name = getOrganizerName();
        return name.length >= 2 ? name : null;
    }

    function hasOrganizerNameConflict() {
        const org = getOrganizerName();
        if (org.length < 2) return null;
        const orgLower = org.toLowerCase();
        return participants.find(p => p.name.toLowerCase() === orgLower) || null;
    }

    /* =============================================================
       РЕНДЕР
    ============================================================= */
    function renderParticipants() {
        const selfName = getSelfName();
        let html = '';
        let renderIndex = 0;

        if (selfName) {
            html += `
                <li class="participant-row participant-row--compact">
                    <div class="participant-person">
                        <span class="avatar">${App.escapeHtml(App.initials(selfName))}</span>
                        <span class="participant-name">
                            ${App.escapeHtml(selfName)}
                            <span class="you-label">Вы</span>
                        </span>
                    </div>
                </li>
            `;
            renderIndex++;
        }

        participants.forEach((p, i) => {
            const color = colors[renderIndex % colors.length];
            html += `
                <li class="participant-row participant-row--compact">
                    <div class="participant-person">
                        <span class="avatar ${color}">${App.escapeHtml(App.initials(p.name))}</span>
                        <span class="participant-name">${App.escapeHtml(p.name)}</span>
                    </div>
                    <button type="button" class="remove-participant" data-index="${i}">
                        <svg><use href="#i-x"/></svg>
                    </button>
                </li>
            `;
            renderIndex++;
        });

        listEl.innerHTML = html;

        listEl.querySelectorAll('.remove-participant').forEach(btn => {
            btn.addEventListener('click', () => {
                participants.splice(Number(btn.dataset.index), 1);
                renderParticipants();
            });
        });
    }

    /* =============================================================
       ДОБАВЛЕНИЕ
    ============================================================= */
    function addParticipant() {
        const name = nameInput.value.trim().replace(/\s+/g, ' ');

        if (name.length < 2) {
            nameInput.focus();
            return false;
        }

        const org = getOrganizerName();
        if (org.length >= 2 && org.toLowerCase() === name.toLowerCase()) {
            App.showToast('Имя совпадает с именем организатора', 'error');
            nameInput.select();
            return false;
        }

        if (participants.some(p => p.name.toLowerCase() === name.toLowerCase())) {
            App.showToast('Такой участник уже есть в списке', 'error');
            nameInput.select();
            return false;
        }

        participants.push({ name });
        renderParticipants();
        return true;
    }

    addBtn.addEventListener('click', () => {
        if (addParticipant()) {
            nameInput.value = '';
            nameInput.focus();
        }
    });

    nameInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addBtn.click();
        }
    });

    toggle.addEventListener('change', renderParticipants);
    organizerInput.addEventListener('input', renderParticipants);

    organizerInput.addEventListener('blur', () => {
        const conflict = hasOrganizerNameConflict();
        if (conflict) {
            App.showToast(
                `Участник «${conflict.name}» уже есть в списке. Измените имя организатора или удалите участника`,
                'error'
            );
        }
    });

    /* =============================================================
       ОТПРАВКА
    ============================================================= */
    form.addEventListener('submit', async e => {
        e.preventDefault();

        const title = sessionNameInput.value.trim();
        if (title.length < 2) {
            App.showToast('Введите название сессии', 'error');
            sessionNameInput.focus();
            return;
        }

        const organizerName = getOrganizerName();
        if (organizerName.length < 2) {
            App.showToast('Введите ваше имя', 'error');
            organizerInput.focus();
            return;
        }

        const conflict = hasOrganizerNameConflict();
        if (conflict) {
            App.showToast(
                `Участник «${conflict.name}» уже есть в списке. Измените имя организатора или удалите участника`,
                'error'
            );
            organizerInput.focus();
            return;
        }

        const passwordInput = document.getElementById('sessionPassword');
        const password = passwordInput ? passwordInput.value.trim() : '';

        const payload = {
            title,
            organizer: organizerName,
            password,
            participate: toggle.checked,
            participants: participants.map(p => p.name)
        };

        try {
            const resp = await fetch('/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await resp.json();
            if (!data.ok) {
                App.showToast(data.error || 'Ошибка', 'error');
                return;
            }
            App.showToast('Сессия создана');
            setTimeout(() => { window.location.href = `/session/${data.code}`; }, 400);
        } catch (_) {
            App.showToast('Ошибка сети', 'error');
        }
    });

    renderParticipants();
})();