--liquibase formatted sql

--changeset abccard:016-category-colors
insert into category (code, name_sv, name_en, sort_order, icon)
values ('COLORS', 'Färger', 'Colors', 130, '🎨');

--changeset abccard:016-colors-cards
-- Färger. Korta färgord på nivå 1 och 2, ORANGE (franskt uttal) på nivå 3.
insert into card (image, category_id) values ('🔴', (select id from category where code = 'COLORS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'RÖD'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'RED');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🔵', (select id from category where code = 'COLORS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'BLÅ'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'BLUE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🟡', (select id from category where code = 'COLORS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'GUL'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'YELLOW');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🟢', (select id from category where code = 'COLORS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'GRÖN'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'GREEN');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🟣', (select id from category where code = 'COLORS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'LILA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'PURPLE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('⚪', (select id from category where code = 'COLORS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'VIT'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'WHITE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('⚫', (select id from category where code = 'COLORS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'SVART'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'BLACK');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🟤', (select id from category where code = 'COLORS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'BRUN'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'BROWN');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🩷', (select id from category where code = 'COLORS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ROSA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'PINK');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🟠', (select id from category where code = 'COLORS'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ORANGE'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'ORANGE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3);

--changeset abccard:016-category-clothes
insert into category (code, name_sv, name_en, sort_order, icon)
values ('CLOTHES', 'Kläder', 'Clothes', 140, '👕');

--changeset abccard:016-clothes-cards
-- Kläder, nivå efter ordets längd. HALSDUK saknas eftersom 🧣 redan används för HALS.
insert into card (image, category_id) values ('👟', (select id from category where code = 'CLOTHES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'SKO'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'SHOE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('🧢', (select id from category where code = 'CLOTHES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'KEPS'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'CAP');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 1), (currval(pg_get_serial_sequence('card', 'id')), 2);
insert into card (image, category_id) values ('👕', (select id from category where code = 'CLOTHES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'TRÖJA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'SHIRT');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2), (currval(pg_get_serial_sequence('card', 'id')), 3);
insert into card (image, category_id) values ('👖', (select id from category where code = 'CLOTHES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'BYXOR'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'TROUSERS');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2), (currval(pg_get_serial_sequence('card', 'id')), 3);
insert into card (image, category_id) values ('🧥', (select id from category where code = 'CLOTHES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'JACKA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'JACKET');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2), (currval(pg_get_serial_sequence('card', 'id')), 3);
insert into card (image, category_id) values ('🧤', (select id from category where code = 'CLOTHES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'VANTE'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'MITTEN');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 2), (currval(pg_get_serial_sequence('card', 'id')), 3);
insert into card (image, category_id) values ('🧦', (select id from category where code = 'CLOTHES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'STRUMPA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'SOCK');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3);
insert into card (image, category_id) values ('👢', (select id from category where code = 'CLOTHES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'STÖVEL'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'BOOT');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3);
insert into card (image, category_id) values ('👗', (select id from category where code = 'CLOTHES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'KLÄNNING'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'DRESS');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3), (currval(pg_get_serial_sequence('card', 'id')), 4);

--changeset abccard:016-category-shapes
insert into category (code, name_sv, name_en, sort_order, icon)
values ('SHAPES', 'Former', 'Shapes', 150, '🔷');

--changeset abccard:016-shapes-cards
-- Former. Långa ord, därför nivå 3-5. STJÄRNA finns redan som kort och läggs inte in igen.
insert into card (image, category_id) values ('❤️', (select id from category where code = 'SHAPES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'HJÄRTA'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'HEART');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3), (currval(pg_get_serial_sequence('card', 'id')), 4);
insert into card (image, category_id) values ('🔶', (select id from category where code = 'SHAPES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'ROMB'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'DIAMOND');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 3), (currval(pg_get_serial_sequence('card', 'id')), 4);
insert into card (image, category_id) values ('⭕', (select id from category where code = 'SHAPES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'CIRKEL'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'CIRCLE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 4), (currval(pg_get_serial_sequence('card', 'id')), 5);
insert into card (image, category_id) values ('🟦', (select id from category where code = 'SHAPES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'KVADRAT'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'SQUARE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 4), (currval(pg_get_serial_sequence('card', 'id')), 5);
insert into card (image, category_id) values ('🔺', (select id from category where code = 'SHAPES'));
insert into card_text (card_id, language, word) values (currval(pg_get_serial_sequence('card', 'id')), 'sv', 'TRIANGEL'), (currval(pg_get_serial_sequence('card', 'id')), 'en', 'TRIANGLE');
insert into card_level (card_id, level) values (currval(pg_get_serial_sequence('card', 'id')), 4), (currval(pg_get_serial_sequence('card', 'id')), 5);
