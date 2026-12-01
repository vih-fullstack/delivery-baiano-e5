-- db/usuarios.sql - quem entra no Delivery

DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome varchar(80) NOT NULL,
    email varchar(120) NOT NULL UNIQUE,
    telefone varchar(11),
    senha_hash varchar(100) NOT NULL,
    perfil varchar(10) NOT NULL DEFAULT 'cliente'
        CHECK (perfil IN ('cliente', 'cozinha', 'admin')),
    consentimento_lgpd boolean NOT NULL DEFAULT false,
    criado_em timestamp NOT NULL DEFAULT now()
);