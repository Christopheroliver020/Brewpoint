-- Repair installations where User.role was created with an empty or outdated
-- enum. Add all known values first, normalize invalid/blank values, then
-- restore the enum expected by schema.prisma.
ALTER TABLE `User`
  MODIFY `role` ENUM('', 'ADMIN', 'USER') NOT NULL DEFAULT 'USER';

UPDATE `User` SET `role` = 'USER' WHERE `role` = '';

ALTER TABLE `User`
  MODIFY `role` ENUM('ADMIN', 'USER') NOT NULL DEFAULT 'USER';
