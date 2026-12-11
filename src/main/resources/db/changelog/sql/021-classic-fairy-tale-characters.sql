--liquibase formatted sql

--changeset abccard:021-classic-fairy-tale-cards
-- Tio klassiska sagofigurer i kategorin Sagofigurer. Nivå efter ordets längd och hur ljudenligt det är.
-- Bilderna är vanliga emojis som antyder sagan och krockar inte med andra kort.
insert into card (image, category_id) values ('🪿', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'NILS'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'NILS');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('⛈️', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'RONJA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'RONIA');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🪞', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'SNÖVIT'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'SNOW WHITE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2), (currval(pg_get_serial_sequence('card', 'id')), 3);
insert into card (image, category_id) values ('🪔', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ALADDIN'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'ALADDIN');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3), (currval(pg_get_serial_sequence('card', 'id')), 4);
insert into card (image, category_id) values ('🏘️', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'KARLSSON'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'KARLSSON');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3), (currval(pg_get_serial_sequence('card', 'id')), 4);
insert into card (image, category_id) values ('👠', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ASKUNGEN'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'CINDERELLA');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3), (currval(pg_get_serial_sequence('card', 'id')), 4);
insert into card (image, category_id) values ('🧺', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'RÖDLUVAN'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'RED RIDING HOOD');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3), (currval(pg_get_serial_sequence('card', 'id')), 4);
insert into card (image, category_id) values ('💤', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'TÖRNROSA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'SLEEPING BEAUTY');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 4), (currval(pg_get_serial_sequence('card', 'id')), 5);
insert into card (image, category_id) values ('🪷', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'TUMMELISA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'THUMBELINA');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 4), (currval(pg_get_serial_sequence('card', 'id')), 5);
insert into card (image, category_id) values ('🤥', (select id from category where code = 'FAIRY_TALE'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'PINOCCHIO'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'PINOCCHIO');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 5);
