-- Estrutura de Banco de Dados: ERP de Gestão Financeira Pessoal
-- Dialeto: MySQL

CREATE DATABASE IF NOT EXISTS erp_pessoal;
USE erp_pessoal;

-- Tabela: Conta Master (ex: Custos Fixos, Lazer, Moradia)
CREATE TABLE conta (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(20) NOT NULL UNIQUE COMMENT 'Ex: 1, 2, 3',
    nome VARCHAR(100) NOT NULL,
    tipo ENUM('RECEITA', 'DESPESA') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela: Subconta (Hierarquia de categorias. Ex: Internet, Aluguel)
CREATE TABLE subconta (
    id INT AUTO_INCREMENT PRIMARY KEY,
    conta_id INT NOT NULL,
    codigo VARCHAR(20) NOT NULL UNIQUE COMMENT 'Ex: 1.1, 1.2',
    nome VARCHAR(100) NOT NULL,
    status_ativo BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (conta_id) REFERENCES conta(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela: Orçamento (Metas de gastos/entradas planejadas)
CREATE TABLE orcamento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    subconta_id INT NOT NULL,
    mes INT NOT NULL,
    ano INT NOT NULL,
    valor_planejado DECIMAL(12, 2) NOT NULL,
    UNIQUE KEY uni_orcamento_mes_ano (subconta_id, mes, ano),
    FOREIGN KEY (subconta_id) REFERENCES subconta(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela: Transação (Fluxo de Caixa Real e Projetado)
CREATE TABLE transacao (
    id INT AUTO_INCREMENT PRIMARY KEY,
    subconta_id INT NOT NULL,
    tipo_transacao ENUM('ENTRADA', 'SAIDA') NOT NULL,
    data_competencia DATE NOT NULL COMMENT 'O mês no qual a despesa pertence',
    data_vencimento DATE NOT NULL COMMENT 'Data limite para pagamento',
    data_pagamento DATE NULL COMMENT 'Se Nulo, é uma despesa projetada e não efetivada',
    valor DECIMAL(12, 2) NOT NULL,
    descricao VARCHAR(255),
    status ENUM('EFETIVADA', 'PROJETADA', 'ATRASADA', 'CANCELADA') NOT NULL,
    is_recorrente BOOLEAN DEFAULT FALSE,
    parcela_atual INT DEFAULT 1,
    total_parcelas INT DEFAULT 1,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (subconta_id) REFERENCES subconta(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Módulo Contas preparado para futura importação (ver documentação)
-- Fluxo será: Lançamento CSV -> Table transacao. Data_pagamento em null gerará status 'PROJETADA'.
