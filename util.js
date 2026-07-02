export function get(id) {
    return document.getElementById(id);
}

export function on(selector, tipo, fn) {
    var el = document.querySelector(selector);
    if (el) el.addEventListener(tipo, fn);
}

export function msg(tipo, texto) {
    var container = document.getElementById('message-container');
    if (!container) return;
    container.innerHTML = '<div class="message ' + (tipo === 'sucesso' ? 'success' : 'error') + '">' + texto + '</div>';
    setTimeout(function() {
        if (container.firstChild) container.firstChild.remove();
    }, 5000);
}

export function formatarData(data) {
    return new Date(data).toLocaleDateString('pt-BR', { year: 'numeric', month: 'long', day: 'numeric' });
}

export function formatarHora(data) {
    return new Date(data).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false });
}
