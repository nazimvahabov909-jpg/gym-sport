-- The first four brand logos were 150×150 squares with wide empty margins and
-- came out tiny next to the others. Point them at the trimmed files; a logo
-- the admin has replaced since is left alone.

UPDATE `Brand` SET `logo` = '/media/brands/ferro-trim.png'       WHERE `logo` = '/media/brands/ferro.jpg';
UPDATE `Brand` SET `logo` = '/media/brands/volksgym-trim.png'    WHERE `logo` = '/media/brands/volksgym.jpg';
UPDATE `Brand` SET `logo` = '/media/brands/mbh-fitness-trim.png' WHERE `logo` = '/media/brands/mbh-fitness.jpg';
UPDATE `Brand` SET `logo` = '/media/brands/kettler-trim.png'     WHERE `logo` = '/media/brands/kettler.jpg';
