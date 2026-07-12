<?php
session_start();
header('Content-Type: application/json');
define('CAMINHO_BD', __DIR__ . '/salao.db');

function garantirColuna(PDO $bd, string $tabela, string $coluna, string $definicao): void {
    try {
        $bd->exec("ALTER TABLE $tabela ADD COLUMN $coluna $definicao");
    } catch (Exception $erro) {
        // Ignora caso a coluna já exista.
    }
}

function inicializarBanco(PDO $bd): void {
    $bd->exec("CREATE TABLE IF NOT EXISTS usuarios (id INTEGER PRIMARY KEY, nome TEXT, email TEXT UNIQUE, senha TEXT, telefone TEXT, criado_em DATETIME DEFAULT CURRENT_TIMESTAMP)");
    $bd->exec("CREATE TABLE IF NOT EXISTS servicos (id INTEGER PRIMARY KEY, nome TEXT, descricao TEXT, preco REAL, duracao INTEGER)");
    $bd->exec("CREATE TABLE IF NOT EXISTS funcionarios (id INTEGER PRIMARY KEY, nome TEXT, especialidade TEXT, criado_em DATETIME DEFAULT CURRENT_TIMESTAMP)");
    $bd->exec("CREATE TABLE IF NOT EXISTS agendamentos (id INTEGER PRIMARY KEY, id_usuario INTEGER, id_servico INTEGER, id_funcionario INTEGER, data_agendamento DATETIME, status TEXT DEFAULT 'confirmado', observacoes TEXT, metodo_pagamento TEXT DEFAULT 'pix', status_pagamento TEXT DEFAULT 'pendente', pagamento_confirmado INTEGER DEFAULT 0, criado_em DATETIME DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(id_usuario) REFERENCES usuarios(id), FOREIGN KEY(id_servico) REFERENCES servicos(id), FOREIGN KEY(id_funcionario) REFERENCES funcionarios(id))");
    garantirColuna($bd, 'agendamentos', 'id_funcionario', 'INTEGER');
    garantirColuna($bd, 'agendamentos', 'metodo_pagamento', 'TEXT DEFAULT \'pix\'');
    garantirColuna($bd, 'agendamentos', 'status_pagamento', 'TEXT DEFAULT \'pendente\'');
    garantirColuna($bd, 'agendamentos', 'pagamento_confirmado', 'INTEGER DEFAULT 0');
    $bd->exec("INSERT OR IGNORE INTO servicos VALUES (1,'Corte de Cabelo','Corte profissional com acabamento perfeito',50.00,30),(2,'Manicure','Unhas bem cuidadas e coloridas',35.00,45),(3,'Pedicure','Pés relaxados e bonitos',40.00,50),(4,'Tratamento Capilar','Hidratação intensiva para cabelos danificados',60.00,60),(5,'Depilação','Depilação com cera profissional',45.00,30),(6,'Maquiagem','Maquiagem profissional para qualquer ocasião',70.00,60)");
    $bd->exec("INSERT OR IGNORE INTO funcionarios (id, nome, especialidade) VALUES (1,'Ana Silva','Corte'),(2,'Marina Costa','Manicure e pedicure'),(3,'Beatriz Lima','Depilação e maquiagem')");
    $bd->exec("UPDATE funcionarios SET especialidade = 'Corte' WHERE id = 1 AND (especialidade IS NULL OR especialidade = 'Cortes e styling' OR especialidade = 'styling')");
}

$bd = new PDO('sqlite:' . CAMINHO_BD);
$bd->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
inicializarBanco($bd);

$acao = $_GET['action'] ?? '';
$dados = json_decode(file_get_contents('php://input'), true) ?? [];

