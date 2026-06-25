var usuarioAtual = JSON.parse(sessionStorage.getItem('usuario') || 'null');
var servicos = [];
var app = document.getElementById('app');

function init() {
    if (usuarioAtual) {
        mostrarPainel();
    } else {
        mostrarAutenticacao();
    }
}

function fetchJson(acao, dados) {
    return fetch('api.php?action=' + acao, {
        method: dados ? 'POST' : 'GET',
        headers: dados ? { 'Content-Type': 'application/json' } : undefined,
        body: dados ? JSON.stringify(dados) : undefined,
        credentials: 'include'
    }).then(function(resposta) {
        return resposta.json().then(function(dados) {
            dados.ok = resposta.ok;
            return dados;
        });
    });
}

function msg(tipo, texto) {
    var container = document.getElementById('message-container');
    if (!container) return;
    container.innerHTML = '<div class="message ' + (tipo === 'sucesso' ? 'success' : 'error') + '">' + texto + '</div>';
    setTimeout(function() {
        if (container.firstChild) container.firstChild.remove();
    }, 5000);
}

function get(id) {
    return document.getElementById(id);
}

function on(selector, tipo, fn) {
    var el = document.querySelector(selector);
    if (el) el.addEventListener(tipo, fn);
}

function processarLogin(e) {
    e.preventDefault();
    var email = get('login-email').value;
    var password = get('login-password').value;
    fetchJson('login', { email: email, password: password }).then(function(resposta) {
        if (resposta.ok) {
            sessionStorage.setItem('usuario', JSON.stringify(resposta.user));
            usuarioAtual = resposta.user;
            msg('sucesso', 'Login realizado com sucesso');
            setTimeout(mostrarPainel, 500);
        } else {
            msg('erro', resposta.error || 'Erro ao fazer login');
        }
    });
}

function processarRegistro(e) {
    e.preventDefault();
    var name = get('register-name').value;
    var email = get('register-email').value;
    var phone = get('register-phone').value;
    var password = get('register-password').value;
    var confirm = get('register-confirm-password').value;
    if (password !== confirm) {
        msg('erro', 'As senhas n�o conferem');
        return;
    }
    fetchJson('register', { name: name, email: email, password: password, phone: phone }).then(function(resposta) {
        if (resposta.ok) {
            sessionStorage.setItem('usuario', JSON.stringify(resposta.user));
            usuarioAtual = resposta.user;
            msg('sucesso', 'Conta criada com sucesso');
            setTimeout(mostrarPainel, 500);
        } else {
            msg('erro', resposta.error || 'Erro ao criar conta');
        }
    });
}

function alternarFormulario(e) {
    e.preventDefault();
    var login = get('login-container');
    var registro = get('register-container');
    if (login) login.style.display = login.style.display === 'none' ? 'block' : 'none';
    if (registro) registro.style.display = registro.style.display === 'none' ? 'block' : 'none';
}

function mostrarAutenticacao() {
    app.innerHTML = `
        <div id="login-container" class="form-container">
            <h2 class="form-title">?? Sal�o de Beleza</h2>
            <p class="form-subtitle">Entre com sua conta</p>
            <div id="message-container"></div>
            <form id="login-form">
                <div class="form-group">
                    <label for="login-email">Email</label>
                    <input type="email" id="login-email" required>
                </div>
                <div class="form-group">
                    <label for="login-password">Senha</label>
                    <input type="password" id="login-password" required>
                </div>
                <button type="submit" class="btn btn-primary">Entrar</button>
            </form>
            <div class="toggle-form">N�o tem conta? <a data-toggle="register">Criar uma</a></div>
        </div>
        <div id="register-container" class="form-container" style="display: none;">
            <h2 class="form-title">? Criar Conta</h2>
            <p class="form-subtitle">Junte-se ao nosso sal�o</p>
            <div id="message-container"></div>
            <form id="register-form">
                <div class="form-group">
                    <label for="register-name">Nome Completo</label>
                    <input type="text" id="register-name" required>
                </div>
                <div class="form-group">
                    <label for="register-email">Email</label>
                    <input type="email" id="register-email" required>
                </div>
                <div class="form-group">
                    <label for="register-phone">Telefone</label>
                    <input type="tel" id="register-phone" required>
                </div>
                <div class="form-group">
                    <label for="register-password">Senha</label>
                    <input type="password" id="register-password" required>
                </div>
                <div class="form-group">
                    <label for="register-confirm-password">Confirmar Senha</label>
                    <input type="password" id="register-confirm-password" required>
                </div>
                <button type="submit" class="btn btn-primary">Criar Conta</button>
            </form>
            <div class="toggle-form">J� tem conta? <a data-toggle="login">Fazer login</a></div>
        </div>
    `;
    on('#login-form', 'submit', processarLogin);
    on('#register-form', 'submit', processarRegistro);
    var toggles = document.querySelectorAll('[data-toggle]');
    for (var i = 0; i < toggles.length; i++) {
        toggles[i].addEventListener('click', alternarFormulario);
    }
}

