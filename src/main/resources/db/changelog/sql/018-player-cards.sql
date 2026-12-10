--liquibase formatted sql

--changeset abccard:018-category-players
-- Speldeltagare: ett kort per barn med barnets namn och foto. Korten skapas, ändras och tas bort i takt
-- med spelarna (se PlayerCardService) och sorteras först bland kategorierna.
insert into category (code, name_sv, name_en, sort_order, icon)
values ('PLAYERS', 'Speldeltagare', 'Players', 5, '🧒');

--changeset abccard:018-card-player
-- Kortets spelare, om kortet är ett spelarkort. Tas spelaren bort försvinner kortet (och dess ord, nivåer).
alter table card
    add column player_id bigint unique references player (id) on delete cascade;

--changeset abccard:018-cards-for-existing-players
-- Kort för befintliga barn (administratörer får inget kort): namnet på båda språken, alla nivåer 1-5.
insert into card (image, category_id, player_id, photo_updated_at)
select coalesce(nullif(p.avatar, ''), '🙂'),
       (select id from category where code = 'PLAYERS'),
       p.id,
       case when p.photo is not null then now() end
from player p
where p.role = 'PLAYER';

insert into card_text (card_id, language, word)
select c.id, l.language, upper(p.name)
from card c
         join player p on p.id = c.player_id
         cross join (values ('sv'), ('en')) as l(language);

insert into card_level (card_id, level)
select c.id, g.level
from card c
         cross join generate_series(1, 5) as g(level)
where c.player_id is not null;
