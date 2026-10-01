/* =============================================================
   ЛОГИКА СТРАНИЦЫ АНКЕТЫ
   -------------------------------------------------------------
   Загружается после common.js.
   Здесь: данные, генерация таблицы навыков, вопросов и пикеров,
   список участников, прогресс, тост, валидация и отправка формы.
============================================================= */
'use strict';

/* =============================================================
   ДАННЫЕ
============================================================= */

const SKILLS = [
    { name: 'python',   label: 'Python' },
    { name: 'java',     label: 'Java' },
    { name: 'csharp',   label: 'C#' },
    { name: 'c_cpp',    label: 'C / C++' },
    { name: 'js',       label: 'JavaScript' },
    { name: 'html_css', label: 'HTML / CSS', groupStart: true },
    { name: 'sql',      label: 'SQL' },
    { name: 'git',      label: 'Git',        groupStart: true },
    { name: 'docker',   label: 'Docker' }
];

/* Вопросы второго раздела. Сейчас пять — два настоящих и три
   заглушки. Меняешь text — меняешь вопрос. */
const QUESTIONS = [
    { name: 'q1', text: 'Вопрос 1' },
    { name: 'q2', text: 'Вопрос 2' },
    { name: 'q3', text: 'Вопрос 3' },
    { name: 'q4', text: 'Вопрос 4' },
    { name: 'q5', text: 'Вопрос 5' }
];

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
    { id: 'fedorov',  name: 'Егор Фёдоров' },
    { id: 'mihailov', name: 'Артём Михайлов' },
    { id: 'belyaev',  name: 'Роман Беляев' },
    { id: 'tarasov',  name: 'Кирилл Тарасов' },
    { id: 'komarov',  name: 'Денис Комаров' }
];

const SKILL_NAMES    = SKILLS.map(s => s.name);
const QUESTION_NAMES = QUESTIONS.map(q => q.name);
const REQUIRED       = [...SKILL_NAMES, ...QUESTION_NAMES];

/* =============================================================
   ОТРИСОВКА: ТАБЛИЦА НАВЫКОВ
============================================================= */
function renderSkills() {
    const tbody = document.getElementById('skillsBody');
    tbody.innerHTML = SKILLS.map(skill => `
        <tr${skill.groupStart ? ' class="group-start"' : ''}>
            <td class="skill-name">${skill.label}</td>
            ${[1, 2, 3, 4, 5].map(lvl => `
                <td>
                    <label class="level-button">
                        <input type="radio" name="${skill.name}" value="${lvl}">
                        <span>${lvl}</span>
                    </label>
                </td>
            `).join('')}
        </tr>
    `).join('');
}

/* =============================================================
   ОТРИСОВКА: ВОПРОСЫ
============================================================= */
function renderQuestions() {
    const wrap = document.getElementById('questionsWrap');
    wrap.innerHTML = QUESTIONS.map(q => `
        <div class="question">
            <p class="question-text">${q.text}</p>
            <div class="yes-no">
                <label><input type="radio" name="${q.name}" value="yes"><span>Да</span></label>
                <label><input type="radio" name="${q.name}" value="no"><span>Нет</span></label>
            </div>
        </div>
    `).join('');
}

