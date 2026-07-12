import { get, on, msg, formatarData, formatarHora } from './util.js';

function mostrarPainelPagamento(pagamento) {
    var painelPix = get('payment-pix-panel');
    var painelCartao = get('payment-card-panel');
    if (painelPix && painelCartao) {
        painelPix.style.display = pagamento === 'pix' ? 'block' : 'none';
        painelCartao.style.display = pagamento === 'card' ? 'block' : 'none';
    }
}

export function mostrarAutenticacao(onLogin, onRegister, alternarFormulario) {
    var app = document.getElementById('app');
    app.innerHTML = `
        <div id="login-container" class="form-container">
            <h2 class="form-title">Salão de Beleza</h2>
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
            <div class="toggle-form">Não tem conta? <a data-toggle="register">Criar uma</a></div>
        </div>
        <div id="register-container" class="form-container" style="display: none;">
            <h2 class="form-title"> Criar Conta</h2>
            <p class="form-subtitle">Junte-se ao nosso salão</p>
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
            <div class="toggle-form">Já tem conta? <a data-toggle="login">Fazer login</a></div>
        </div>
    `;
    on('#login-form', 'submit', onLogin);
    on('#register-form', 'submit', onRegister);
    var toggles = document.querySelectorAll('[data-toggle]');
    for (var i = 0; i < toggles.length; i++) {
        toggles[i].addEventListener('click', alternarFormulario);
    }
}

export function mostrarPainel(usuarioAtual, handlers) {
    var app = document.getElementById('app');
    app.innerHTML = `
        <nav class="navbar">
            <h1> Salão de Beleza</h1>
            <div class="navbar-right">
                <span class="user-name">Bem-vinda, ${usuarioAtual.name}</span>
                <button id="logout-btn" class="btn-logout">Sair</button>
            </div>
        </nav>
        <div class="container">
            <div id="message-container"></div>
            <div id="tabs" style="display: flex; gap: 1rem; margin-bottom: 2rem; border-bottom: 2px solid #d4a5a5; flex-wrap: wrap;">
                <button class="tab-btn active" data-tab="services" style="padding: 1rem; background: none; border: none; color: #c98080; font-weight: 600; cursor: pointer; border-bottom: 3px solid #c98080; margin-bottom: -2px;">Marcar Serviço</button>
                <button class="tab-btn" data-tab="appointments" style="padding: 1rem; background: none; border: none; color: #4a4a4a; font-weight: 600; cursor: pointer;">Meus Agendamentos</button>
            </div>
            <div id="services-tab" class="tab-content">
                <div class="section">
                    <h2 class="section-title">Nossos Serviços</h2>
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
                    <div class="form-group">
                        <label for="appointment-service-select">Serviço</label>
                        <select id="appointment-service-select" required></select>
                    </div>
                    <div class="form-group">
                        <label for="appointment-employee-select">Funcionário</label>
                        <select id="appointment-employee-select" required></select>
                    </div>
                    <div class="form-group"><label for="appointment-date">Data</label><input type="date" id="appointment-date" required></div>
                    <div class="form-group"><label for="appointment-time">Hora</label><input type="time" id="appointment-time" required step="900"></div>
                    <div class="form-group"><label for="appointment-notes">Observações (opcional)</label><textarea id="appointment-notes" style="width: 100%; padding: 0.8rem 1rem; border: 2px solid #f0e6e6; border-radius: 8px; font-family: inherit; resize: vertical; height: 100px;"></textarea></div>
                    <div class="form-group">
                        <label>Pagamento</label>
                        <div style="display: flex; gap: 0.5rem; margin-bottom: 0.75rem;">
                            <button type="button" class="payment-tab active" data-payment="pix">Pix</button>
                            <button type="button" class="payment-tab" data-payment="card">Cartão</button>
                        </div>
                        <input type="hidden" id="appointment-payment-method" value="pix">
                        <div id="payment-pix-panel" style="padding: 0.75rem; border: 1px solid #f0e6e6; border-radius: 8px; background: #fef9f9;">
                            <p style="margin: 0 0 0.5rem; font-weight: 600;">Pagamento via Pix</p>
                            <p style="margin: 0 0 0.75rem; color: #666;">Escaneie o QR Code abaixo para finalizar o pagamento.</p>
                            <div style="width: 170px; height: 170px; padding: 0.5rem; border: 2px dashed #c98080; display: flex; align-items: center; justify-content: center; text-align: center; color: #c98080; font-size: 0.9rem; border-radius: 12px; background: #fff;">
                                <div style="width: 120px; height: 120px; display: grid; gridTemplateColumns: 'repeat(4, 1fr)'; gap: 4px;">
                                    <div style="background: #c98080"></div>
                                    <div style="background: #fff"></div>
                                    <div style="background: #fff"></div>
                                    <div style="background: #c98080"></div>
                                    <div style="background: #fff"></div>
                                    <div style="background: #c98080"></div>
                                    <div style="background: #c98080"></div>
                                    <div style="background: #fff"></div>
                                    <div style="background: #c98080"></div>
                                    <div style="background: #fff"></div>
                                    <div style="background: #fff"></div>
                                    <div style="background: #c98080"></div>
                                    <div style="background: #fff"></div>
                                    <div style="background: #c98080"></div>
                                    <div style="background: #c98080"></div>
                                    <div style="background: #fff"></div>
                                </div>
                            </div>
                        </div>
                        <div id="payment-card-panel" style="display: none; padding: 0.75rem; border: 1px solid #f0e6e6; border-radius: 8px; background: #fff;">
                            <p style="margin: 0 0 0.5rem; font-weight: 600;">Pagamento via Cartão</p>
                            <p style="margin: 0 0 0.75rem; color: #666;">Preencha os dados abaixo para salvar o cartão.</p>
                            <div class="form-group" style="margin-bottom: 0.75rem;">
                                <label for="card-holder-name">Nome no cartão</label>
                                <input type="text" id="card-holder-name" placeholder="Ex: Maria Silva">
                            </div>
                            <div class="form-group" style="margin-bottom: 0.75rem;">
                                <label for="card-number">Número do cartão</label>
                                <input type="text" id="card-number" inputmode="numeric" maxlength="19" placeholder="0000 0000 0000 0000">
                            </div>
                            <div class="form-group" style="margin-bottom: 0;">
                                <label for="card-cvv">CVV</label>
                                <input type="password" id="card-cvv" inputmode="numeric" maxlength="4" placeholder="123">
                            </div>
                        </div>
                    </div>
                    <button type="submit" class="btn btn-primary">Confirmar Agendamento</button>
                </form>
            </div>
        </div>
    `;

    on('#logout-btn', 'click', handlers.processarSaida);
    on('#appointment-form', 'submit', handlers.processarCriarAgendamento);
    on('.modal-close', 'click', handlers.fecharModal);
    var modal = document.getElementById('appointment-modal');
    var modalContent = document.querySelector('.modal-content');
    var modalTitle = document.querySelector('.modal-title');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) handlers.fecharModal();
        });
    }

    function handleModalWheel(e) {
        if (!modalContent) return;
        var target = e.target;
        if (!modalContent.contains(target)) return;
        if (modalContent.scrollHeight > modalContent.clientHeight) {
            modalContent.scrollTop += e.deltaY;
            e.preventDefault();
            return false;
        }
    }

    if (modalContent) {
        modalContent.addEventListener('wheel', handleModalWheel, { passive: false });
    }
    document.addEventListener('wheel', handleModalWheel, { passive: false, capture: true });

    var serviceSelect = get('appointment-service-select');
    if (serviceSelect) {
        serviceSelect.addEventListener('change', function() {
            var hidden = get('appointment-service-id');
            if (hidden) hidden.value = this.value;
        });
    }

    var tabs = document.querySelectorAll('.payment-tab');
    for (var i = 0; i < tabs.length; i++) {
        tabs[i].addEventListener('click', function() {
            var pagamento = this.getAttribute('data-payment');
            var hidden = get('appointment-payment-method');
            if (hidden) hidden.value = pagamento;
            mostrarPainelPagamento(pagamento);
            var botoes = document.querySelectorAll('.payment-tab');
            for (var j = 0; j < botoes.length; j++) {
                botoes[j].classList.remove('active');
            }
            this.classList.add('active');
        });
    }
}

