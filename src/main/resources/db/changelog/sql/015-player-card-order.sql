--liquibase formatted sql

--changeset abccard:015-player-card-order
-- RANDOM: korten slumpas (som tidigare). SORTED: korten visas i bokstavsordning efter ordet.
alter table player
    add column card_order varchar(10) not null default 'RANDOM' check (card_order in ('RANDOM', 'SORTED'));
