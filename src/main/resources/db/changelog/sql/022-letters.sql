--liquibase formatted sql

--changeset abccard:022-category-letters
-- Bokstäver: en specialkategori för de yngsta (t.ex. 3-åringar). Varje kort är en enda bokstav, och bilden är något
-- som börjar på bokstaven (B = boll). Kategorin ingår inte i "Alla" utan väljs uttryckligen, och ledtrådar för
-- bokstavskort hämtas bara bland bokstavskorten (olika bokstäver, alltså olika begynnelsebokstäver).
insert into category (code, name_sv, name_en, sort_order, icon)
values ('LETTERS', 'Bokstäver', 'Letters', 4, '🔤');

--changeset abccard:022-letter-cards
-- En bokstav per kort, nivå 1 och 2. Bilden och ordet den föreställer står i kommentaren.
-- Engelska saknas där det engelska ordet inte börjar på samma bokstav (Y) samt för Å, Ä, Ö.
-- X: röntgenbild (X-RAY på engelska); på svenska finns inget enkelt X-ord med bild för små barn.
-- A: APA / APE
insert into card (image, category_id) values ('🐒', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'A'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'A');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- B: BOLL / BALL
insert into card (image, category_id) values ('⚽', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'B'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'B');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- C: CYKEL / CYCLE
insert into card (image, category_id) values ('🚲', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'C'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'C');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- D: DRAKE / DRAGON
insert into card (image, category_id) values ('🐉', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'D'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'D');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- E: ELEFANT / ELEPHANT
insert into card (image, category_id) values ('🐘', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'E'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'E');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- F: FISK / FISH
insert into card (image, category_id) values ('🐟', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'F'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'F');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- G: GITARR / GUITAR
insert into card (image, category_id) values ('🎸', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'G'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'G');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- H: HUS / HOUSE
insert into card (image, category_id) values ('🏠', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'H'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'H');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- I: IS / ICE
insert into card (image, category_id) values ('🧊', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'I'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'I');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- J: JACKA / JACKET
insert into card (image, category_id) values ('🧥', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'J'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'J');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- K: KÄNGURU / KANGAROO
insert into card (image, category_id) values ('🦘', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'K'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'K');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- L: LEJON / LION
insert into card (image, category_id) values ('🦁', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'L'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'L');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- M: MÅNE / MOON
insert into card (image, category_id) values ('🌙', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'M'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'M');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- N: NÄSA / NOSE
insert into card (image, category_id) values ('👃', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'N'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'N');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- O: OXE / OX
insert into card (image, category_id) values ('🐂', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'O'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'O');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- P: PANDA / PANDA
insert into card (image, category_id) values ('🐼', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'P'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'P');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- Q: QUIZ / QUIZ
insert into card (image, category_id) values ('❓', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'Q'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'Q');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- R: ROS / ROSE
insert into card (image, category_id) values ('🌹', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'R'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'R');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- S: SOL / SUN
insert into card (image, category_id) values ('☀️', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'S'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'S');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- T: TÅG / TRAIN
insert into card (image, category_id) values ('🚂', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'T'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'T');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- U: UFO / UFO
insert into card (image, category_id) values ('🛸', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'U'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'U');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- V: VULKAN / VOLCANO
insert into card (image, category_id) values ('🌋', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'V'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'V');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- W: WOK / WOK
insert into card (image, category_id) values ('🥘', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'W'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'W');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- X: röntgenbild / X-RAY (bilden börjar inte på X på svenska)
insert into card (image, category_id) values ('🩻', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'X'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'X');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- Y: YXA (bara svenska)
insert into card (image, category_id) values ('🪓', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'Y');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- Z: ZEBRA / ZEBRA
insert into card (image, category_id) values ('🦓', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'Z'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'Z');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- Å: ÅSNA (bara svenska)
insert into card (image, category_id) values ('🫏', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'Å');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- Ä: ÄPPLE (bara svenska)
insert into card (image, category_id) values ('🍎', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'Ä');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
-- Ö: ÖRA (bara svenska)
insert into card (image, category_id) values ('👂', (select id from category where code = 'LETTERS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'Ö');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
