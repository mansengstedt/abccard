--liquibase formatted sql

--changeset abccard:024-category-paw-patrol
insert into category (code, name_sv, name_en, sort_order, icon)
values ('PAW_PATROL', 'Paw Patrol', 'Paw Patrol', 127, '🐶');

--changeset abccard:024-paw-patrol-cards
-- Figurerna från Paw Patrol. Det svenska ordet är stavat som det engelska namnet låter på svenska (Skye = SKAJ,
-- Rubble = RUBBEL), eller det svenska namnet i dubbningen (Rospigg, Hönrietta). Engelska = originalnamnet.
-- Bilderna är vanliga emojis för figurens roll eller fordon, inga bilder av figurerna. Nivå efter ordets längd.
-- Ryder, ledaren som kör terrängfordon
insert into card (image, category_id) values ('👦', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'RAJDER'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'RYDER');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2), (currval(pg_get_serial_sequence('card', 'id')), 3);
-- Chase, polis- och spårhund
insert into card (image, category_id) values ('🚓', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'TJEJS'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'CHASE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2), (currval(pg_get_serial_sequence('card', 'id')), 3);
-- Marshall, brandhund och sjukvårdare
insert into card (image, category_id) values ('🚒', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'MARSJALL'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'MARSHALL');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3), (currval(pg_get_serial_sequence('card', 'id')), 4);
-- Skye, flygräddning med helikopter
insert into card (image, category_id) values ('🚁', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'SKAJ'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'SKYE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- Rubble, bygg och schaktning
insert into card (image, category_id) values ('🚜', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'RUBBEL'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'RUBBLE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2), (currval(pg_get_serial_sequence('card', 'id')), 3);
-- Rocky, återvinning och lagning
insert into card (image, category_id) values ('♻️', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'RÅCKI'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'ROCKY');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2), (currval(pg_get_serial_sequence('card', 'id')), 3);
-- Zuma, vattenräddning
insert into card (image, category_id) values ('🚤', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'SOMA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'ZUMA');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- Everest, räddning i snö och fjäll
insert into card (image, category_id) values ('❄️', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'EVEREST'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'EVEREST');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3), (currval(pg_get_serial_sequence('card', 'id')), 4);
-- Tracker, djungelräddning med jeep
insert into card (image, category_id) values ('🛻', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'TRÄCKER'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'TRACKER');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3), (currval(pg_get_serial_sequence('card', 'id')), 4);
-- Liberty, långhårig tax från Äventyrsstaden
insert into card (image, category_id) values ('🌭', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'LIBBERTI'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'LIBERTY');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3), (currval(pg_get_serial_sequence('card', 'id')), 4);
-- Rex, dinosaurieexpert på Dinoön
insert into card (image, category_id) values ('🦖', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'REX'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'REX');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- Ella, en av tvillingarna i Mighty Pups
insert into card (image, category_id) values ('⚡', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ELLA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'ELLA');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- Tuck, den andra tvillingen i Mighty Pups
insert into card (image, category_id) values ('🌟', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'TACK'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'TUCK');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- Al, basset i Big Truck Pups
insert into card (image, category_id) values ('🚚', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ÄLL'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'AL');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- Coral, sjövalpen
insert into card (image, category_id) values ('🐠', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'KORALL'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'CORAL');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2), (currval(pg_get_serial_sequence('card', 'id')), 3);
-- Nano, Junior Patroller
insert into card (image, category_id) values ('🔬', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'NANO'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'NANO');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- Mini, Junior Patroller
insert into card (image, category_id) values ('🐾', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'MINI'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'MINI');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- Tot, Junior Patroller
insert into card (image, category_id) values ('🍼', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'TOTT'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'TOT');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- Borgmästare Rospigg (Mayor Goodway)
insert into card (image, category_id) values ('🎩', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ROSPIGG'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'GOODWAY');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3), (currval(pg_get_serial_sequence('card', 'id')), 4);
-- Hönrietta (Chickaletta), borgmästarens höna
insert into card (image, category_id) values ('🐔', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'HÖNRIETTA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'CHICKALETTA');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 4), (currval(pg_get_serial_sequence('card', 'id')), 5);
-- Borgmästare Överdängare (Mayor Humdinger) med kattgänget
insert into card (image, category_id) values ('😼', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ÖVERDÄNGARE'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'HUMDINGER');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 4), (currval(pg_get_serial_sequence('card', 'id')), 5);
-- Kapten Piggvar (Capn Turbot), marinbiolog och båtkapten
insert into card (image, category_id) values ('⚓', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'PIGGVAR'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'TURBOT');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3), (currval(pg_get_serial_sequence('card', 'id')), 4);
-- Francois Turbot, kusinen
insert into card (image, category_id) values ('📷', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'FRANSOA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'FRANCOIS');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3), (currval(pg_get_serial_sequence('card', 'id')), 4);
-- Valle (Wally), valrossen
insert into card (image, category_id) values ('🦭', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'VALLE'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'WALLY');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2), (currval(pg_get_serial_sequence('card', 'id')), 3);
-- Jake, snowboardåkaren på snöberget
insert into card (image, category_id) values ('🏂', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'DJEJK'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'JAKE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2), (currval(pg_get_serial_sequence('card', 'id')), 3);
-- Katie, djurskötaren
insert into card (image, category_id) values ('🩺', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'KEJTI'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'KATIE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2), (currval(pg_get_serial_sequence('card', 'id')), 3);
-- Smulan (Cali), Katies katt
insert into card (image, category_id) values ('🐱', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'SMULAN'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'CALI');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2), (currval(pg_get_serial_sequence('card', 'id')), 3);
-- Herr Porter
insert into card (image, category_id) values ('🍽️', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'PORTER'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'PORTER');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2), (currval(pg_get_serial_sequence('card', 'id')), 3);
-- Alex Porter
insert into card (image, category_id) values ('🚲', (select id from category where code = 'PAW_PATROL'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ALEX'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'ALEX');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
