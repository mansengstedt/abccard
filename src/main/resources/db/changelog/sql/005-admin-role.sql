--liquibase formatted sql

--changeset abccard:005-player-role
alter table player
    add column role varchar(10) not null default 'PLAYER' check (role in ('PLAYER', 'ADMIN'));
alter table player
    add column password_hash varchar(255);
