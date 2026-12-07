--liquibase formatted sql

--changeset abccard:004-rewards
insert into reward (image, name_sv, name_en)
values ('🍦', 'Glass', 'Ice cream'),
       ('🎈', 'Ballong', 'Balloon'),
       ('🧸', 'Nalle', 'Teddy bear'),
       ('🎂', 'Tårta', 'Cake'),
       ('🌟', 'Guldstjärna', 'Gold star'),
       ('👑', 'Krona', 'Crown'),
       ('🍭', 'Klubba', 'Lollipop'),
       ('🦄', 'Enhörning', 'Unicorn'),
       ('🏆', 'Pokal', 'Trophy'),
       ('🪁', 'Drake', 'Kite'),
       ('🎁', 'Present', 'Present'),
       ('🐞', 'Nyckelpiga', 'Ladybug');