function mostrarPainel() {
    app.innerHTML = `
        <nav class="navbar">
            <h1>? Sal�o de Beleza</h1>
            <div class="navbar-right">
                <span class="user-name">Bem-vinda, ${usuarioAtual.name}</span>
                <button id="logout-btn" class="btn-logout">Sair</button>
            </div>
        </nav>
        <div class="container">
            <div id="message-container"></div>
            <div id="tabs" style="display: flex; gap: 1rem; margin-bottom: 2rem; border-bottom: 2px solid #d4a5a5; flex-wrap: wrap;">
                <button class="tab-btn active" data-tab="services" style="padding: 1rem; background: none; border: none; color: #c98080; font-weight: 600; cursor: pointer; border-bottom: 3px solid #c98080; margin-bottom: -2px;">?? Marcar Servi�o</button>
                <button class="tab-btn" data-tab="appointments" style="padding: 1rem; background: none; border: none; color: #4a4a4a; font-weight: 600; cursor: pointer;">?? Meus Agendamentos</button>
            </div>
            <div id="services-tab" class="tab-content">
                <div class="section">
                    <h2 class="section-title">Nossos Servi�os</h2>
                    <div id="services-container" class="services-grid"><div style="text-align: center; padding: 2rem; color: #4a4a4a;">Carregando...</div></div>
                </div>
            </div>
            <div id="appointments-tab" class="tab-content" style="display: none;"><div class="section"><h2 class="section-title">Seus Agendamentos</h2><div id="appointments-container"><div style="text-align: center; padding: 2rem; color: #4a4a4a;">Carregando...</div></div></div></div>
        </div>
        <div id="appointment-modal" class="modal">
            <div class="modal-content">
                <span class="modal-close">&times;</span>
                <h2 class="modal-title">Marcar Agendamento</h2>
                <form id="appointment-form">
                    <input type="hidden" id="appointment-service-id">
                    <div class="form-group"><label id="appointment-service-label"></label></div>
                    <div class="form-group"><label for="appointment-date">Data</label><input type="date" id="appointment-date" required></div>
                    <div class="form-group"><label for="appointment-time">Hora</label><input type="time" id="appointment-time" required step="900"></div>
                    <div class="form-group"><label for="appointment-notes">Observa��es (opcional)</label><textarea id="appointment-notes" style="width: 100%; padding: 0.8rem 1rem; border: 2px solid #f0e6e6; border-radius: 8px; font-family: inherit; resize: vertical; height: 100px;"></textarea></div>
                    <button type="submit" class="btn btn-primary">Confirmar Agendamento</button>
                </form>
            </div>
        </div>
    `;
    on('#logout-btn', 'click', processarSaida);
    on('#appointment-form', 'submit', processarCriarAgendamento);
    on('.modal-close', 'click', fecharModal);
    var modal = document.getElementById('appointment-modal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) fecharModal();
        });
    }
    configurarAbas();
    carregarServicos();
    carregarAgendamentos();
}

function configurarAbas() {
    var botoes = document.querySelectorAll('.tab-btn');
    for (var i = 0; i < botoes.length; i++) {
        botoes[i].addEventListener('click', function(e) {
            for (var j = 0; j < botoes.length; j++) {
                botoes[j].classList.remove('active');
                botoes[j].style.borderBottom = 'none';
                botoes[j].style.color = '#4a4a4a';
                botoes[j].style.marginBottom = '0';
            }
            e.target.classList.add('active');
            e.target.style.borderBottom = '3px solid #c98080';
            e.target.style.color = '#c98080';
            e.target.style.marginBottom = '-2px';
            var tabs = document.querySelectorAll('.tab-content');
            for (var k = 0; k < tabs.length; k++) {
                tabs[k].style.display = 'none';
            }
            get(e.target.dataset.tab + '-tab').style.display = 'block';
        });
    }
}

function carregarServicos() {
    fetchJson('services').then(function(resposta) {
        if (resposta.success) {
            servicos = resposta.services;
            renderizarServicos();
        }
    });
}

