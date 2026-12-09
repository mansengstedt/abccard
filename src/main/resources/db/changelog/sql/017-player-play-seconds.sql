--liquibase formatted sql

--changeset abccard:017-player-play-seconds
-- Uppspelning (▶): sekunder som kortet visas innan det vänds, och sekunder som baksidan visas.
alter table player
    add column play_front_seconds integer not null default 3 check (play_front_seconds between 1 and 30),
    add column play_back_seconds  integer not null default 2 check (play_back_seconds between 1 and 30);
