UPDATE usuario SET tipo_notificacao = NULL WHERE tipo_notificacao <> 'EMAIL';

ALTER TABLE usuario DROP CONSTRAINT ck_usuario_tipo_notificacao;
ALTER TABLE usuario ADD CONSTRAINT ck_usuario_tipo_notificacao
    CHECK (tipo_notificacao IS NULL OR tipo_notificacao = 'EMAIL');
