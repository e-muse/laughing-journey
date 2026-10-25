'use strict';

/* =============================================================
   ДАННЫЕ
============================================================= */

const TECH_SECTIONS = [
    {
        title: 'Языки программирования',
        items: [
            { id: 'python',     label: 'Python' },
            { id: 'java',       label: 'Java' },
            { id: 'csharp',     label: 'C#' },
            { id: 'cpp',        label: 'C / C++' },
            { id: 'javascript', label: 'JavaScript' },
            { id: 'typescript', label: 'TypeScript' },
            { id: 'php',        label: 'PHP' },
            { id: 'swift',      label: 'Swift' },
            { id: 'kotlin',     label: 'Kotlin' }
        ]
    },
    {
        title: 'Направления разработки приложений',
        items: [
            { id: 'frontend', label: 'Frontend-разработка' },
            { id: 'backend',  label: 'Backend-разработка' },
            { id: 'mobile',   label: 'Мобильная разработка' },
            { id: 'desktop',  label: 'Настольная разработка' }
        ]
    },
    {
        title: 'Данные и интеграция',
        items: [
            { id: 'sql',               label: 'Работа с SQL' },
            { id: 'relational_db',     label: 'Реляционные БД' },
            { id: 'non_relational_db', label: 'Нереляционные БД' },
            { id: 'api',               label: 'API и интеграция' }
        ]
    },
    {
        title: 'Инженерные практики',
        items: [
            { id: 'git',          label: 'Контроль версий' },
            { id: 'testing',      label: 'Тестирование и отладка' },
            { id: 'architecture', label: 'Архитектура ПО' },
            { id: 'deployment',   label: 'Сборка и развертывание' }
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

const PICKERS = [
    { type: 'want',  label: 'Хочу с',    header: 'Хочу работать с' },
    { type: 'avoid', label: 'Не хочу с', header: 'Не хочу работать с' }
];

const PICKERS_MAP = Object.fromEntries(PICKERS.map(p => [p.type, p]));

const PEOPLE = [
    { id: 'ivanov',   name: 'Александр Иванов' },
    { id: 'petrov',   name: 'Иван Петров' },
    { id: 'smirnov',  name: 'Дмитрий Смирнов' },
    { id: 'sidorov',  name: 'Максим Сидоров' },
    { id: 'volkov',   name: 'Никита Волков' },
    { id: 'orlov',    name: 'Сергей Орлов' },
    { id: 'morozov',  name: 'Алексей Морозов' },
    { id: 'kozlov',   name: 'Андрей Козлов' },
    { id: 'novikov',  name: 'Павел Новиков' },
    { id: 'fedorov',  name: 'Егор Федоров' },
    { id: 'mihailov', name: 'Артем Михайлов' },
    { id: 'belyaev',  name: 'Роман Беляев' },
    { id: 'tarasov',  name: 'Кирилл Тарасов' },
    { id: 'komarov',  name: 'Денис Комаров' }
];

const TECH_IDS = TECH_SECTIONS.flatMap(s => s.items.map(i => i.id));
const MOTIVATION_IDS = MOTIVATION_ITEMS.map(i => i.id);
const REQUIRED = [...TECH_IDS, ...MOTIVATION_IDS];

/* =============================================================
   ЦВЕТА — интерполяция (HSL)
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
const LEVEL_FROM_RGB = hexToRgb(cssStyle.getPropertyValue('--level-from').trim() || '#ef4444');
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

function renderPickers() {
    document.querySelector('.people-pickers').innerHTML = PICKERS.map(p => `
        <div class="person-picker" data-picker="${p.type}">
            <button type="button" class="picker-trigger">
                <span class="picker-main"><span class="picker-title">${p.label}...</span></span>
                <span class="picker-badge">0</span>
                <svg class="picker-arrow" width="14" height="14"><use href="#i-chevron"/></svg>
            </button>
            <div class="picker-popup">
                <div class="picker-popup-header">
                    <span>${p.header}</span>
                    <button type="button" class="picker-clear">Очистить</button>
                </div>
                <div class="picker-list"></div>
            </div>
        </div>
    `).join('');
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
}

function renderPeople() {
    document.querySelectorAll('.picker-list').forEach(list => {
        const type = list.closest('.person-picker').dataset.picker;
        list.innerHTML = PEOPLE.map(p => `
            <label class="person-option">
                <input type="checkbox" value="${p.id}" data-type="${type}">
                <span class="person-name">${escapeHtml(p.name)}</span>
            </label>
        `).join('');
    });
}

renderScaleHelp();
renderMotivationScale();
renderTechTable();
renderMotivation();
renderPickers();
renderPeople();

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
   ПИКЕРЫ
============================================================= */
const pickers  = document.querySelectorAll('.person-picker');
const backdrop = document.getElementById('pickerBackdrop');

function closeAllPickers() {
    pickers.forEach(p => p.classList.remove('open'));
    backdrop.classList.remove('show');
}

window.App.registerCloser(closeAllPickers);

pickers.forEach(picker => {
    picker.querySelector('.picker-trigger').addEventListener('click', (e) => {
        e.stopPropagation();
        const wasOpen = picker.classList.contains('open');
        window.App.closeAll();
        if (!wasOpen) {
            picker.classList.add('open');
            backdrop.classList.add('show');
        }
    });
});

backdrop.addEventListener('click', closeAllPickers);

function updatePickerOptions(picker) {
    const type      = picker.dataset.picker;
    const otherType = type === 'want' ? 'avoid' : 'want';
    const root      = picker.closest('.people-pickers');
    picker.querySelectorAll('.person-option').forEach(option => {
        const cb      = option.querySelector('input');
        const otherCb = root.querySelector(`input[data-type="${otherType}"][value="${cb.value}"]`);
        const inOther = Boolean(otherCb && otherCb.checked);
        cb.disabled = inOther;
        option.classList.toggle('selected', cb.checked);
        option.classList.toggle('disabled', inOther);
    });
}

function updatePickerSummary(picker) {
    const type     = picker.dataset.picker;
    const cfg      = PICKERS_MAP[type];
    const titleEl  = picker.querySelector('.picker-title');
    const main     = picker.querySelector('.picker-main');
    const badge    = picker.querySelector('.picker-badge');
    const clearBtn = picker.querySelector('.picker-clear');
    const checked  = picker.querySelectorAll('input[type="checkbox"]:checked');
    const count    = checked.length;
    main.querySelectorAll('.picker-chip').forEach(c => c.remove());
    if (count === 0) {
        titleEl.textContent = cfg.label + '...';
        titleEl.classList.remove('is-filled');
        badge.textContent = '0';
        badge.classList.remove('is-visible');
        clearBtn.classList.remove('is-visible');
        return;
    }
    titleEl.textContent = cfg.label + ':';
    titleEl.classList.add('is-filled');
    badge.textContent = count;
    badge.classList.add('is-visible');
    clearBtn.classList.add('is-visible');
    const names = Array.from(checked, cb =>
        cb.closest('.person-option').querySelector('.person-name').textContent
    );
    const shown = names.slice(0, 2);
    const rest  = names.length - shown.length;
    shown.forEach(name => {
        const chip = document.createElement('span');
        chip.className = 'picker-chip';
        chip.textContent = name.split(' ')[0];
        main.appendChild(chip);
    });
    if (rest > 0) {
        const more = document.createElement('span');
        more.className = 'picker-chip';
        more.textContent = '+' + rest;
        main.appendChild(more);
    }
}

function renderPickerState() {
    pickers.forEach(picker => {
        updatePickerOptions(picker);
        updatePickerSummary(picker);
    });
}

/* =============================================================
   ПРОГРЕСС, ТОСТ, ОБРАБОТКА, ВАЛИДАЦИЯ
============================================================= */
function updateProgress() {
    let filled = 0;
    for (const name of REQUIRED) {
        if (document.querySelector(`input[name="${name}"]:checked`)) filled++;
    }
    document.getElementById('progressFill').style.width =
        Math.round((filled / REQUIRED.length) * 100) + '%';
}

const toastEl = document.getElementById('toast');
let toastTimer = null;

function showToast(message, kind = 'success') {
    toastEl.textContent = message;
    toastEl.className = 'toast show is-' + kind;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.classList.remove('show'); toastTimer = null; }, 3200);
}

const form = document.getElementById('surveyForm');

form.addEventListener('change', (e) => {
    const cb = e.target;
    if (cb.type === 'checkbox' && cb.dataset.type) {
        const otherType = cb.dataset.type === 'want' ? 'avoid' : 'want';
        if (cb.checked) {
            const otherCb = form.querySelector(`input[type="checkbox"][data-type="${otherType}"][value="${cb.value}"]`);
            if (otherCb) otherCb.checked = false;
        }
        renderPickerState();
        return;
    }
    const section = cb.closest('.content-section');
    if (section) section.classList.remove('invalid');
    cb.closest('tr, .motivation-item')?.classList.remove('field-invalid');
    updateProgress();
});

form.querySelectorAll('.picker-clear').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const picker = btn.closest('.person-picker');
        picker.querySelectorAll('input[type="checkbox"]').forEach(cb => { cb.checked = false; });
        renderPickerState();
    });
});