/* =============================================================
   ОТРИСОВКА: ПИКЕРЫ
============================================================= */
function renderPickers() {
    const wrap = document.querySelector('.people-pickers');
    wrap.innerHTML = PICKERS.map(p => `
        <div class="person-picker" data-picker="${p.type}">
            <button type="button" class="picker-trigger">
                <span class="picker-main">
                    <span class="picker-title">${p.label}...</span>
                </span>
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

/* =============================================================
   ОТРИСОВКА: СПИСОК УЧАСТНИКОВ
============================================================= */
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

/* =============================================================
   ИНИЦИАЛИЗАЦИЯ РАЗМЕТКИ
============================================================= */
renderSkills();
renderQuestions();
renderPickers();
renderPeople();

/* =============================================================
   ПИКЕРЫ: обработчики
============================================================= */
const pickers  = document.querySelectorAll('.person-picker');
const backdrop = document.getElementById('pickerBackdrop');

function closeAllPickers() {
    pickers.forEach(p => p.classList.remove('open'));
    backdrop.classList.remove('show');
}

window.App.registerCloser(closeAllPickers);

pickers.forEach(picker => {
    const trigger = picker.querySelector('.picker-trigger');
    trigger.addEventListener('click', (e) => {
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

/* =============================================================
   СОСТОЯНИЕ ПИКЕРОВ
============================================================= */

function updatePickerOptions(picker) {
    const type      = picker.dataset.picker;
    const otherType = type === 'want' ? 'avoid' : 'want';
    const root      = picker.closest('.people-pickers');

    picker.querySelectorAll('.person-option').forEach(option => {
        const cb      = option.querySelector('input');
        const otherCb = root.querySelector(
            `input[data-type="${otherType}"][value="${cb.value}"]`
        );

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

    const checked = picker.querySelectorAll('input[type="checkbox"]:checked');
    const count   = checked.length;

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
   ПРОГРЕСС
============================================================= */
function updateProgress() {
    let filled = 0;
    for (const name of REQUIRED) {
        if (document.querySelector(`input[name="${name}"]:checked`)) filled++;
    }
    document.getElementById('progressFill').style.width =
        Math.round((filled / REQUIRED.length) * 100) + '%';
}

/* =============================================================
   ТОСТ
============================================================= */
const toastEl = document.getElementById('toast');
let toastTimer = null;

function showToast(message, kind = 'success') {
    toastEl.textContent = message;
    toastEl.className = 'toast show is-' + kind;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toastEl.classList.remove('show');
        toastTimer = null;
    }, 3200);
}

/* =============================================================
   ОБРАБОТКА ИЗМЕНЕНИЙ
============================================================= */
const form = document.getElementById('surveyForm');

form.addEventListener('change', (e) => {
    const cb = e.target;

    if (cb.type === 'checkbox' && cb.dataset.type) {
        const otherType = cb.dataset.type === 'want' ? 'avoid' : 'want';

        if (cb.checked) {
            const otherCb = form.querySelector(
                `input[type="checkbox"][data-type="${otherType}"][value="${cb.value}"]`
            );
            if (otherCb) otherCb.checked = false;
        }

        renderPickerState();
    }

    const section = cb.closest('.content-section');
    if (section) section.classList.remove('invalid');
    cb.closest('tr, .question')?.classList.remove('field-invalid');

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
    if (e.animationName === 'shake') {
        e.target.classList.remove('field-invalid');
    }
});

/* =============================================================
   ВАЛИДАЦИЯ И ОТПРАВКА
============================================================= */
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

        el.closest('tr, .question')?.classList.add('field-invalid');
    }

    if (firstInvalidEl) {
        sectionsSet.forEach(s => s.classList.add('invalid'));

        invalidTimeout = setTimeout(() => {
            clearInvalid();
            invalidTimeout = null;
        }, 2500);

        firstInvalidEl
            .closest('.content-section')
            ?.scrollIntoView({ block: 'start' });

        showToast('Заполните все обязательные поля', 'error');
        return;
    }

    const result = {
        skills:    collect(SKILL_NAMES, true),
        questions: collect(QUESTION_NAMES),
        want:      [],
        avoid:     []
    };

    form.querySelectorAll('input[type="checkbox"][data-type]:checked')
        .forEach(cb => result[cb.dataset.type].push(cb.value));

    console.log('Ответы анкеты:', result);
    showToast('Сохранено! Спасибо за ответы', 'success');
});

/* =============================================================
   ФИНАЛЬНАЯ ИНИЦИАЛИЗАЦИЯ
============================================================= */
renderPickerState();
updateProgress();