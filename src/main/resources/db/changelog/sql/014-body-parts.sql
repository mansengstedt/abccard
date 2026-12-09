--liquibase formatted sql

--changeset abccard:014-category-body-parts
insert into category (code, name_sv, name_en, sort_order, icon)
values ('BODY_PARTS', 'Kroppsdelar', 'Body parts', 115, '🖐️');

--changeset abccard:014-body-part-cards
-- Kroppsdelar, nivå 1 och 2; huvud, tunga, ben, arm och hals nivå 3.
insert into card (image, category_id) values ('👁️', (select id from category where code = 'BODY_PARTS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ÖGA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'EYE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('👄', (select id from category where code = 'BODY_PARTS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'MUN'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'MOUTH');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('👃', (select id from category where code = 'BODY_PARTS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'NÄSA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'NOSE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('👂', (select id from category where code = 'BODY_PARTS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ÖRA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'EAR');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('✋', (select id from category where code = 'BODY_PARTS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'HAND'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'HAND');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🦶', (select id from category where code = 'BODY_PARTS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'FOT'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'FOOT');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🧑', (select id from category where code = 'BODY_PARTS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'HUVUD'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'HEAD');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3);
insert into card (image, category_id) values ('👅', (select id from category where code = 'BODY_PARTS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'TUNGA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'TONGUE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3);
insert into card (image, category_id) values ('🦵', (select id from category where code = 'BODY_PARTS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'BEN'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'LEG');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3);
insert into card (image, category_id) values ('💪', (select id from category where code = 'BODY_PARTS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ARM'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'ARM');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3);
insert into card (image, category_id) values ('🧣', (select id from category where code = 'BODY_PARTS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'HALS'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'NECK');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3);