form.addEventListener('animationend', (e) => {
    if (e.animationName === 'shake') e.target.classList.remove('field-invalid');
});

let invalidTimeout = null;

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

form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearInvalid();
    clearTimeout(invalidTimeout);
    let firstInvalidEl = null;
    const sectionsSet  = new Set();

    for (const name of REQUIRED) {
        if (form.querySelector(`input[name="${name}"]:checked`)) continue;
        const el = form.querySelector(`input[name="${name}"]`);
        if (!firstInvalidEl) firstInvalidEl = el;
        const section = el.closest('.content-section');
        if (section) sectionsSet.add(section);
        el.closest('tr, .motivation-item')?.classList.add('field-invalid');
    }

    if (firstInvalidEl) {
        sectionsSet.forEach(s => s.classList.add('invalid'));
        invalidTimeout = setTimeout(() => { clearInvalid(); invalidTimeout = null; }, 2500);
        firstInvalidEl.closest('.content-section')?.scrollIntoView({ block: 'start' });
        showToast('Заполните все обязательные поля', 'error');
        return;
    }

    const motivationValues = collect(MOTIVATION_IDS, true);
    const motivationProfile = {};
    for (const [key, ids] of Object.entries(MOTIVATION_GROUPS)) {
        const sum = ids.reduce((acc, id) => acc + motivationValues[id], 0);
        motivationProfile[key] = Number((sum / ids.length).toFixed(2));
    }

    const result = {
        technical_profile: {
            programming_languages: collect(TECH_SECTIONS[0].items.map(i => i.id), true),
            development_areas:     collect(TECH_SECTIONS[1].items.map(i => i.id), true),
            data_and_integration:  collect(TECH_SECTIONS[2].items.map(i => i.id), true),
            engineering_practices: collect(TECH_SECTIONS[3].items.map(i => i.id), true)
        },
        motivation_profile: motivationProfile,
        preferences: { want: [], avoid: [] }
    };

    form.querySelectorAll('input[type="checkbox"][data-type]:checked')
        .forEach(cb => result.preferences[cb.dataset.type].push(cb.value));

    const jsonString = JSON.stringify(result, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'survey_result.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 100);

    console.log('Ответы анкеты:', result);
    showToast('Сохранено! Файл JSON скачан', 'success');
});

renderPickerState();
updateProgress();