export function configurarAbas() {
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

export function popularSeletoresAgendamento(servicos, funcionarios) {
    var selectServico = get('appointment-service-select');
    var selectFuncionario = get('appointment-employee-select');
    if (selectServico) {
        selectServico.innerHTML = '';
        var opcaoPadrao = document.createElement('option');
        opcaoPadrao.value = '';
        opcaoPadrao.textContent = 'Selecione um serviço';
        selectServico.appendChild(opcaoPadrao);
        for (var i = 0; i < servicos.length; i++) {
            var s = servicos[i];
            var option = document.createElement('option');
            option.value = s.id;
            option.textContent = s.name + ' - R$ ' + parseFloat(s.price).toFixed(2);
            selectServico.appendChild(option);
        }
    }
    if (selectFuncionario) {
        selectFuncionario.innerHTML = '';
        var opcaoFuncionario = document.createElement('option');
        opcaoFuncionario.value = '';
        opcaoFuncionario.textContent = 'Selecione um funcionário';
        selectFuncionario.appendChild(opcaoFuncionario);
        for (var j = 0; j < funcionarios.length; j++) {
            var f = funcionarios[j];
            var optionFuncionario = document.createElement('option');
            optionFuncionario.value = f.id;
            optionFuncionario.textContent = f.name + ' (' + f.specialty + ')';
            selectFuncionario.appendChild(optionFuncionario);
        }
    }
}

export function renderizarServicos(servicos, abrirModal) {
    var container = get('services-container');
    if (!container) return;
    if (servicos.length === 0) {
        container.innerHTML = '<p class="empty-state">Nenhum serviço disponível</p>';
        return;
    }
    container.innerHTML = '';
    for (var i = 0; i < servicos.length; i++) {
        var s = servicos[i];
        var card = document.createElement('div');
        card.className = 'service-card';
        card.dataset.id = s.id;
        card.dataset.name = s.name;
        card.dataset.price = s.price;
        card.dataset.duration = s.duration;
        card.innerHTML = '<h3 class="service-name">' + s.name + '</h3>' +
            '<p class="service-description">' + s.description + '</p>' +
            '<div class="service-details"><span class="service-price">R$ ' + s.price.toFixed(2) + '</span>' +
            '<span class="service-duration">' + s.duration + ' min</span></div>';
        (function(ss) {
            card.addEventListener('click', function() {
                abrirModal(ss.id, ss.name, ss.price, ss.duration);
            });
        })(s);
        container.appendChild(card);
    }
}

export function abrirModalAgendamento(idServico, nomeServico, preco, duracao) {
    var hiddenService = get('appointment-service-id');
    var serviceSelect = get('appointment-service-select');
    if (hiddenService) hiddenService.value = idServico;
    if (serviceSelect) serviceSelect.value = idServico;
    get('appointment-service-label').textContent = nomeServico + ' - R$ ' + preco.toFixed(2) + ' (' + duracao + 'min)';
    var amanha = new Date();
    amanha.setDate(amanha.getDate() + 1);
    get('appointment-date').min = amanha.toISOString().slice(0, 10);
    get('appointment-time').value = '09:00';
    var paymentInput = get('appointment-payment-method');
    if (paymentInput) paymentInput.value = 'pix';
    mostrarPainelPagamento('pix');
    var botoesPagamento = document.querySelectorAll('.payment-tab');
    for (var i = 0; i < botoesPagamento.length; i++) {
        botoesPagamento[i].classList.remove('active');
    }
    if (botoesPagamento.length > 0) botoesPagamento[0].classList.add('active');
    get('appointment-modal').classList.add('active');
    document.body.classList.add('modal-open');
}

export function fecharModal() {
    get('appointment-modal').classList.remove('active');
    document.body.classList.remove('modal-open');
    var f = get('appointment-form');
    if (f) f.reset();
    var paymentInput = get('appointment-payment-method');
    if (paymentInput) paymentInput.value = 'pix';
    mostrarPainelPagamento('pix');
    var botoesPagamento = document.querySelectorAll('.payment-tab');
    for (var i = 0; i < botoesPagamento.length; i++) {
        botoesPagamento[i].classList.remove('active');
    }
    if (botoesPagamento.length > 0) botoesPagamento[0].classList.add('active');
}

export function renderizarAgendamentos(agendamentos) {
    var container = get('appointments-container');
    if (!container) return;
    if (agendamentos.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-icon"></div><p>Você ainda não tem agendamentos</p><button class="btn btn-primary btn-small" onclick="document.querySelector(\'[data-tab=services]\').click()" style="max-width: 200px;">Marcar um agora</button></div>';
        return;
    }
    var html = '<div class="appointments-list">';
    for (var i = 0; i < agendamentos.length; i++) {
        var a = agendamentos[i];
        var statusPagamento = a.payment_received ? 'Recebido' : 'Pendente';
        var metodoPagamento = a.payment_method === 'card' ? 'Cartão' : 'Pix';
        html += '<div class="appointment-card">';
        html += '<div class="appointment-header">';
        html += '<h3 class="appointment-service">' + a.service_name + '</h3>';
        html += '<span class="appointment-status ' + a.status.toLowerCase() + '">' + a.status + '</span>';
        html += '</div>';
        html += '<div class="appointment-details">';
        html += '<div class="appointment-detail"><div class="appointment-detail-label">Data</div><div class="appointment-detail-value">' + formatarData(a.appointment_date) + '</div></div>';
        html += '<div class="appointment-detail"><div class="appointment-detail-label">Hora</div><div class="appointment-detail-value">' + formatarHora(a.appointment_date) + '</div></div>';
        html += '<div class="appointment-detail"><div class="appointment-detail-label">Funcionário</div><div class="appointment-detail-value">' + (a.employee_name || 'Não informado') + '</div></div>';
        html += '<div class="appointment-detail"><div class="appointment-detail-label">Valor</div><div class="appointment-detail-value">R$ ' + a.price.toFixed(2) + '</div></div>';
        html += '<div class="appointment-detail"><div class="appointment-detail-label">Duração</div><div class="appointment-detail-value">' + a.duration + ' min</div></div>';
        html += '<div class="appointment-detail"><div class="appointment-detail-label">Pagamento</div><div class="appointment-detail-value">' + statusPagamento + ' (' + metodoPagamento + ')</div></div>';
        html += '</div>';
        if (a.notes) {
            html += '<div class="appointment-notes"><div class="appointment-notes-label">Observações:</div>' + a.notes + '</div>';
        }
        html += '</div>';
    }
    html += '</div>';
    container.innerHTML = html;
}
