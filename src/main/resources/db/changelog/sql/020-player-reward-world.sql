--liquibase formatted sql

--changeset abccard:020-player-reward-world
-- Presentvärlden som barnet har valt: trädgård (som tidigare), hav, rymd, slott eller djungel.
alter table player
    add column reward_world varchar(10) not null default 'GARDEN'
        check (reward_world in ('GARDEN', 'SEA', 'SPACE', 'CASTLE', 'JUNGLE'));
