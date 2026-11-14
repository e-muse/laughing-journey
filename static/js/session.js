(() => {
    'use strict';

    const SESSION = window.SESSION;
    const CURRENT_USER = window.CURRENT_USER;
    const MIN_PARTICIPANTS = window.MIN_PARTICIPANTS;

    const isParticipant = !CURRENT_USER.organizer;
    const root = document.querySelector('.session-page');

    const participants = SESSION.participants;

    let distributionMode = 'size';
    let dirty = false;
    let confirmingId = null;
    let confirmTimer = null;

    document.getElementById('sessionTitle').textContent = SESSION.title;
    document.getElementById('sessionCode').textContent = SESSION.code;
    document.getElementById('organizerName').textContent = SESSION.organizer;
    document.title = `Сессия: ${SESSION.title}`;

    document.getElementById('copyCodeBtn').addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(SESSION.code);
            App.showToast('Код сессии скопирован');
        } catch (_) {
            App.showToast('Не удалось скопировать код', 'error');
        }
    });

    function getStats() {
        const total = participants.length;
        const completed = participants.filter(p => p.survey).length;
        return {
            total,
            connected: participants.filter(p => p.connected).length,
            completed,
            ready: total >= MIN_PARTICIPANTS && completed === total
        };
    }

    function resetConfirm() {
        if (confirmingId === null) return;
        const btn = document.querySelector(`.remove-participant[data-remove="${confirmingId}"]`);
        if (btn) {
            btn.classList.remove('is-confirming');
            btn.innerHTML = '<svg><use href="#i-x"></use></svg>';
        }
        confirmingId = null;
        if (confirmTimer) {
            clearTimeout(confirmTimer);
            confirmTimer = null;
        }
    }

    async function removeParticipantRequest(id) {
        try {
            const resp = await fetch(`/session/${SESSION.id}/remove-participant`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            });
            const data = await resp.json();
            if (!data.ok) {
                App.showToast(data.error || 'Ошибка', 'error');
                return;
            }
            participants.length = 0;
            participants.push(...data.participants);
            SESSION.teams_ready = false;
            render();
            App.showToast('Участник удалён');
        } catch (_) {
            App.showToast('Ошибка сети', 'error');
        }
    }

    function handleDeleteClick(button) {
        const id = Number(button.dataset.remove);
        const person = participants.find(p => p.id === id);
        if (!person) return;

        if (id === CURRENT_USER.id) {
            App.showToast('Нельзя удалить собственный профиль', 'error');
            return;
        }
        if (person.organizer) {
            App.showToast('Нельзя удалить организатора', 'error');
            return;
        }

        if (confirmingId === id) {
            resetConfirm();
            removeParticipantRequest(id);
            return;
        }

        resetConfirm();
        confirmingId = id;
        button.classList.add('is-confirming');
        button.innerHTML = '<svg><use href="#i-check"></use></svg>';
        confirmTimer = setTimeout(resetConfirm, 3000);
    }

    function renderParticipants() {
        confirmingId = null;
        if (confirmTimer) {
            clearTimeout(confirmTimer);
            confirmTimer = null;
        }

        const list = document.getElementById('participantList');
        const colors = ['', 'avatar--violet', 'avatar--teal', 'avatar--amber', 'avatar--rose'];

        list.innerHTML = participants.map((person, index) => {
            const status = person.survey
                ? '<span class="status-dot is-done"></span>Анкета заполнена'
                : person.connected
                    ? '<span class="status-dot is-pending"></span>Подключился'
                    : '<span class="status-dot"></span>Не подключился';

            const crown = person.organizer
                ? '<svg class="participant-crown" width="14" height="14"><use href="#i-crown"/></svg>'
                : '';

            const deleteCell = (person.organizer || person.id === CURRENT_USER.id)
                ? '<span class="remove-participant remove-participant--empty"></span>'
                : `<button type="button" class="remove-participant" data-remove="${person.id}">
                       <svg><use href="#i-x"></use></svg>
                   </button>`;

            return `
                <div class="participant-row ${person.id === CURRENT_USER.id ? 'is-current' : ''}">
                    <div class="participant-person">
                        <span class="avatar ${colors[index % colors.length]}">
                            ${App.escapeHtml(App.initials(person.name))}
                        </span>
                        <span class="participant-name">
                            ${App.escapeHtml(person.name)}
                            ${crown}
                            ${person.id === CURRENT_USER.id ? '<span class="you-label">Вы</span>' : ''}
                        </span>
                    </div>
                    <div class="participant-status">${status}</div>
                    ${deleteCell}
                </div>
            `;
        }).join('');

        list.querySelectorAll('[data-remove]').forEach(button => {
            button.addEventListener('click', () => handleDeleteClick(button));
        });
    }

    function updateFooterStatus(stats) {
        const dot  = document.getElementById('footerStatusDot');
        const text = document.getElementById('footerStatusText');

        if (isParticipant) {
            dot.classList.remove('is-ready');
            text.textContent = 'Вы участник этой сессии';
            return;
        }

        if (stats.ready) {
            dot.classList.add('is-ready');
            text.textContent = 'Все анкеты заполнены – можно формировать команды';
        } else {
            dot.classList.remove('is-ready');
            text.textContent = 'Ожидание заполнения анкет';
        }
    }

    function updateSubmitButton() {
        const btn = document.getElementById('formTeamsBtn');
        const stats = getStats();
        if (SESSION.teams_ready && !dirty) {
            btn.innerHTML = 'К результату <span>→</span>';
            btn.disabled = false;
            btn.dataset.action = 'view';
        } else {
            btn.innerHTML = 'Сформировать команды <span>→</span>';
            btn.disabled = !stats.ready;
            btn.dataset.action = 'distribute';
        }
    }

    function renderStats() {
        const stats = getStats();

        document.getElementById('connectedCount').textContent = stats.connected;
        document.getElementById('totalCount').textContent = stats.total;
        document.getElementById('connectionProgress').style.width =
            `${stats.total ? (stats.connected / stats.total) * 100 : 0}%`;
        document.getElementById('surveyProgressText').textContent =
            `${stats.completed} из ${stats.total} анкет заполнено`;
        document.getElementById('eligibleCount').textContent = stats.total;
        document.getElementById('completedCount').textContent = `${stats.completed} / ${stats.total}`;

        const notice      = document.getElementById('organizerNotice');
        const noticeTitle = document.getElementById('noticeTitle');
        const noticeText  = document.getElementById('noticeText');

        notice.style.display = stats.ready ? 'none' : 'flex';

        if (!stats.ready) {
            if (stats.total < MIN_PARTICIPANTS) {
                noticeTitle.textContent = 'Недостаточно участников';
                noticeText.textContent  = `Для формирования команд нужно минимум ${MIN_PARTICIPANTS} человека`;
            } else {
                noticeTitle.textContent = 'Пока рано формировать команды';
                const left = stats.total - stats.completed;
                noticeText.textContent  = `Осталось заполнить анкет: ${left}. Ждём анкеты всех участников`;
            }
        }

        updateFooterStatus(stats);
        updateDistributionHint();
        updateSubmitButton();
    }

    function updateDistributionHint() {
        const total = participants.length;
        const input = document.getElementById('teamValue');
        let value = Math.max(1, Number(input.value) || 1);

        if (distributionMode === 'size') {
            document.getElementById('teamValueLabel').textContent = 'Участников в команде';
        } else {
            document.getElementById('teamValueLabel').textContent = 'Количество команд';
        }
        input.min = 1;
        input.max = Math.max(1, total);

        input.value = Math.min(Number(input.max), Math.max(Number(input.min), value));
    }

    function render() {
        renderParticipants();
        renderStats();
    }

    function openModal() {
        const modal = document.getElementById('addModal');
        modal.classList.add('is-open');
        document.body.classList.add('modal-open');
        setTimeout(() => document.getElementById('newParticipantName').focus(), 20);
    }

    function closeModal() {
        const modal = document.getElementById('addModal');
        modal.classList.remove('is-open');
        document.body.classList.remove('modal-open');
        document.getElementById('addParticipantForm').reset();
    }

    document.getElementById('openAddModal').addEventListener('click', openModal);
    document.getElementById('closeAddModal').addEventListener('click', closeModal);
    document.getElementById('cancelAdd').addEventListener('click', closeModal);
    document.getElementById('addModal').addEventListener('click', e => {
        if (e.target.id === 'addModal') closeModal();
    });

    document.getElementById('addParticipantForm').addEventListener('submit', async e => {
        e.preventDefault();
        const input = document.getElementById('newParticipantName');
        const name = input.value.trim().replace(/\s+/g, ' ');

        if (name.length < 2) {
            App.showToast('Введите имя участника (не менее 2 символов)', 'error');
            input.focus();
            return;
        }

        try {
            const resp = await fetch(`/session/${SESSION.id}/add-participant`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name })
            });
            const data = await resp.json();
            if (!data.ok) {
                App.showToast(data.error || 'Ошибка', 'error');
                return;
            }
            closeModal();
            participants.length = 0;
            participants.push(...data.participants);
            SESSION.teams_ready = false;
            render();
            App.showToast('Участник добавлен');
        } catch (_) {
            App.showToast('Ошибка сети', 'error');
        }
    });

    function markDirty() {
        dirty = true;
        updateSubmitButton();
    }

    document.querySelectorAll('.mode-option').forEach(button => {
        button.addEventListener('click', () => {
            if (distributionMode === button.dataset.mode) return;
            distributionMode = button.dataset.mode;
            document.querySelector('.mode-switch').dataset.mode = distributionMode;
            document.querySelectorAll('.mode-option').forEach(opt => {
                opt.classList.toggle('is-active', opt === button);
            });
            updateDistributionHint();
            markDirty();
        });
    });

    document.querySelectorAll('[data-step]').forEach(button => {
        button.addEventListener('click', () => {
            const input = document.getElementById('teamValue');
            input.value = Math.max(
                Number(input.min),
                Math.min(Number(input.max), Number(input.value) + Number(button.dataset.step))
            );
            updateDistributionHint();
            markDirty();
        });
    });

    document.getElementById('teamValue').addEventListener('input', () => {
        updateDistributionHint();
        markDirty();
    });

    document.getElementById('formTeamsBtn').addEventListener('click', async () => {
        const btn = document.getElementById('formTeamsBtn');
        if (btn.dataset.action === 'view') {
            window.location.href = `/session/${SESSION.id}/result`;
            return;
        }
        if (!getStats().ready) return;

        const input = document.getElementById('teamValue');
        const value = Number(input.value) || 3;

        try {
            const resp = await fetch(`/session/${SESSION.id}/distribute`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mode: distributionMode, value })
            });
            const data = await resp.json();
            if (!data.ok) {
                App.showToast(data.error || 'Ошибка', 'error');
                return;
            }
            window.location.href = data.redirect;
        } catch (_) {
            App.showToast('Ошибка сети', 'error');
        }
    });

    document.getElementById('menuUserRole').textContent = CURRENT_USER.organizer ? 'Организатор' : 'Участник';
    document.getElementById('currentUserName').textContent = CURRENT_USER.name;
    document.getElementById('currentAvatar').textContent = App.initials(CURRENT_USER.name);
    document.getElementById('menuAvatar').textContent = App.initials(CURRENT_USER.name);
    document.getElementById('menuUserName').textContent = CURRENT_USER.name;

    function renderSurveyBlock() {
        const panel = document.querySelector('.survey-panel');
        const status = document.getElementById('mySurveyStatus');
        const title = document.getElementById('surveyCalloutTitle');
        const action = document.getElementById('surveyAction');

        const inDistribution = !CURRENT_USER.organizer || SESSION.organizer_in_distribution;

        if (!inDistribution) {
            panel.style.display = 'none';
            return;
        }
        panel.style.display = '';

        if (CURRENT_USER.survey) {
            status.textContent = 'Заполнена';
            status.className = 'mini-status mini-status--done';
            title.textContent = 'Ваша анкета сохранена';
            action.textContent = 'Редактировать';
        } else {
            status.textContent = 'Не заполнена';
            status.className = 'mini-status mini-status--pending';
            title.textContent = 'Расскажите о своих навыках';
            action.textContent = 'Перейти к анкете';
        }
    }

    function initDistributionParams() {
        const params = SESSION.distribution_params || { mode: 'size', value: 3 };
        distributionMode = params.mode || 'size';

        const sw = document.querySelector('.mode-switch');
        if (sw) sw.dataset.mode = distributionMode;
        document.querySelectorAll('.mode-option').forEach(opt => {
            opt.classList.toggle('is-active', opt.dataset.mode === distributionMode);
        });

        const input = document.getElementById('teamValue');
        if (input) input.value = params.value || 3;
    }

    initDistributionParams();
    renderSurveyBlock();

    if (isParticipant) {
        root.classList.add('is-participant');
        document.getElementById('organizerPanel').hidden = true;
        document.getElementById('formTeamsBtn').hidden = true;
        document.getElementById('openAddModal').hidden = true;
    }

    async function pollData() {
        try {
            const resp = await fetch(`/session/${SESSION.id}/data`);
            if (resp.status === 403) {
                window.location.href = `/join?code=${SESSION.id}`;
                return;
            }
            if (!resp.ok) return;
            const data = await resp.json();
            if (!data.ok) return;
            if (confirmingId !== null) return;

            const oldJson = JSON.stringify(participants);
            const newJson = JSON.stringify(data.participants);
            if (oldJson !== newJson) {
                participants.length = 0;
                participants.push(...data.participants);
                render();
            }

            const me = data.participants.find(p => p.id === CURRENT_USER.id);
            if (me && me.survey !== CURRENT_USER.survey) {
                CURRENT_USER.survey = me.survey;
                renderSurveyBlock();
            }

            if (data.teams_ready !== SESSION.teams_ready) {
                SESSION.teams_ready = data.teams_ready;
                updateSubmitButton();
            }
        } catch (_) {
            // тихо игнорируем сетевые сбои
        }
    }

    setInterval(pollData, 5000);

    window.App?.registerCloser?.(closeModal);

    render();
})();