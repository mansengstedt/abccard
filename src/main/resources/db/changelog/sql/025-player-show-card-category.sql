--liquibase formatted sql

--changeset abccard:025-player-show-card-category
-- Visa kortets kategori (symbol) uppe i vänstra hörnet på kortet. Barnet/en vuxen slår av och på med ett långt tryck där.
alter table player
    add column show_card_category boolean not null default true;
