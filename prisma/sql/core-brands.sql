-- Core Health & Fitness brands for the home-page brand carousel.
--
-- Run once in phpMyAdmin (SQL tab) on the production database. Safe to run
-- again: a brand whose slug already exists is left exactly as the admin has it.
-- Negative sort order puts them ahead of the imported brands (0, 10, 20, 30);
-- reorder or hide any brand later in Admin → Бренды.

INSERT INTO `Brand` (`name`, `slug`, `logo`, `sortOrder`, `isActive`, `createdAt`, `updatedAt`) VALUES
  ('StairMaster', 'stairmaster', '/media/brands/core/stairmaster.png', -70, true, NOW(3), NOW(3)),
  ('Schwinn',     'schwinn',     '/media/brands/core/schwinn.png',     -60, true, NOW(3), NOW(3)),
  ('Nautilus',    'nautilus',    '/media/brands/core/nautilus.png',    -50, true, NOW(3), NOW(3)),
  ('Star Trac',   'star-trac',   '/media/brands/core/star-trac.png',   -40, true, NOW(3), NOW(3)),
  ('Throwdown',   'throwdown',   '/media/brands/core/throwdown.png',   -30, true, NOW(3), NOW(3)),
  ('Wexer',       'wexer',       '/media/brands/core/wexer.png',       -20, true, NOW(3), NOW(3)),
  ('Gym Rax',     'gym-rax',     '/media/brands/core/gymrax.png',      -10, true, NOW(3), NOW(3))
ON DUPLICATE KEY UPDATE `id` = `id`;
