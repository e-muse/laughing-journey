(() => {
    'use strict';

    const SESSION = window.SESSION;
    const CURRENT_USER = window.CURRENT_USER;

    document.getElementById('sessionTitle').textContent = SESSION.title;
    document.getElementById('currentAvatar').textContent = App.initials(CURRENT_USER.name);
    document.getElementById('currentUserName').textContent = CURRENT_USER.name;
    document.getElementById('menuAvatar').textContent = App.initials(CURRENT_USER.name);
    document.getElementById('menuUserName').textContent = CURRENT_USER.name;
    document.getElementById('menuUserRole').textContent = CURRENT_USER.organizer ? 'Организатор' : 'Участник';
    document.title = `Результат: ${SESSION.title}`;

    function render(teams) {
        const total = teams.reduce((sum, t) => sum + t.length, 0);
        const avg = teams.length > 0 ? (total / teams.length).toFixed(1) : '0';

        document.getElementById('m-total').textContent = total;
        document.getElementById('m-teams').textContent = teams.length;
        document.getElementById('m-avg').textContent = avg;

        document.getElementById('teamsGrid').innerHTML = teams.map((team, index) => `
            <div class="result-team">
                <div class="result-team-head">
                    <h3>Команда ${index + 1}</h3>
                    <span>${team.length} чел</span>
                </div>
                <div class="result-team-members">
                    ${team.map(person => `
                        <div class="result-team-member">
                            <span class="avatar">${App.escapeHtml(App.initials(person.name))}</span>
                            <span class="participant-name">${App.escapeHtml(person.name)}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');
    }

    if (!CURRENT_USER.organizer) {
        document.getElementById('btnReform').style.display = 'none';
    }

    document.getElementById('btnReform').addEventListener('click', async () => {
        try {
            const resp = await fetch(`/session/${SESSION.id}/distribute`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({})
            });
            const data = await resp.json();
            if (!data.ok) {
                App.showToast(data.error || 'Ошибка', 'error');
                return;
            }
            window.location.reload();
        } catch (_) {
            App.showToast('Ошибка сети', 'error');
        }
    });

    render(SESSION.teams);
})();