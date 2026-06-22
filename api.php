<?php
session_start();
header('Content-Type: application/json');
define('CAMINHO_BD', __DIR__ . '/salao.db');
if (!file_exists(CAMINHO_BD)) {
    $bd = new PDO('sqlite:' . CAMINHO_BD);
    $bd->exec("CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nome TEXT, email TEXT UNIQUE, senha TEXT, telefone TEXT, criado_em DATETIME DEFAULT CURRENT_TIMESTAMP)");
    $bd->exec("CREATE TABLE servicos (id INTEGER PRIMARY KEY, nome TEXT, descricao TEXT, preco REAL, duracao INTEGER)");
    $bd->exec("CREATE TABLE agendamentos (id INTEGER PRIMARY KEY, id_usuario INTEGER, id_servico INTEGER, data_agendamento DATETIME, status TEXT DEFAULT 'confirmado', observacoes TEXT, criado_em DATETIME DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(id_usuario) REFERENCES usuarios(id), FOREIGN KEY(id_servico) REFERENCES servicos(id))");
    $bd->exec("INSERT INTO servicos VALUES (1,'Corte de Cabelo','Corte profissional com acabamento perfeito',50.00,30),(2,'Manicure','Unhas bem cuidadas e coloridas',35.00,45),(3,'Pedicure','Pés relaxados e bonitos',40.00,50),(4,'Tratamento Capilar','Hidratação intensiva para cabelos danificados',60.00,60),(5,'Depilação','Depilação com cera profissional',45.00,30),(6,'Maquiagem','Maquiagem profissional para qualquer ocasião',70.00,60)");
}

$bd = new PDO('sqlite:' . CAMINHO_BD);
$bd->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$acao = $_GET['action'] ?? '';
$dados = json_decode(file_get_contents('php://input'), true);

try {
    if ($acao === 'login') {
        $consulta = $bd->prepare('SELECT * FROM usuarios WHERE email = ?');
        $consulta->execute([$dados['email']]);
        $usuario = $consulta->fetch(PDO::FETCH_ASSOC);
        if ($usuario && password_verify($dados['password'], $usuario['senha'])) {
            $_SESSION['id_usuario'] = $usuario['id'];
            $_SESSION['nome_usuario'] = $usuario['nome'];
            echo json_encode(['success' => true, 'user' => ['id' => $usuario['id'], 'name' => $usuario['nome'], 'email' => $usuario['email']]]);
        } else {
            http_response_code(401);
            echo json_encode(['error' => 'Email ou senha inválidos']);
        }
    } elseif ($acao === 'register') {
        $consulta = $bd->prepare('INSERT INTO usuarios (nome, email, senha, telefone) VALUES (?, ?, ?, ?)');
        $consulta->execute([$dados['name'], $dados['email'], password_hash($dados['password'], PASSWORD_DEFAULT), $dados['phone']]);
        $_SESSION['id_usuario'] = $bd->lastInsertId();
        $_SESSION['nome_usuario'] = $dados['name'];
        echo json_encode(['success' => true, 'user' => ['id' => $_SESSION['id_usuario'], 'name' => $dados['name'], 'email' => $dados['email']]]);
    } elseif ($acao === 'services') {
        $consulta = $bd->query('SELECT id, nome as name, descricao as description, preco as price, duracao as duration FROM servicos ORDER BY name');
        echo json_encode(['success' => true, 'services' => $consulta->fetchAll(PDO::FETCH_ASSOC)]);
    } elseif ($acao === 'create_appointment') {
        if (!isset($_SESSION['id_usuario'])) {
            http_response_code(401);
            echo json_encode(['error' => 'Não autenticado']);
        } else {
            $consulta = $bd->prepare('INSERT INTO agendamentos (id_usuario, id_servico, data_agendamento, observacoes) VALUES (?, ?, ?, ?)');
            $consulta->execute([$_SESSION['id_usuario'], $dados['service_id'], $dados['appointment_date'], $dados['notes'] ?? '']);
            echo json_encode(['success' => true, 'message' => 'Agendamento criado com sucesso']);
        }
    } elseif ($acao === 'appointments') {
        if (!isset($_SESSION['id_usuario'])) {
            http_response_code(401);
            echo json_encode(['error' => 'Não autenticado']);
        } else {
            $consulta = $bd->prepare('SELECT a.id, a.data_agendamento as appointment_date, a.status, a.observacoes as notes, s.nome as service_name, s.preco as price, s.duracao as duration FROM agendamentos a JOIN servicos s ON a.id_servico = s.id WHERE a.id_usuario = ? ORDER BY a.data_agendamento DESC');
            $consulta->execute([$_SESSION['id_usuario']]);
            echo json_encode(['success' => true, 'appointments' => $consulta->fetchAll(PDO::FETCH_ASSOC)]);
        }
    } elseif ($acao === 'logout') {
        session_destroy();
        echo json_encode(['success' => true]);
    } else {
        http_response_code(400);
        echo json_encode(['error' => 'Ação inválida']);
    }
} catch (Exception $erro) {
    http_response_code(500);
    echo json_encode(['error' => $erro->getMessage()]);
}
?>
