ALTER TABLE transacao
    ADD COLUMN disputa_estorno_id UUID REFERENCES disputa_pix (id_disputa);

UPDATE transacao estorno
SET disputa_estorno_id = disputa.id_disputa
FROM disputa_pix disputa
WHERE disputa.status = 'APROVADA'
  AND estorno.descricao = 'Estorno Pix ref. disputa ' || disputa.id_disputa::text
  AND estorno.id_conta_origem = disputa.id_conta_destino
  AND estorno.id_conta_destino = disputa.id_conta_solicitante
  AND estorno.valor = disputa.valor
  AND estorno.id_transacao <> disputa.id_transacao;
