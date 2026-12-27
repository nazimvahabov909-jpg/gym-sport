-- Black-and-white redraws of three logos whose only originals were blurry
-- 150px pictures. A logo the admin has replaced since is left alone.

UPDATE `Brand` SET `logo` = '/media/brands/ferro-mono.png'
WHERE `logo` IN ('/media/brands/ferro.jpg', '/media/brands/ferro-trim.png');
UPDATE `Brand` SET `logo` = '/media/brands/volksgym-mono.png'
WHERE `logo` IN ('/media/brands/volksgym.jpg', '/media/brands/volksgym-trim.png');
UPDATE `Brand` SET `logo` = '/media/brands/mbh-fitness-mono.png'
WHERE `logo` IN ('/media/brands/mbh-fitness.jpg', '/media/brands/mbh-fitness-trim.png');