try {
    if ($acao === 'login') {
        $consulta = $bd->prepare('SELECT * FROM usuarios WHERE email = ?');
        $consulta->execute([$dados['email'] ?? '']);
        $usuario = $consulta->fetch(PDO::FETCH_ASSOC);
        if ($usuario && password_verify($dados['password'] ?? '', $usuario['senha'])) {
            $_SESSION['id_usuario'] = $usuario['id'];
            $_SESSION['nome_usuario'] = $usuario['nome'];
            echo json_encode(['success' => true, 'user' => ['id' => $usuario['id'], 'name' => $usuario['nome'], 'email' => $usuario['email']]]);
        } else {
            http_response_code(401);
            echo json_encode(['error' => 'Email ou senha inválidos']);
        }
    } elseif ($acao === 'register') {
        $consulta = $bd->prepare('INSERT INTO usuarios (nome, email, senha, telefone) VALUES (?, ?, ?, ?)');
        $consulta->execute([$dados['name'] ?? '', $dados['email'] ?? '', password_hash($dados['password'] ?? '', PASSWORD_DEFAULT), $dados['phone'] ?? '']);
        $_SESSION['id_usuario'] = $bd->lastInsertId();
        $_SESSION['nome_usuario'] = $dados['name'] ?? '';
        echo json_encode(['success' => true, 'user' => ['id' => $_SESSION['id_usuario'], 'name' => $dados['name'] ?? '', 'email' => $dados['email'] ?? '']]);
    } elseif ($acao === 'services') {
        $consulta = $bd->query('SELECT id, nome as name, descricao as description, preco as price, duracao as duration FROM servicos ORDER BY name');
        echo json_encode(['success' => true, 'services' => $consulta->fetchAll(PDO::FETCH_ASSOC)]);
    } elseif ($acao === 'employees') {
        $consulta = $bd->query('SELECT id, nome as name, especialidade as specialty FROM funcionarios ORDER BY nome');
        echo json_encode(['success' => true, 'employees' => $consulta->fetchAll(PDO::FETCH_ASSOC)]);
    } elseif ($acao === 'create_appointment') {
        if (!isset($_SESSION['id_usuario'])) {
            http_response_code(401);
            echo json_encode(['error' => 'Não autenticado']);
        } else {
            $serviceId = (int)($dados['service_id'] ?? 0);
            $employeeId = (int)($dados['employee_id'] ?? 0);
            $appointmentDate = trim((string)($dados['appointment_date'] ?? ''));
            if (!$serviceId || !$employeeId || $appointmentDate === '') {
                http_response_code(400);
                echo json_encode(['error' => 'Selecione um serviço, um funcionário e uma data válida']);
                exit;
            }

            $consultaConflito = $bd->prepare('SELECT id FROM agendamentos WHERE id_servico = ? AND data_agendamento = ?');
            $consultaConflito->execute([$serviceId, $appointmentDate]);
            if ($consultaConflito->fetch()) {
                http_response_code(409);
                echo json_encode(['error' => 'Este serviço já está agendado para a data e horário escolhidos.']);
                exit;
            }

            $paymentMethod = trim((string)($dados['payment_method'] ?? 'pix'));
            $pagamentoConfirmado = $paymentMethod !== '' ? 1 : 0;
            $status = $pagamentoConfirmado ? 'pago' : 'confirmado';
            $statusPagamento = $pagamentoConfirmado ? 'recebido' : 'pendente';

            $consulta = $bd->prepare('INSERT INTO agendamentos (id_usuario, id_servico, id_funcionario, data_agendamento, observacoes, metodo_pagamento, status_pagamento, pagamento_confirmado, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $consulta->execute([$_SESSION['id_usuario'], $serviceId, $employeeId, $appointmentDate, $dados['notes'] ?? '', $paymentMethod, $statusPagamento, $pagamentoConfirmado, $status]);
            echo json_encode(['success' => true, 'message' => 'Agendamento criado com sucesso', 'payment_received' => (bool)$pagamentoConfirmado, 'payment_method' => $paymentMethod]);
        }
    } elseif ($acao === 'appointments') {
        if (!isset($_SESSION['id_usuario'])) {
            http_response_code(401);
            echo json_encode(['error' => 'Não autenticado']);
        } else {
            $consulta = $bd->prepare('SELECT a.id, a.data_agendamento as appointment_date, a.status, a.observacoes as notes, a.metodo_pagamento as payment_method, a.status_pagamento as payment_status, a.pagamento_confirmado as payment_received, s.nome as service_name, s.preco as price, s.duracao as duration, f.nome as employee_name FROM agendamentos a JOIN servicos s ON a.id_servico = s.id LEFT JOIN funcionarios f ON a.id_funcionario = f.id WHERE a.id_usuario = ? ORDER BY a.data_agendamento DESC');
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
