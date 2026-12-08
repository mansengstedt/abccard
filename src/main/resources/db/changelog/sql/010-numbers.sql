--liquibase formatted sql

--changeset abccard:010-category-numbers
insert into category (code, name_sv, name_en, sort_order, icon)
values ('NUMBERS', 'Siffror', 'Numbers', 95, '🔢');

--changeset abccard:010-number-cards
-- Talen 0-10. Ord med tre bokstäver ingår i nivå 1 och 2, ord med fyra bokstäver i nivå 2.
insert into card (image, category_id) values ('0️⃣', (select id from category where code = 'NUMBERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'NOLL'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'ZERO');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('1️⃣', (select id from category where code = 'NUMBERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ETT'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'ONE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('2️⃣', (select id from category where code = 'NUMBERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'TVÅ'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'TWO');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('3️⃣', (select id from category where code = 'NUMBERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'TRE'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'THREE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('4️⃣', (select id from category where code = 'NUMBERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'FYRA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'FOUR');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('5️⃣', (select id from category where code = 'NUMBERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'FEM'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'FIVE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('6️⃣', (select id from category where code = 'NUMBERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'SEX'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'SIX');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('7️⃣', (select id from category where code = 'NUMBERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'SJU'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'SEVEN');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('8️⃣', (select id from category where code = 'NUMBERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ÅTTA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'EIGHT');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('9️⃣', (select id from category where code = 'NUMBERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'NIO'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'NINE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🔟', (select id from category where code = 'NUMBERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'TIO'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'TEN');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
