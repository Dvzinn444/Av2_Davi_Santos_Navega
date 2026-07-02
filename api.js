export function fetchJson(acao, dados) {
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
