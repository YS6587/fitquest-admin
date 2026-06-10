-- FitQuest Admin Backend - Checkin Management Tables
-- Created: 2025-01-20
-- Description: Create checkins table for member check-in management

-- Drop table if it exists (for development only)
DROP TABLE IF EXISTS `checkins`;

-- Create checkins table
CREATE TABLE `checkins` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `member_id` INT NOT NULL COMMENT 'Foreign key to members',
  `checkin_time` DATETIME NOT NULL COMMENT 'Check-in time',
  `checkin_type` ENUM('face', 'qrcode', 'manual') NOT NULL DEFAULT 'manual' COMMENT 'Check-in type: face recognition, QR code, manual',
  `notes` VARCHAR(255) DEFAULT NULL COMMENT 'Check-in notes',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_member_id` (`member_id`),
  INDEX `idx_checkin_time` (`checkin_time`),
  INDEX `idx_checkin_type` (`checkin_type`),
  CONSTRAINT `fk_checkins_member_id` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Member check-ins';

-- Insert sample checkin data
INSERT INTO `checkins` (`member_id`, `checkin_time`, `checkin_type`, `notes`) VALUES
  (1, '2025-01-15 08:30:00', 'face', ' Morning workout'),
  (2, '2025-01-15 09:15:00', 'qrcode', 'Regular check-in'),
  (3, '2025-01-15 10:00:00', 'manual', 'First time visit'),
  (1, '2025-01-16 08:45:00', 'face', 'Morning workout'),
  (2, '2025-01-16 09:30:00', 'qrcode', 'Regular check-in');
