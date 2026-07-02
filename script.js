let users = [
    { login: 'Admin', password: 'KorokNET', role: 'admin', fio: 'Admin', phone: '', email: '' },
    { login: 'user123', password: '123456', role: 'user', fio: 'Иван Иванов', phone: '8(999)111-22-33', email: 'test@test.ru' }
];

let applications = [
    { id: 1, userLogin: 'user123', courseName: 'Веб-разработка', date: '2026-07-15', review: 'Классный курс!', payment: 'Наличные', status: 'Новая' },
    { id: 2, userLogin: 'user123', courseName: 'Дизайн интерфейсов', date: '2026-08-01', review: '', payment: 'Перевод по номеру телефона', status: 'Идет обучение' }
];

let currentUser = null;
let slideIndex = 1;

function showSlides(n) {
    let slides = document.getElementsByClassName("slide");
    if (n > slides.length) slideIndex = 1;
    if (n < 1) slideIndex = slides.length;
    for (let i = 0; i < slides.length; i++) slides[i].style.display = "none";
    slides[slideIndex - 1].style.display = "block";
}
function plusSlides(n) { showSlides(slideIndex += n); }
document.addEventListener('DOMContentLoaded', () => { showSlides(slideIndex); });

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
}

document.getElementById('regForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const login = document.getElementById('regLogin').value;
    const pass = document.getElementById('regPass').value;
    const fio = document.getElementById('regFio').value;
    const phone = document.getElementById('regPhone').value;
    const email = document.getElementById('regEmail').value;

    const loginRegex = /^[A-Za-z0-9]{6,}$/;
    if (!loginRegex.test(login)) {
        alert('Логин должен содержать только латиницу и цифры, и быть не менее 6 символов!');
        return;
    }
    if (users.find(u => u.login === login)) {
        alert('Пользователь с таким логином уже существует!');
        return;
    }
    if (pass.length < 8) {
        alert('Пароль должен быть не менее 8 символов!');
        return;
    }
    const fioRegex = /^[А-Яа-яЁё\s]+$/;
    if (!fioRegex.test(fio)) {
        alert('ФИО должно содержать только символы кириллицы и пробелы!');
        return;
    }
    const phoneRegex = /^8\(\d{3}\)\d{3}-\d{2}-\d{2}$/;
    if (!phoneRegex.test(phone)) {
        alert('Введите телефон в формате: 8(XXX)XXX-XX-XX');
        return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('Введите корректный адрес электронной почты!');
        return;
    }

    const newUser = { login, password: pass, fio: fio, phone: phone, email: email, role: 'user' };
    users.push(newUser);
    alert('Регистрация успешна! Теперь войдите.');
    document.getElementById('regForm').reset();
    showPage('auth');
});

document.getElementById('authForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const login = document.getElementById('authLogin').value;
    const pass = document.getElementById('authPass').value;

    const user = users.find(u => u.login === login && u.password === pass);
    
    if (user) {
        currentUser = user;
        document.getElementById('nav-auth').style.display = 'none';
        document.getElementById('nav-reg').style.display = 'none';
        document.getElementById('nav-logout').style.display = 'inline-block';
        alert('Добро пожаловать, ' + user.fio);
        
        if (user.role === 'admin') {
            showPage('admin');
            renderAdminApps();
        } else {
            showPage('applications');
            renderUserApps();
        }
    } else {
        alert('Неверный логин или пароль!');
    }
});

function logout() {
    currentUser = null;
    document.getElementById('nav-auth').style.display = 'inline-block';
    document.getElementById('nav-reg').style.display = 'inline-block';
    document.getElementById('nav-logout').style.display = 'none';
    showPage('slider');
}

document.getElementById('appForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const newApp = {
        id: Date.now(),
        userLogin: currentUser.login,
        courseName: document.getElementById('appName').value,
        date: document.getElementById('appDate').value,
        review: '',
        payment: document.querySelector('input[name="payment"]:checked').value,
        status: 'Новая'
    };
    applications.push(newApp);
    alert('Заявка создана!');
    showPage('applications');
    renderUserApps();
});

