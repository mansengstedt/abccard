--liquibase formatted sql

--changeset abccard:009-category-icon
-- Symbol per kategori, visas i spelet i stället för kategorins namn.
alter table category
    add column icon varchar(32);
update category set icon = '🐾' where code = 'ANIMALS';
update category set icon = '🌳' where code = 'NATURE';
update category set icon = '🍽️' where code = 'FOOD';
update category set icon = '🍎' where code = 'FRUIT';
update category set icon = '🥕' where code = 'VEGETABLES';
update category set icon = '🏠' where code = 'HOUSEHOLD';
update category set icon = '🤖' where code = 'MACHINES';
update category set icon = '🚗' where code = 'VEHICLES';
update category set icon = '🧸' where code = 'TOYS';
update category set icon = '👨‍👩‍👧' where code = 'FAMILY';
update category set icon = '👫' where code = 'FRIENDS';
update category set icon = '✨' where code = 'OTHER';
update category set icon = '🏷️' where icon is null;
alter table category
    alter column icon set not null;

--changeset abccard:009-card-levels
-- Ett kort kan ingå i flera nivåer, t.ex. 1, 2 och 3.
create table card_level
(
    card_id bigint  not null references card (id) on delete cascade,
    level   integer not null check (level between 1 and 5),
    primary key (card_id, level)
);
create index ix_card_level_level on card_level (level);

insert into card_level (card_id, level)
select id, level
from card;

alter table card
    drop column level;
