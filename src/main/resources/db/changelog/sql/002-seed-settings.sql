--liquibase formatted sql

--changeset abccard:002-settings
insert into game_setting (setting_key, setting_value, description)
values ('hint.image.count', '3', 'Antal bilder som visas som ledtråd (inklusive rätt bild)'),
       ('speech.max.distance', '1', 'Max antal bokstäver (Levenshtein-avstånd) som ett talat ord får avvika, t.ex. SON godkänns för SOL'),
       ('reward.default.every', '3', 'Standardvärde: antal rätt svar innan en belöning ges (0 = av)'),
       ('player.max.count', '5', 'Max antal användare');
