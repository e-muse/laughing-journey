'use strict';
let participants = [];

const participantInput = document.getElementById('participantName');
const addBtn = document.getElementById('addBtn');
const participantsList = document.getElementById('participantsList');
const createBtn = document.getElementById('createBtn');
const sessionNameInput = document.getElementById('sessionName');
const participateToggle = document.getElementById('participateToggle');

function renderParticipants() {
    participantsList.innerHTML = '';
    participants.forEach((name, index) => {
        const li = document.createElement('li');
        const nameSpan = document.createElement('span');
        nameSpan.textContent = name;

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '&times;';
        deleteBtn.title = 'Удалить участника';
        deleteBtn.onclick = () => removeParticipant(index);

        li.appendChild(nameSpan);
        li.appendChild(deleteBtn);
        participantsList.appendChild(li);
    });
}

function addParticipant() {
    const name = participantInput.value.trim();

    if (name === '') {
        showToast('Ошибка: Требуется имя участника', 'error');
        participantInput.focus();
        return;
    }

    if (participants.includes(name)) {
        showToast('Этот участник уже добавлен в список', 'error');
        participantInput.value = '';
        participantInput.focus();
        return;
    }

    participants.push(name);
    participantInput.value = '';
    renderParticipants();
    participantInput.focus();
}

function removeParticipant(index) {
    participants.splice(index, 1);
    renderParticipants();
}

// Функция показа toast-уведомлений
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast show';

    // Меняем цвет в зависимости от типа
    if (type === 'error') {
        toast.style.backgroundColor = '#dc3545';
        toast.style.color = 'white';
    } else {
        toast.style.backgroundColor = '#28a745';
        toast.style.color = 'white';
    }

    // Скрываем через 3 секунды
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

addBtn.addEventListener('click', addParticipant);

participantInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        addParticipant();
    }
});

createBtn.addEventListener('click', () => {
    const sessionName = sessionNameInput.value.trim();
    const isOrganizerParticipating = participateToggle.checked;

    // Валидация названия
    if (sessionName === '') {
        showToast('Ошибка: Нельзя создать сессию без имени', 'error');
        sessionNameInput.focus();
        return;
    }

    // Валидация участников
    /*
    if (participants.length === 0 && !isOrganizerParticipating) {
        showToast('Ошибка: Нельзя создать пустую сессию', 'error');
        return;
    }
    */

    // Формируем данные для отправки (заглушка)
    const sessionData = {
        name: sessionName,
        participants: participants,
        organizerParticipates: isOrganizerParticipating
    };

    console.log('Данные для создания сессии:', sessionData);
    alert(`Сессия "${sessionName}" успешно создана!\n\nУчастников в списке: ${participants.length}\nОрганизатор участвует: ${isOrganizerParticipating ? 'Да' : 'Нет'}`);

    // Показываем уведомление об успехе
    showToast('Сессия успешно создана!', 'success');

    // Можно добавить кнопку перехода
    setTimeout(() => {
        if (confirm('Перейти к созданной сессии?')) {
            // Здесь можно добавить переход на страницу сессии
            window.location.href = 'session.html?id=...';
            console.log('Переход к сессии...');
        }
    }, 500);
});