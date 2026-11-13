(() => {
    'use strict';

    const USER = window.CURRENT_USER;

    /* =============================================================
       ДАННЫЕ
    ============================================================= */
    const TECH_SECTIONS = [
        {
            id: 'languages',
            title: 'Языки программирования',
            items: [
                { id: 'python',     label: 'Python' },
                { id: 'java',       label: 'Java' },
                { id: 'csharp',     label: 'C#' },
                { id: 'cpp',        label: 'C / C++' },
                { id: 'javascript', label: 'JavaScript' },
                { id: 'swift',      label: 'Swift' },
                { id: 'kotlin',     label: 'Kotlin' }
            ]
        },
        {
            id: 'directions',
            title: 'Направления разработки приложений',
            items: [
                { id: 'frontend', label: 'Frontend-разработка' },
                { id: 'backend',  label: 'Backend-разработка' },
                { id: 'mobile',   label: 'Mobile-разработка' },
                { id: 'desktop',  label: 'Desktop-разработка' }
            ]
        },
        {
            id: 'tools',
            title: 'Инструменты и практики',
            items: [
                { id: 'sql',          label: 'Базы данных' },
                { id: 'git',          label: 'Git' },
                { id: 'testing',      label: 'Тестирование' },
            ]
        }
    ];

    const TECH_SCALE = [
        { value: 1, text: 'Я не использовал это на практике' },
        { value: 2, text: 'Я знаком с основами и выполнял простые упражнения по инструкциям' },
        { value: 3, text: 'Я самостоятельно выполняю типовые задачи' },
        { value: 4, text: 'Я уверенно решаю сложные задачи, нахожу и исправляю ошибки' },
        { value: 5, text: 'Я глубоко владею компетенцией, помогаю другим' }
    ];

    const MOTIVATION_SCALE = [
        { value: 1, text: 'Совсем не соответствует' },
        { value: 2, text: 'В очень малой степени' },
        { value: 3, text: 'В небольшой степени' },
        { value: 4, text: 'Умеренно' },
        { value: 5, text: 'В значительной степени' },
        { value: 6, text: 'В очень большой степени' },
        { value: 7, text: 'Полностью соответствует' }
    ];

    const MOTIVATION_ITEMS = [
        { id: 'm1',  text: 'Мне интересно заниматься задачами этого проекта' },
        { id: 'm2',  text: 'Я рассматриваю участие в проекте как полезное для себя' },
        { id: 'm3',  text: 'Я планирую участвовать, потому что этого от меня ожидают' },
        { id: 'm4',  text: 'Возможно, в участии есть смысл, но я пока не вижу для себя ясной причины участвовать' },
        { id: 'm5',  text: 'Мне было бы приятно работать над задачами этого проекта' },
        { id: 'm6',  text: 'Я считаю, что участие может помочь мне достичь личных целей' },
        { id: 'm7',  text: 'Я воспринимаю участие как обязанность, которую необходимо выполнить' },
        { id: 'm8',  text: 'Я не уверен, что участие в проекте оправдывает затраченные усилия' },
        { id: 'm9',  text: 'Сам процесс решения проектных задач кажется мне увлекательным' },
        { id: 'm10', text: 'Я присоединяюсь к проекту по собственному решению, потому что вижу в нем пользу' },
        { id: 'm11', text: 'Я чувствую, что у меня нет настоящего выбора относительно участия' },
        { id: 'm12', text: 'Мне трудно понять, что именно даст мне участие в проекте' },
        { id: 'm13', text: 'Мне нравится сама идея разбираться в задачах и находить решения' },
        { id: 'm14', text: 'Я считаю участие важным для своего развития' },
        { id: 'm15', text: 'Я чувствую, что должен участвовать в проекте' },
        { id: 'm16', text: 'Я сомневаюсь, что у моего участия есть понятный смысл' }
    ];

    const MOTIVATION_GROUPS = {
        intrinsic_motivation:  ['m1', 'm5', 'm9', 'm13'],
        identified_regulation: ['m2', 'm6', 'm10', 'm14'],
        external_regulation:   ['m3', 'm7', 'm11', 'm15'],
        amotivation:           ['m4', 'm8', 'm12', 'm16']
    };

    const TECH_IDS = TECH_SECTIONS.flatMap(s => s.items.map(i => i.id));
    const MOTIVATION_IDS = MOTIVATION_ITEMS.map(i => i.id);
    const REQUIRED = [...TECH_IDS, ...MOTIVATION_IDS];

    /* =============================================================
       ЦВЕТА
    ============================================================= */
    function hexToRgb(hex) {
        const m = hex.trim().replace('#', '');
        return [parseInt(m.slice(0, 2), 16), parseInt(m.slice(2, 4), 16), parseInt(m.slice(4, 6), 16)];
    }

    function rgbToHsl(r, g, b) {
        r /= 255; g /= 255; b /= 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h = 0, s = 0;
        const l = (max + min) / 2;
        if (max !== min) {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = ((g - b) / d + (g < b ? 6 : 0)); break;
                case g: h = ((b - r) / d + 2); break;
                case b: h = ((r - g) / d + 4); break;
            }
            h *= 60;
        }
        return [h, s * 100, l * 100];
    }

    function hslToRgb(h, s, l) {
        h = ((h % 360) + 360) % 360;
        s /= 100; l /= 100;
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs((h / 60) % 2 - 1));
        const m = l - c / 2;
        let r = 0, g = 0, b = 0;
        if (h < 60)       [r, g, b] = [c, x, 0];
        else if (h < 120) [r, g, b] = [x, c, 0];
        else if (h < 180) [r, g, b] = [0, c, x];
        else if (h < 240) [r, g, b] = [0, x, c];
        else if (h < 300) [r, g, b] = [x, 0, c];
        else              [r, g, b] = [c, 0, x];
        return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
    }

    function interpolateRgb(fromRgb, toRgb, t) {
        const [h1, s1, l1] = rgbToHsl(...fromRgb);
        const [h2, s2, l2] = rgbToHsl(...toRgb);
        let dh = h2 - h1;
        if (Math.abs(dh) > 180) dh -= Math.sign(dh) * 360;
        const h = h1 + dh * t;
        const s = s1 + (s2 - s1) * t;
        const l = l1 + (l2 - l1) * t;
        const [r, g, b] = hslToRgb(h, s, l);
        return `rgb(${r}, ${g}, ${b})`;
    }

    const cssStyle = getComputedStyle(document.documentElement);
    const LEVEL_FROM_RGB = hexToRgb(cssStyle.getPropertyValue('--level-from').trim() || '#2563eb');
    const LEVEL_TO_RGB   = hexToRgb(cssStyle.getPropertyValue('--level-to').trim()   || '#22c55e');
    const PROGRESS_FROM_RGB = hexToRgb(cssStyle.getPropertyValue('--progress-start').trim() || '#2563eb');
    const PROGRESS_TO_RGB   = hexToRgb(cssStyle.getPropertyValue('--progress-end').trim()   || '#22c55e');

    function scaleColors(fromRgb, toRgb, count) {
        const out = [];
        for (let i = 0; i < count; i++) {
            const t = count === 1 ? 0 : i / (count - 1);
            out.push(interpolateRgb(fromRgb, toRgb, t));
        }
        return out;
    }

    const TECH_LEVEL_COLORS = scaleColors(LEVEL_FROM_RGB, LEVEL_TO_RGB, TECH_SCALE.length);
    const MOTIVATION_LEVEL_COLORS = scaleColors(PROGRESS_FROM_RGB, PROGRESS_TO_RGB, MOTIVATION_SCALE.length);

    /* =============================================================
       ОТРИСОВКА
    ============================================================= */
    function renderScaleHelp() {
        document.querySelector('#techScaleHelp .scale-help-list').innerHTML = TECH_SCALE.map((lvl, i) => `
            <li>
                <span class="scale-help-badge" style="background: ${TECH_LEVEL_COLORS[i]}">${lvl.value}</span>
                <span class="scale-help-desc">${lvl.text}</span>
            </li>
        `).join('');
    }

    function renderMotivationScale() {
        document.querySelector('#motivationScaleHelp .scale-help-list').innerHTML = MOTIVATION_SCALE.map((lvl, i) => `
            <li>
                <span class="scale-help-badge" style="background: ${MOTIVATION_LEVEL_COLORS[i]}">${lvl.value}</span>
                <span class="scale-help-desc">${lvl.text}</span>
            </li>
        `).join('');
    }

    function renderTechTable() {
        const tbody = document.querySelector('.skills-table tbody');
        tbody.innerHTML = TECH_SECTIONS.map(section => {
            const titleRow = `
                <tr class="group-title">
                    <td colspan="6"><span class="group-title-text">${section.title}</span></td>
                </tr>
            `;
            const itemRows = section.items.map(item => `
                <tr>
                    <td class="skill-name">${item.label}</td>
                    ${TECH_SCALE.map(lvl => `
                        <td class="skill-level">
                            <label class="level-button">
                                <input type="radio" name="${item.id}" value="${lvl.value}">
                                <span class="level-button-visual">${lvl.value}</span>
                            </label>
                        </td>
                    `).join('')}
                </tr>
            `).join('');
            return titleRow + itemRows;
        }).join('');
    }

    function renderMotivation() {
        document.getElementById('motivationWrap').innerHTML = MOTIVATION_ITEMS.map((item, idx) => `
            <div class="motivation-item" data-item="${item.id}">
                <div class="motivation-text">
                    <span class="motivation-num">${idx + 1}.</span>${item.text.replace(/\.$/, '')}
                </div>
                <div class="motivation-scale">
                    ${MOTIVATION_SCALE.map(lvl => `
                        <label class="level-button">
                            <input type="radio" name="${item.id}" value="${lvl.value}">
                            <span class="level-button-visual">${lvl.value}</span>
                        </label>
                    `).join('')}
                </div>
            </div>
        `).join('');
    }

    renderScaleHelp();
    renderMotivationScale();
    renderTechTable();
    renderMotivation();

    /* =============================================================
       СПРАВКА
    ============================================================= */
    const techScaleHelp = document.getElementById('techScaleHelp');
    document.getElementById('scaleHelpBtn').addEventListener('click', () => {
        techScaleHelp.classList.toggle('open');
    });

    const motivationScaleHelp = document.getElementById('motivationScaleHelp');
    document.getElementById('motivationScaleBtn').addEventListener('click', () => {
        motivationScaleHelp.classList.toggle('open');
    });

    /* =============================================================
       ТОПБАР
    ============================================================= */
    document.getElementById('userAvatar').textContent = App.initials(USER.name);
    document.getElementById('userName').textContent = USER.name;
    document.getElementById('menuAvatar').textContent = App.initials(USER.name);
    document.getElementById('menuUserName').textContent = USER.name;
    document.getElementById('menuUserRole').textContent = USER.organizer ? 'Организатор' : 'Участник';

    /* =============================================================
       ПРОГРЕСС
    ============================================================= */
    function updateProgress() {
        let filled = 0;
        for (const name of REQUIRED) {
            if (document.querySelector(`input[name="${name}"]:checked`)) filled++;
        }
        document.getElementById('progressFill').style.width =
            Math.round((filled / REQUIRED.length) * 100) + '%';

        const techTotal = TECH_IDS.length;
        let techFilled = 0;
        TECH_IDS.forEach(id => {
            if (document.querySelector(`input[name="${id}"]:checked`)) techFilled++;
        });
        document.getElementById('techProgress').textContent = `${techFilled} / ${techTotal}`;

        const motivationTotal = MOTIVATION_IDS.length;
        let motivationFilled = 0;
        MOTIVATION_IDS.forEach(id => {
            if (document.querySelector(`input[name="${id}"]:checked`)) motivationFilled++;
        });
        document.getElementById('motivationProgress').textContent = `${motivationFilled} / ${motivationTotal}`;
    }

    const form = document.getElementById('surveyForm');

    form.addEventListener('change', (e) => {
        const cb = e.target;
        const section = cb.closest('.content-section');
        if (section) section.classList.remove('invalid');
        cb.closest('tr, .motivation-item')?.classList.remove('field-invalid');
        updateProgress();
    });

    /* =============================================================
       МАСТЕР (WIZARD)
    ============================================================= */
    let currentStep = 1;
    const totalSteps = 2;

    const btnPrev   = document.getElementById('btnPrev');
    const btnNext   = document.getElementById('btnNext');
    const btnSubmit = document.getElementById('btnSubmit');

    function goToStep(step) {
        currentStep = step;

        document.querySelectorAll('.survey-step').forEach(el => {
            el.classList.toggle('active', Number(el.dataset.step) === step);
        });

        btnPrev.style.display = step === 1 ? 'none' : 'block';
        btnNext.style.display = step === totalSteps ? 'none' : 'block';
        btnSubmit.style.display = step === totalSteps ? 'block' : 'none';

        window.scrollTo(0, 0);
    }

    btnPrev.addEventListener('click', () => {
        if (currentStep > 1) goToStep(currentStep - 1);
    });

    btnNext.addEventListener('click', () => {
        let hasError = false;
        const stepEl = document.querySelector(`.survey-step[data-step="${currentStep}"]`);

        const inputs = stepEl.querySelectorAll('input[type="radio"]');
        const groups = {};
        inputs.forEach(input => { groups[input.name] = false; });
        inputs.forEach(input => { if (input.checked) groups[input.name] = true; });

        for (const name in groups) {
            if (!groups[name]) {
                hasError = true;
                const el = stepEl.querySelector(`input[name="${name}"]`);
                el.closest('tr, .motivation-item')?.classList.add('field-invalid');
            }
        }

        if (hasError) {
            const section = stepEl.querySelector('.content-section');
            if (section) section.classList.add('invalid');

            App.showToast('Заполните все поля на этом шаге', 'error');

            const firstInvalid = stepEl.querySelector('.field-invalid');
            if (firstInvalid) {
                firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }

            setTimeout(() => {
                stepEl.querySelectorAll('.field-invalid').forEach(el => el.classList.remove('field-invalid'));
                if (section) section.classList.remove('invalid');
            }, 2500);
            return;
        }

        if (currentStep < totalSteps) goToStep(currentStep + 1);
    });

    /* =============================================================
       ВАЛИДАЦИЯ И ОТПРАВКА
    ============================================================= */
    function clearInvalid() {
        form.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
        form.querySelectorAll('.field-invalid').forEach(el => el.classList.remove('field-invalid'));
    }

    function collect(names, numeric = false) {
        const out = {};
        for (const name of names) {
            const value = form.querySelector(`input[name="${name}"]:checked`).value;
            out[name] = numeric ? Number(value) : value;
        }
        return out;
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        clearInvalid();

        let firstInvalidInput = null;
        const allInvalidInputs = [];

        for (const name of REQUIRED) {
            if (!form.querySelector(`input[name="${name}"]:checked`)) {
                const el = form.querySelector(`input[name="${name}"]`);
                allInvalidInputs.push(el);
                if (!firstInvalidInput) firstInvalidInput = el;
            }
        }

        if (firstInvalidInput) {
            const stepEl = firstInvalidInput.closest('.survey-step');
            const stepNum = Number(stepEl.dataset.step);

            goToStep(stepNum);

            const section = stepEl.querySelector('.content-section');
            if (section) section.classList.add('invalid');

            allInvalidInputs.forEach(input => {
                if (input.closest('.survey-step') === stepEl) {
                    input.closest('tr, .motivation-item')?.classList.add('field-invalid');
                }
            });

            setTimeout(() => {
                stepEl.querySelectorAll('.field-invalid').forEach(el => el.classList.remove('field-invalid'));
                if (section) section.classList.remove('invalid');
            }, 2500);

            setTimeout(() => {
                firstInvalidInput.closest('tr, .motivation-item')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 50);

            App.showToast('В анкете остались незаполненные поля', 'error');
            return;
        }

        const flat = {};
        form.querySelectorAll('input[type="radio"]:checked').forEach(input => {
            flat[input.name] = Number(input.value);
        });

        try {
            const resp = await fetch(`/session/${window.SESSION_ID}/survey`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(flat)
            });
            const data = await resp.json();
            if (!data.ok) {
                App.showToast(data.error || 'Ошибка', 'error');
                return;
            }
            App.showToast('Ответы сохранены');
            setTimeout(() => {
                window.location.href = `/session/${window.SESSION_ID}`;
            }, 500);
        } catch (_) {
            App.showToast('Ошибка сети', 'error');
        }
    });

    if (window.SURVEY_DATA) {
        Object.entries(window.SURVEY_DATA).forEach(([name, value]) => {
            const input = form.querySelector(`input[name="${name}"][value="${value}"]`);
            if (input) input.checked = true;
        });
    }

    updateProgress();
})();