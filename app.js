import { fetchJson } from './api.js';
import { get, on, msg, formatarData, formatarHora } from './utils.js';
import { mostrarAutenticacao, mostrarPainel, configurarAbas, renderizarServicos, renderizarAgendamentos, abrirModalAgendamento, fecharModal } from './ui.js';

var usuarioAtual = JSON.parse(sessionStorage.getItem('usuario') || 'null');
var servicos = [];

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
            servicos = resposta.services;
            renderizarServicos(servicos, abrirModalAgendamento);
        }
    });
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
        carregarAgendamentos();
    } else {
        mostrarAutenticacao(processarLogin, processarRegistro, alternarFormulario);
    }
}

document.addEventListener('DOMContentLoaded', init);