function toggleReviewInput(appId) {
    const inputBlock = document.getElementById(`review-input-${appId}`);
    if (inputBlock.style.display === 'none' || inputBlock.style.display === '') {
        inputBlock.style.display = 'flex';
    } else {
        inputBlock.style.display = 'none';
    }
}
function submitReview(appId) {
    const inputField = document.getElementById(`review-text-${appId}`);
    const text = inputField.value.trim();
    if (!text) {
        alert('Напишите текст отзыва!');
        return;
    }
    const app = applications.find(a => a.id === appId);
    if (app) {
        app.review = text;
        renderUserApps();
    }
}

function renderUserApps() {
    const container = document.getElementById('appList');
    container.innerHTML = '';
    const userApps = applications.filter(a => a.userLogin === currentUser.login);
    
    if (userApps.length === 0) {
        container.innerHTML = '<p>У вас пока нет заявок.</p>';
        return;
    }

    userApps.forEach(app => {
        const div = document.createElement('div');
        div.className = 'application-item status-' + (app.status === 'Новая' ? 'new' : app.status === 'Идет обучение' ? 'process' : 'done');
        
        let statusColor = 'orange';
        if(app.status === 'Идет обучение') statusColor = 'blue';
        if(app.status === 'Обучение завершено') statusColor = 'green';

        let html = `
            <h3>${app.courseName}</h3>
            <p><strong>Дата:</strong> ${app.date}</p>
            <p><strong>Оплата:</strong> ${app.payment}</p>
            <p><strong>Статус:</strong> <span style="font-weight:bold; color:${statusColor};">${app.status}</span></p>
        `;

        if (app.review) {
            html += `
                <div class="review-section">
                    <p><strong>Ваш отзыв:</strong></p>
                    <div class="review-text">${app.review}</div>
                </div>
            `;
        }

        html += `
            <div class="review-section">
                <button class="btn btn-secondary" onclick="toggleReviewInput(${app.id})" style="width: auto; padding: 5px 15px; font-size: 0.9rem;">
                    ${app.review ? 'Изменить отзыв' : 'Оставить отзыв'}
                </button>
                
                <div id="review-input-${app.id}" class="review-input-area" style="display: none;">
                    <input type="text" id="review-text-${app.id}" placeholder="Введите текст отзыва...">
                    <button class="btn btn-success" onclick="submitReview(${app.id})">Отправить</button>
                </div>
            </div>
        `;

        div.innerHTML = html;
        container.appendChild(div);
    });
}

function renderAdminApps() {
    const container = document.getElementById('adminList');
    container.innerHTML = '';

    applications.forEach(app => {
        const div = document.createElement('div');
        div.className = 'application-item status-new';
        div.innerHTML = `
            <p><strong>Курс:</strong> ${app.courseName}</p>
            <p><strong>Пользователь:</strong> ${app.userLogin}</p>
            <p><strong>Текущий статус:</strong> ${app.status}</p>
            ${app.review ? `<p><em>Отзыв пользователя: ${app.review}</em></p>` : ''}
            <select id="status-select-${app.id}">
                <option value="Новая" ${app.status === 'Новая' ? 'selected' : ''}>Новая</option>
                <option value="Идет обучение" ${app.status === 'Идет обучение' ? 'selected' : ''}>Идет обучение</option>
                <option value="Обучение завершено" ${app.status === 'Обучение завершено' ? 'selected' : ''}>Обучение завершено</option>
            </select>
            <button class="btn btn-warning" onclick="updateStatus(${app.id})" style="margin-top:10px; width:auto;">Изменить статус</button>
        `;
        container.appendChild(div);
    });
}

function updateStatus(id) {
    const select = document.getElementById(`status-select-${id}`);
    const newStatus = select.value;
    const app = applications.find(a => a.id === id);
    if (app) {
        app.status = newStatus;
        renderAdminApps();
    }
}