--liquibase formatted sql

--changeset abccard:008-player-card-mode
-- TEXT: kortet visar ordet, baksidan bilden. SYMBOL: kortet visar bilden, baksidan ordet.
alter table player
    add column card_mode varchar(10) not null default 'TEXT' check (card_mode in ('TEXT', 'SYMBOL'));
