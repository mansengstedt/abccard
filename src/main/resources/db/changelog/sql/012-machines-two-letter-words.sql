--liquibase formatted sql

--changeset abccard:012-machines-and-two-letter-words
-- Fler maskiner (TV, RADIO, KAMERA, MIKROFON, SKRIVARE) och vanliga ord med två bokstäver för nivå 1.
insert into card (image, category_id) values ('📺', (select id from category where code = 'MACHINES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'TV'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'TV');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('📻', (select id from category where code = 'MACHINES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'RADIO'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'RADIO');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2), (currval(pg_get_serial_sequence('card', 'id')), 3);
insert into card (image, category_id) values ('📷', (select id from category where code = 'MACHINES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'KAMERA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'CAMERA');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3), (currval(pg_get_serial_sequence('card', 'id')), 4);
insert into card (image, category_id) values ('🎤', (select id from category where code = 'MACHINES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'MIKROFON'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'MICROPHONE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 4), (currval(pg_get_serial_sequence('card', 'id')), 5);
insert into card (image, category_id) values ('🖨️', (select id from category where code = 'MACHINES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'SKRIVARE'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'PRINTER');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 4), (currval(pg_get_serial_sequence('card', 'id')), 5);
insert into card (image, category_id) values ('🐝', (select id from category where code = 'ANIMALS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'BI'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'BEE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1);
insert into card (image, category_id) values ('🐂', (select id from category where code = 'ANIMALS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'OX'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'OX');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1);
insert into card (image, category_id) values ('🌳', (select id from category where code = 'NATURE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'EK'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'OAK');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1);
insert into card (image, category_id) values ('🌲', (select id from category where code = 'NATURE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'EN'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'JUNIPER');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1);
insert into card (image, category_id) values ('🍵', (select id from category where code = 'FOOD'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'TE'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'TEA');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1);
insert into card (image, category_id) values ('⌚', (select id from category where code = 'HOUSEHOLD'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'UR'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'WATCH');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1);
insert into card (image, category_id) values ('🦶', (select id from category where code = 'OTHER'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'TÅ'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'TOE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1);
