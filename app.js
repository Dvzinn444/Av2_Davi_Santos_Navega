import { fetchJson } from './api.js';
import { get, msg } from './util.js';
import { mostrarAutenticacao, mostrarPainel, configurarAbas, renderizarServicos, renderizarAgendamentos, abrirModalAgendamento, fecharModal, popularSeletoresAgendamento } from './interface.js';

var usuarioAtual = JSON.parse(sessionStorage.getItem('usuario') || 'null');
var servicos = [];
var funcionarios = [];

function processarLogin(e) {
    e.preventDefault();
    var email = get('login-email').value;
    var password = get('login-password').value;
    fetchJson('login', { email: email, password: password }).then(function(resposta) {
        if (resposta.ok) {
            sessionStorage.setItem('usuario', JSON.stringify(resposta.user));
            usuarioAtual = resposta.user;
            msg('sucesso', 'Login realizado com sucesso');
            setTimeout(init, 500);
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
        msg('erro', 'As senhas não conferem');
        return;
    }
    fetchJson('register', { name: name, email: email, password: password, phone: phone }).then(function(resposta) {
        if (resposta.ok) {
            sessionStorage.setItem('usuario', JSON.stringify(resposta.user));
            usuarioAtual = resposta.user;
            msg('sucesso', 'Conta criada com sucesso');
            setTimeout(init, 500);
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

function carregarServicos() {
    fetchJson('services').then(function(resposta) {
        if (resposta.success) {
            servicos = resposta.services || [];
            window.__salonServicos = servicos;
            popularSeletoresAgendamento(servicos, funcionarios);
            renderizarServicos(servicos, abrirModalAgendamento);
        }
    });
}

function carregarFuncionarios() {
    fetchJson('employees').then(function(resposta) {
        if (resposta.success) {
            funcionarios = resposta.employees || [];
            window.__salonFuncionarios = funcionarios;
            popularSeletoresAgendamento(servicos, funcionarios);
        }
    });
}

function processarCriarAgendamento(e) {
    e.preventDefault();
    var serviceId = (get('appointment-service-id').value || get('appointment-service-select').value || '').toString();
    var employeeId = (get('appointment-employee-select').value || '').toString();
    if (!serviceId || !employeeId) {
        msg('erro', 'Selecione um serviço e um funcionário para continuar.');
        return;
    }
    var appointmentDate = get('appointment-date').value + 'T' + get('appointment-time').value;
    var notes = get('appointment-notes').value;
    var paymentMethod = get('appointment-payment-method').value || 'pix';
    fetchJson('create_appointment', { service_id: serviceId, employee_id: employeeId, appointment_date: appointmentDate, notes: notes, payment_method: paymentMethod }).then(function(resposta) {
        if (resposta.ok) {
            var mensagem = resposta.message || 'Agendamento criado com sucesso';
            if (resposta.payment_received) {
                mensagem += ' Pagamento recebido via ' + (resposta.payment_method === 'card' ? 'cartão' : 'Pix') + '.';
            }
            msg('sucesso', mensagem);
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

function processarSaida() {
    fetchJson('logout').then(function() {
        sessionStorage.removeItem('usuario');
        usuarioAtual = null;
        init();
    });
}

function init() {
    if (usuarioAtual) {
        mostrarPainel(usuarioAtual, {
            processarSaida: processarSaida,
            processarCriarAgendamento: processarCriarAgendamento,
            fecharModal: fecharModal
        });
        configurarAbas();
        carregarServicos();
        carregarFuncionarios();
        carregarAgendamentos();
    } else {
        mostrarAutenticacao(processarLogin, processarRegistro, alternarFormulario);
    }
}

document.addEventListener('DOMContentLoaded', init);