function renderizarServicos() {
    var container = get('services-container');
    if (!container) return;
    if (servicos.length === 0) {
        container.innerHTML = '<p class="empty-state">Nenhum servi�o dispon�vel</p>';
        return;
    }
    var html = '';
    for (var i = 0; i < servicos.length; i++) {
        var s = servicos[i];
        html += '<div class="service-card" onclick="abrirModalAgendamento(' + s.id + ', \'' + s.name + '\', ' + s.price + ', ' + s.duration + ')">';
        html += '<h3 class="service-name">' + s.name + '</h3>';
        html += '<p class="service-description">' + s.description + '</p>';
        html += '<div class="service-details">';
        html += '<span class="service-price">R$ ' + s.price.toFixed(2) + '</span>';
        html += '<span class="service-duration">' + s.duration + ' min</span>';
        html += '</div></div>';
    }
    container.innerHTML = html;
}

function abrirModalAgendamento(idServico, nomeServico, preco, duracao) {
    get('appointment-service-id').value = idServico;
    get('appointment-service-label').textContent = nomeServico + ' - R$ ' + preco.toFixed(2) + ' (' + duracao + 'min)';
    var amanha = new Date();
    amanha.setDate(amanha.getDate() + 1);
    get('appointment-date').min = amanha.toISOString().slice(0, 10);
    get('appointment-time').value = '09:00';
    get('appointment-modal').classList.add('active');
}

function fecharModal() {
    get('appointment-modal').classList.remove('active');
    get('appointment-form').reset();
}

function processarCriarAgendamento(e) {
    e.preventDefault();
    var service_id = get('appointment-service-id').value;
    var appointment_date = get('appointment-date').value + 'T' + get('appointment-time').value;
    var notes = get('appointment-notes').value;
    fetchJson('create_appointment', { service_id: service_id, appointment_date: appointment_date, notes: notes }).then(function(resposta) {
        if (resposta.ok) {
            msg('sucesso', resposta.message);
            fecharModal();
            carregarAgendamentos();
        } else {
            msg('erro', resposta.error || 'Erro ao criar agendamento');
        }
    });
}

function carregarAgendamentos() {
    fetchJson('appointments').then(function(resposta) {
        if (resposta.success) {
            renderizarAgendamentos(resposta.appointments);
        }
    });
}

function renderizarAgendamentos(agendamentos) {
    var container = get('appointments-container');
    if (!container) return;
    if (agendamentos.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-icon">??</div><p>Voc� ainda n�o tem agendamentos</p><button class="btn btn-primary btn-small" onclick="document.querySelector(\'[data-tab=services]\').click()" style="max-width: 200px;">Marcar um agora</button></div>';
        return;
    }
    var html = '<div class="appointments-list">';
    for (var i = 0; i < agendamentos.length; i++) {
        var a = agendamentos[i];
        html += '<div class="appointment-card">';
        html += '<div class="appointment-header">';
        html += '<h3 class="appointment-service">' + a.service_name + '</h3>';
        html += '<span class="appointment-status ' + a.status.toLowerCase() + '">' + a.status + '</span>';
        html += '</div>';
        html += '<div class="appointment-details">';
        html += '<div class="appointment-detail"><div class="appointment-detail-label">?? Data</div><div class="appointment-detail-value">' + formatarData(a.appointment_date) + '</div></div>';
        html += '<div class="appointment-detail"><div class="appointment-detail-label">? Hora</div><div class="appointment-detail-value">' + formatarHora(a.appointment_date) + '</div></div>';
        html += '<div class="appointment-detail"><div class="appointment-detail-label">?? Valor</div><div class="appointment-detail-value">R$ ' + a.price.toFixed(2) + '</div></div>';
        html += '<div class="appointment-detail"><div class="appointment-detail-label">?? Dura��o</div><div class="appointment-detail-value">' + a.duration + ' min</div></div>';
        html += '</div>';
        if (a.notes) {
            html += '<div class="appointment-notes"><div class="appointment-notes-label">?? Observa��es:</div>' + a.notes + '</div>';
        }
        html += '</div>';
    }
    html += '</div>';
    container.innerHTML = html;
}

function formatarData(data) {
    return new Date(data).toLocaleDateString('pt-BR', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatarHora(data) {
    return new Date(data).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function processarSaida() {
    fetchJson('logout').then(function() {
        sessionStorage.removeItem('usuario');
        usuarioAtual = null;
        mostrarAutenticacao();
    });
}

document.addEventListener('DOMContentLoaded', init);
