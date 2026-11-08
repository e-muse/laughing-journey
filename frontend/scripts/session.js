(() => {
    'use strict';

    const params = new URLSearchParams(window.location.search);
    const isParticipant = params.get('role') === 'participant';
    const root = document.querySelector('.session-page');
    const toast = document.getElementById('toast');

    // Демонстрационные данные. Позже их можно заменить ответом backend API.
    const participants = [
        { id: 1, name: 'Иван Петров', connected: true, survey: true, current: true },
        { id: 2, name: 'Мария Смирнова', connected: true, survey: true },
        { id: 3, name: 'Алексей Кузнецов', connected: true, survey: true },
        { id: 4, name: 'Ольга Попова', connected: true, survey: true },
        { id: 5, name: 'Дмитрий Волков', connected: true, survey: false },
        { id: 6, name: 'Анна Соколова', connected: false, survey: false }
    ];

    let distributionMode = 'size';
    let toastTimer;

    const initials = name => name.trim().split(/\s+/).slice(0, 2)
        .map(part => part[0].toLocaleUpperCase('ru')).join('');

    const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);

    function showToast(message, type = 'success') {
        clearTimeout(toastTimer);
        toast.textContent = message;
        toast.className = `toast show ${type === 'error' ? 'is-error' : 'is-success'}`;

        toastTimer = setTimeout(() => {
            toast.className = 'toast';
        }, 2500);
    }

    function getStats() {
        return {
            total: participants.length,
            connected: participants.filter(person => person.connected).length,
            completed: participants.filter(person => person.survey).length,
            ready: participants.length > 0 &&
                participants.every(person => person.survey)
        };
    }

    function renderParticipants() {
        const list = document.getElementById('participantList');

        const colors = [
            '',
            'avatar-violet',
            'avatar-teal',
            'avatar-amber',
            'avatar-rose'
        ];

        list.innerHTML = participants.map((person, index) => {
            const status = person.survey
                ? '<span class="status-dot is-done"></span>Анкета заполнена'
                : person.connected
                    ? '<span class="status-dot is-pending"></span>Подключился'
                    : '<span class="status-dot"></span>Не подключился';

            return `
                <div class="participant-row ${person.current ? 'is-current' : ''}">

                    <div class="participant-person">
                        <span class="participant-avatar ${colors[index % colors.length]}">
                            ${escapeHtml(initials(person.name))}
                        </span>

                        <span class="participant-name">
                            ${escapeHtml(person.name)}
                            ${person.current ? '<span class="you-label">Вы</span>' : ''}
                        </span>
                    </div>

                    <div class="participant-status">
                        ${status}
                    </div>

                    <button
                        type="button"
                        class="remove-participant"
                        data-remove="${person.id}"
                        aria-label="Удалить ${escapeHtml(person.name)}"
                        title="Удалить участника"
                    >
                        <svg>
                            <use href="#i-x"></use>
                        </svg>
                    </button>

                </div>
            `;
        }).join('');

        list.querySelectorAll('[data-remove]').forEach(button => {
            button.addEventListener('click', () => {

                const id = Number(button.dataset.remove);

                const person = participants.find(item => item.id === id);

                if (!person || person.current) {
                    showToast('Нельзя удалить собственный профиль.', 'error');
                    return;
                }

                participants.splice(
                    participants.findIndex(item => item.id === id),
                    1
                );

                render();

                showToast(`Участник «${person.name}» удалён.`);
            });
        });
    }

    function updateDistributionHint() {
        const total = participants.length;

        const input = document.getElementById('teamValue');

        const value = Math.max(1, Number(input.value) || 1);

        const hint = document.getElementById('teamValueHint');

        if (distributionMode === 'size') {

            document.getElementById('teamValueLabel').textContent =
                'Участников в команде';

            input.max = Math.max(2, total);

            hint.textContent =
                `Ориентировочно получится ${Math.max(1, Math.ceil(total / value))} команд.`;

        } else {

            document.getElementById('teamValueLabel').textContent =
                'Количество команд';

            input.max = Math.max(1, total);

            hint.textContent =
                `В среднем ${total ? (total / value).toFixed(1) : '0'} участника на команду.`;
        }

        input.value = Math.min(
            Number(input.max),
            Math.max(Number(input.min), value)
        );
    }

    function renderStats() {

        const stats = getStats();

        document.getElementById('connectedCount').textContent =
            stats.connected;

        document.getElementById('totalCount').textContent =
            stats.total;

        document.getElementById('connectionProgress').style.width =
            `${stats.total ? stats.connected / stats.total * 100 : 0}%`;

        document.getElementById('surveyProgressText').textContent =
            `${stats.completed} из ${stats.total} анкет заполнено`;

        document.getElementById('eligibleCount').textContent =
            stats.total;

        document.getElementById('completedCount').textContent =
            `${stats.completed} / ${stats.total}`;

        const button = document.getElementById('formTeamsBtn');

        const notice = document.getElementById('organizerNotice');

        const ready = stats.ready;

        button.disabled = !ready;

        notice.hidden = ready;

        document.getElementById('footerStatus').innerHTML = ready
            ? '<span class="footer-status-dot" style="background:#16a34a"></span>Все анкеты заполнены — можно формировать команды'
            : '<span class="footer-status-dot"></span>Ожидание заполнения анкет';

        if (!ready) {
            document.getElementById('noticeText').textContent =
                `Осталось заполнить анкет: ${stats.total - stats.completed}. Ждём анкеты всех участников.`;
        }

        updateDistributionHint();
    }

    function render() {
        renderParticipants();
        renderStats();
    }

    // Открытие окна добавления участника.
    function openModal() {

        const modal = document.getElementById('addModal');

        modal.classList.add('is-open');

        modal.setAttribute('aria-hidden', 'false');

        document.body.classList.add('modal-open');

        setTimeout(() => {
            document.getElementById('newParticipantName').focus();
        }, 20);
    }

    // Закрытие окна.
    function closeModal() {

        const modal = document.getElementById('addModal');

        modal.classList.remove('is-open');

        modal.setAttribute('aria-hidden', 'true');

        document.body.classList.remove('modal-open');

        document.getElementById('addParticipantForm').reset();
    }

    document.getElementById('openAddModal')
        .addEventListener('click', openModal);

    document.getElementById('closeAddModal')
        .addEventListener('click', closeModal);

    document.getElementById('cancelAdd')
        .addEventListener('click', closeModal);

    document.getElementById('addModal')
        .addEventListener('click', event => {

            if (event.target.id === 'addModal') {
                closeModal();
            }
        });

    // Добавление нового участника.
    document.getElementById('addParticipantForm')
        .addEventListener('submit', event => {

            event.preventDefault();

            const input = document.getElementById('newParticipantName');

            const name = input.value.trim().replace(/\s+/g, ' ');

            if (name.length < 2) {

                showToast(
                    'Введите имя участника (не менее 2 символов).',
                    'error'
                );

                input.focus();

                return;
            }

            if (participants.some(person =>
                person.name.toLocaleLowerCase('ru') ===
                name.toLocaleLowerCase('ru')
            )) {

                showToast('Такой участник уже есть в списке.', 'error');

                input.focus();

                return;
            }

            participants.push({
                id: Date.now(),
                name,
                connected: false,
                survey: false
            });

            closeModal();

            render();

            showToast(`Участник «${name}» добавлен.`);
        });

    // Копирование ссылки и кода приглашения.
    document.querySelectorAll('[data-copy]').forEach(button => {

        button.addEventListener('click', async () => {

            const input = document.getElementById(button.dataset.copy);

            try {

                await navigator.clipboard.writeText(input.value);

                showToast(
                    button.dataset.copy === 'inviteCode'
                        ? 'Код приглашения скопирован.'
                        : 'Ссылка на сессию скопирована.'
                );

            } catch (_) {

                input.select();

                const copied = document.execCommand('copy');

                showToast(
                    copied
                        ? 'Скопировано.'
                        : 'Не удалось скопировать. Выделите текст вручную.',
                    copied ? 'success' : 'error'
                );
            }
        });
    });

    // Переключение способа формирования команд.
    document.querySelectorAll('.mode-option').forEach(button => {

        button.addEventListener('click', () => {

            distributionMode = button.dataset.mode;

            document.querySelectorAll('.mode-option').forEach(option => {

                option.classList.toggle(
                    'is-active',
                    option === button
                );
            });

            updateDistributionHint();
        });
    });

    // Увеличение и уменьшение числового значения.
    document.querySelectorAll('[data-step]').forEach(button => {

        button.addEventListener('click', () => {

            const input = document.getElementById('teamValue');

            input.value = Math.max(
                Number(input.min),
                Math.min(
                    Number(input.max),
                    Number(input.value) + Number(button.dataset.step)
                )
            );

            updateDistributionHint();
        });
    });

    document.getElementById('teamValue')
        .addEventListener('input', updateDistributionHint);

    // Кнопка формирования команд.
    document.getElementById('formTeamsBtn')
        .addEventListener('click', () => {

            if (!getStats().ready) {
                return;
            }

            showToast(
                'Макет интерфейса готов. Для реального распределения нужно подключить backend.'
            );
        });

    // Отображение страницы для участника.
    if (isParticipant) {

        root.classList.add('is-participant');

        document.getElementById('menuUserRole').textContent =
            'Участник';

        document.getElementById('organizerName').textContent =
            'Елена Морозова';

        document.getElementById('currentUserName').textContent =
            'Мария Смирнова';

        document.getElementById('currentAvatar').textContent =
            'МС';

        document.getElementById('menuAvatar').textContent =
            'МС';

        document.getElementById('menuUserName').textContent =
            'Мария Смирнова';

        document.getElementById('mySurveyStatus').textContent =
            'Заполнена';

        document.getElementById('mySurveyStatus').className =
            'mini-status mini-status--done';

        document.getElementById('surveyCalloutTitle').textContent =
            'Ваша анкета сохранена';

        document.getElementById('surveyCalloutDescription').textContent =
            'Вы можете вернуться к ответам и при необходимости изменить их.';

        document.getElementById('surveyAction').textContent =
            'Редактировать';

        document.querySelector('.survey-callout-icon').style.background =
            'rgba(22,163,74,.10)';

        document.querySelector('.survey-callout-icon').style.color =
            '#16a34a';

        participants.forEach(person => {
            person.current = person.id === 2;
        });

        document.getElementById('organizerPanel').hidden = true;

        document.getElementById('formTeamsBtn').hidden = true;

        document.getElementById('footerStatus').textContent =
            'Вы участник этой сессии';

        document.getElementById('openAddModal').hidden = true;
    }

    // Регистрация закрытия модального окна в общем приложении.
    window.App?.registerCloser?.(closeModal);

    render();

})();