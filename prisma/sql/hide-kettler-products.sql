-- Kettler products leave the catalogue together with the brand. They are
-- switched off, not deleted, and the date guard makes this run once: whatever
-- admin switches back on later stays on.

UPDATE `Product` SET `isActive` = false, `updatedAt` = UTC_TIMESTAMP(3)
WHERE `brandId` IN (SELECT `id` FROM `Brand` WHERE `slug` = 'kettler')
  AND `updatedAt` < '2026-12-27 18:18:00';

UPDATE `PageTranslation` SET `content` = REPLACE(`content`, ', MBH Fitness и Kettler', ' и MBH Fitness') WHERE `locale` = 'ru';
UPDATE `PageTranslation` SET `content` = REPLACE(`content`, ', MBH Fitness va Kettler', ' va MBH Fitness') WHERE `locale` = 'uz';
UPDATE `PageTranslation` SET `content` = REPLACE(`content`, ', MBH Fitness and Kettler', ' and MBH Fitness') WHERE `locale` = 'en';

-- Jump ropes and weights were all Kettler, so the accessories text drops them.
-- Only the original wording is touched; a text edited in admin stays.
UPDATE `CategoryTranslation` SET `description` = 'Коврики, мячи, эспандеры и тренажёры для пресса для тренировок дома.' WHERE `locale` = 'ru' AND `description` = 'Коврики, мячи, эспандеры, скакалки и утяжелители для тренировок дома.';
UPDATE `CategoryTranslation` SET `metaDescription` = 'Коврики, мячи, эспандеры и тренажёры для пресса для тренировок дома.' WHERE `locale` = 'ru' AND `metaDescription` = 'Коврики, мячи, эспандеры, скакалки и утяжелители для тренировок дома.';
UPDATE `CategoryTranslation` SET `description` = 'Uyda mashq qilish uchun gilamchalar, to‘plar, espanderlar va press trenajyorlari.' WHERE `locale` = 'uz' AND `description` = 'Uyda mashq qilish uchun gilamchalar, to‘plar, espanderlar, arg‘amchi va og‘irliklar.';
UPDATE `CategoryTranslation` SET `metaDescription` = 'Uyda mashq qilish uchun gilamchalar, to‘plar, espanderlar va press trenajyorlari.' WHERE `locale` = 'uz' AND `metaDescription` = 'Uyda mashq qilish uchun gilamchalar, to‘plar, espanderlar, arg‘amchi va og‘irliklar.';
UPDATE `CategoryTranslation` SET `description` = 'Mats, balls, expanders and ab trainers for training at home.' WHERE `locale` = 'en' AND `description` = 'Mats, balls, expanders, jump ropes and weights for training at home.';
UPDATE `CategoryTranslation` SET `metaDescription` = 'Mats, balls, expanders and ab trainers for training at home.' WHERE `locale` = 'en' AND `metaDescription` = 'Mats, balls, expanders, jump ropes and weights for training at home.';
