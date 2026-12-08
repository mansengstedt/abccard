--liquibase formatted sql

--changeset abccard:011-category-flags
insert into category (code, name_sv, name_en, sort_order, icon)
values ('FLAGS', 'Flaggor', 'Flags', 96, '🚩');

--changeset abccard:011-nordic-flag-cards
-- De nordiska ländernas flaggor, nivå 4 och 5.
insert into card (image, category_id) values ('🇸🇪', (select id from category where code = 'FLAGS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'SVERIGE'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'SWEDEN');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 4), (currval(pg_get_serial_sequence('card', 'id')), 5);
insert into card (image, category_id) values ('🇳🇴', (select id from category where code = 'FLAGS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'NORGE'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'NORWAY');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 4), (currval(pg_get_serial_sequence('card', 'id')), 5);
insert into card (image, category_id) values ('🇩🇰', (select id from category where code = 'FLAGS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'DANMARK'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'DENMARK');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 4), (currval(pg_get_serial_sequence('card', 'id')), 5);
insert into card (image, category_id) values ('🇫🇮', (select id from category where code = 'FLAGS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'FINLAND'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'FINLAND');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 4), (currval(pg_get_serial_sequence('card', 'id')), 5);
insert into card (image, category_id) values ('🇮🇸', (select id from category where code = 'FLAGS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ISLAND'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'ICELAND');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 4), (currval(pg_get_serial_sequence('card', 'id')), 5);
