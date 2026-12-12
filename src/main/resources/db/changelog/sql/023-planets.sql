--liquibase formatted sql

--changeset abccard:023-category-planets
insert into category (code, name_sv, name_en, sort_order, icon)
values ('PLANETS', 'Planeter', 'Planets', 125, '🪐');

--changeset abccard:023-planet-cards
-- Solsystemets åtta planeter i ordning från solen. Jorden och Saturnus har emojis (🌍, 🪐); övriga har egna, enkla
-- bilder som SVG i en data-URI (ryms i card.image, högst 500 tecken). Nivå efter ordets längd.
-- MERKURIUS / MERCURY
insert into card (image, category_id) values ('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><clipPath id="c"><circle cx="50" cy="50" r="40"/></clipPath><g clip-path="url(%23c)"><rect width="100" height="100" fill="%23a3a09b"/><circle cx="60" cy="56" r="9" fill="%2385827d"/><circle cx="40" cy="66" r="5" fill="%2385827d"/><circle cx="66" cy="32" r="4" fill="%2385827d"/><circle cx="36" cy="34" r="16" fill="%23fff" opacity=".22"/></g></svg>', (select id from category where code = 'PLANETS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'MERKURIUS'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'MERCURY');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 5);
-- VENUS / VENUS
insert into card (image, category_id) values ('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><clipPath id="c"><circle cx="50" cy="50" r="40"/></clipPath><g clip-path="url(%23c)"><rect width="100" height="100" fill="%23e9c97f"/><path d="M0 44q50-14 100 0M0 62q50 10 100 0" stroke="%23f6e2b0" stroke-width="6" fill="none"/><circle cx="36" cy="34" r="16" fill="%23fff" opacity=".22"/></g></svg>', (select id from category where code = 'PLANETS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'VENUS'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'VENUS');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2), (currval(pg_get_serial_sequence('card', 'id')), 3);
-- JORDEN / EARTH
insert into card (image, category_id) values ('🌍', (select id from category where code = 'PLANETS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'JORDEN'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'EARTH');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3), (currval(pg_get_serial_sequence('card', 'id')), 4);
-- MARS / MARS
insert into card (image, category_id) values ('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><clipPath id="c"><circle cx="50" cy="50" r="40"/></clipPath><g clip-path="url(%23c)"><rect width="100" height="100" fill="%23c8532a"/><ellipse cx="40" cy="58" rx="14" ry="8" fill="%239e3a1b"/><ellipse cx="66" cy="42" rx="8" ry="5" fill="%239e3a1b"/><ellipse cx="50" cy="13" rx="16" ry="5" fill="%23fff"/><circle cx="36" cy="34" r="16" fill="%23fff" opacity=".22"/></g></svg>', (select id from category where code = 'PLANETS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'MARS'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'MARS');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2), (currval(pg_get_serial_sequence('card', 'id')), 3);
-- JUPITER / JUPITER
insert into card (image, category_id) values ('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><clipPath id="c"><circle cx="50" cy="50" r="40"/></clipPath><g clip-path="url(%23c)"><rect width="100" height="100" fill="%23e3c9a1"/><path d="M0 34h100M0 48h100M0 63h100" stroke="%23b9875a" stroke-width="7"/><ellipse cx="62" cy="57" rx="9" ry="5" fill="%23c4482f"/><circle cx="36" cy="34" r="16" fill="%23fff" opacity=".22"/></g></svg>', (select id from category where code = 'PLANETS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'JUPITER'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'JUPITER');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 4), (currval(pg_get_serial_sequence('card', 'id')), 5);
-- SATURNUS / SATURN
insert into card (image, category_id) values ('🪐', (select id from category where code = 'PLANETS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'SATURNUS'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'SATURN');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 4), (currval(pg_get_serial_sequence('card', 'id')), 5);
-- URANUS / URANUS
insert into card (image, category_id) values ('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><clipPath id="c"><circle cx="50" cy="50" r="40"/></clipPath><g clip-path="url(%23c)"><rect width="100" height="100" fill="%238fdbe3"/><path d="M0 50h100" stroke="%23b8ecf1" stroke-width="10"/><circle cx="36" cy="34" r="16" fill="%23fff" opacity=".22"/></g></svg>', (select id from category where code = 'PLANETS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'URANUS'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'URANUS');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3), (currval(pg_get_serial_sequence('card', 'id')), 4);
-- NEPTUNUS / NEPTUNE
insert into card (image, category_id) values ('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><clipPath id="c"><circle cx="50" cy="50" r="40"/></clipPath><g clip-path="url(%23c)"><rect width="100" height="100" fill="%233d64d4"/><path d="M0 42q50-10 100 0" stroke="%236f8fe6" stroke-width="5" fill="none"/><ellipse cx="38" cy="60" rx="9" ry="5" fill="%23243f9a"/><circle cx="36" cy="34" r="16" fill="%23fff" opacity=".22"/></g></svg>', (select id from category where code = 'PLANETS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'NEPTUNUS'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'NEPTUNE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 4), (currval(pg_get_serial_sequence('card', 'id')), 5);
