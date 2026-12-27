-- Kettler is no longer shown among the brands; its products stay on sale.
-- The date guard makes this run once: if admin switches the brand back on,
-- later builds leave it alone.

UPDATE `Brand` SET `isActive` = false, `updatedAt` = UTC_TIMESTAMP(3)
WHERE `slug` = 'kettler' AND `updatedAt` < '2026-12-27 12:15:00';
