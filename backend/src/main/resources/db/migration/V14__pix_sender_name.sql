ALTER TABLE transacao
    ADD COLUMN nome_remetente VARCHAR(255),
    ALTER COLUMN nome_destinatario TYPE VARCHAR(255);

-- Transações antigas não guardavam o nome do remetente. Recupera o nome
-- atualmente cadastrado; novos envios preservam o nome no momento do Pix.
UPDATE transacao AS transacao
SET nome_remetente = usuario.nome
FROM conta_bancaria AS conta
JOIN usuario AS usuario ON usuario.id_usuario = conta.id_usuario
WHERE conta.id_conta_bancaria = transacao.id_conta_origem
  AND transacao.nome_remetente IS NULL;

-- Completa somente destinatários ausentes, sem substituir nomes já registrados.
UPDATE transacao AS transacao
SET nome_destinatario = usuario.nome
FROM conta_bancaria AS conta
JOIN usuario AS usuario ON usuario.id_usuario = conta.id_usuario
WHERE conta.id_conta_bancaria = transacao.id_conta_destino
  AND (transacao.nome_destinatario IS NULL OR BTRIM(transacao.nome_destinatario) = '');

-- A chave histórica não pode ser deduzida das chaves atuais do destinatário.
-- Mantém chave_pix e tipo_chave exatamente como foram registrados.
