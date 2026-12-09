--liquibase formatted sql

--changeset abccard:013-category-fairy-tale
insert into category (code, name_sv, name_en, sort_order, icon)
values ('FAIRY_TALE', 'Sagofigurer', 'Story characters', 120, '🧚');

--changeset abccard:013-fairy-tale-cards
-- Sagofigurer, nivå 1 och 2. Bilden är en neutral symbol; administratören kan ladda upp ett eget foto.
insert into card (image, category_id) values ('👧', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'PIPPI'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'PIPPI');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🐭', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'KLAS'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'KLAS');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🦛', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'MUMIN'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'MOOMIN');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🐻', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'BAMSE'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'BAMSE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('👦', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ALFONS'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'ALFIE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🧢', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'EMIL'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'EMIL');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('👴', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'PETTSON'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'PETTSON');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🐱', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'FINDUS'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'FINDUS');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🐈', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'PELLE'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'PETER');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🐭', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'MUSSE'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'MICKEY');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🦆', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'KALLE'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'DONALD');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🌴', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'MOWGLI'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'MOWGLI');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🐻', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'BALOO'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'BALOO');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🛶', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'VAIANA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'MOANA');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🧜‍♀️', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ARIEL'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'ARIEL');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🦋', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'MIRABEL'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'MIRABEL');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('❄️', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ELSA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'ELSA');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('⛄', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'OLOF'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'OLAF');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🍯', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'NALLE'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'POOH');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
