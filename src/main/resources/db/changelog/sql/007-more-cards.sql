--liquibase formatted sql

--changeset abccard:007-more-cards
-- Fler kort så att grönsaker, hemföremål, maskiner och leksaker inte är tomma.
-- Familj och Kompisar fylls med egna kort och foton via kortadministrationen.
insert into card (level, image, category_id) values (2, '🥕', (select id from category where code = 'VEGETABLES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'MOROT'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'CARROT');
insert into card (level, image, category_id) values (2, '🌽', (select id from category where code = 'VEGETABLES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'MAJS'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'CORN');
insert into card (level, image, category_id) values (3, '🍅', (select id from category where code = 'VEGETABLES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'TOMAT'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'TOMATO');
insert into card (level, image, category_id) values (3, '🥒', (select id from category where code = 'VEGETABLES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'GURKA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'CUCUMBER');
insert into card (level, image, category_id) values (4, '🥔', (select id from category where code = 'VEGETABLES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'POTATIS'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'POTATO');
insert into card (level, image, category_id) values (5, '🥦', (select id from category where code = 'VEGETABLES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'BROCCOLI'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'BROCCOLI');
insert into card (level, image, category_id) values (2, '🥄', (select id from category where code = 'HOUSEHOLD'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'SKED'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'SPOON');
insert into card (level, image, category_id) values (2, '☕', (select id from category where code = 'HOUSEHOLD'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'KOPP'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'CUP');
insert into card (level, image, category_id) values (2, '🪑', (select id from category where code = 'HOUSEHOLD'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'STOL'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'CHAIR');
insert into card (level, image, category_id) values (2, '🛏️', (select id from category where code = 'HOUSEHOLD'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'SÄNG'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'BED');
insert into card (level, image, category_id) values (3, '🕰️', (select id from category where code = 'HOUSEHOLD'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'KLOCKA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'CLOCK');
insert into card (level, image, category_id) values (3, '🤖', (select id from category where code = 'MACHINES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ROBOT'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'ROBOT');
insert into card (level, image, category_id) values (3, '💻', (select id from category where code = 'MACHINES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'DATOR'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'COMPUTER');
insert into card (level, image, category_id) values (4, '🚜', (select id from category where code = 'MACHINES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'TRAKTOR'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'TRACTOR');
insert into card (level, image, category_id) values (4, '📱', (select id from category where code = 'MACHINES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'TELEFON'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'PHONE');
insert into card (level, image, category_id) values (1, '🧀', (select id from category where code = 'FOOD'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'OST'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'CHEESE');
insert into card (level, image, category_id) values (3, '🥛', (select id from category where code = 'FOOD'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'MJÖLK'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'MILK');
insert into card (level, image, category_id) values (3, '🍕', (select id from category where code = 'FOOD'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'PIZZA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'PIZZA');
insert into card (level, image, category_id) values (3, '🪀', (select id from category where code = 'TOYS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'JOJO'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'YOYO');
insert into card (level, image, category_id) values (4, '🧩', (select id from category where code = 'TOYS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'PUSSEL'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'PUZZLE');
