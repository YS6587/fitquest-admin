-- FitQuest Admin Backend - Member Management Tables
-- Created: 2025-01-20
-- Description: Create members, member_card_types, and transactions tables

-- Drop tables if they exist (for development only)
DROP TABLE IF EXISTS `transactions`;
DROP TABLE IF EXISTS `members`;
DROP TABLE IF EXISTS `member_card_types`;

-- Create member_card_types table
CREATE TABLE `member_card_types` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL COMMENT 'Card type name: monthly, quarterly, yearly',
  `duration_days` INT NOT NULL COMMENT 'Validity period in days',
  `price` DECIMAL(10, 2) NOT NULL COMMENT 'Card price',
  `description` TEXT DEFAULT NULL COMMENT 'Card description',
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT 'Card type status',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Member card types';

-- Create members table
CREATE TABLE `members` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL COMMENT 'Member name',
  `phone` VARCHAR(20) NOT NULL COMMENT 'Phone number',
  `gender` ENUM('male', 'female', 'other') DEFAULT NULL COMMENT 'Gender',
  `birthday` DATE DEFAULT NULL COMMENT 'Birthday',
  `address` VARCHAR(255) DEFAULT NULL COMMENT 'Address',
  `member_card_type_id` INT DEFAULT NULL COMMENT 'Foreign key to member_card_types',
  `card_expire_date` DATE DEFAULT NULL COMMENT 'Card expiration date',
  `status` ENUM('active', 'expired', 'frozen') NOT NULL DEFAULT 'active' COMMENT 'Member status',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_phone` (`phone`),
  INDEX `idx_name` (`name`),
  INDEX `idx_status` (`status`),
  INDEX `idx_card_type_id` (`member_card_type_id`),
  INDEX `idx_card_expire_date` (`card_expire_date`),
  CONSTRAINT `fk_members_card_type_id` FOREIGN KEY (`member_card_type_id`) REFERENCES `member_card_types` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Gym members';

-- Create transactions table
CREATE TABLE `transactions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `member_id` INT NOT NULL COMMENT 'Foreign key to members',
  `type` ENUM('income', 'expense') NOT NULL COMMENT 'Transaction type',
  `amount` DECIMAL(10, 2) NOT NULL COMMENT 'Transaction amount',
  `payment_method` VARCHAR(50) DEFAULT NULL COMMENT 'Payment method: cash, card, wechat, alipay',
  `description` VARCHAR(255) DEFAULT NULL COMMENT 'Transaction description',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_member_id` (`member_id`),
  INDEX `idx_type` (`type`),
  INDEX `idx_created_at` (`created_at`),
  CONSTRAINT `fk_transactions_member_id` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Member transactions';

-- Insert default member card types
INSERT INTO `member_card_types` (`name`, `duration_days`, `price`, `description`) VALUES
  ('月卡', 30, 299.00, '有效期30天，适合短期体验'),
  ('季卡', 90, 799.00, '有效期90天，性价比之选'),
  ('年卡', 365, 2599.00, '有效期365天，最划算');

-- Create checkins table (for future use)
CREATE TABLE IF NOT EXISTS `checkins` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `member_id` INT NOT NULL COMMENT 'Foreign key to members',
  `checkin_time` DATETIME NOT NULL COMMENT 'Check-in time',
  `checkout_time` DATETIME DEFAULT NULL COMMENT 'Check-out time',
  `duration_minutes` INT DEFAULT NULL COMMENT 'Duration in minutes',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_member_id` (`member_id`),
  INDEX `idx_checkin_time` (`checkin_time`),
  CONSTRAINT `fk_checkins_member_id` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Member check-ins';

-- Create courses table (for future use)
CREATE TABLE IF NOT EXISTS `courses` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL COMMENT 'Course name',
  `description` TEXT DEFAULT NULL COMMENT 'Course description',
  `instructor_id` INT DEFAULT NULL COMMENT 'Foreign key to staff',
  `max_capacity` INT DEFAULT 20 COMMENT 'Maximum capacity',
  `status` ENUM('active', 'cancelled') NOT NULL DEFAULT 'active',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_instructor_id` (`instructor_id`),
  INDEX `idx_status` (`status`),
  CONSTRAINT `fk_courses_instructor_id` FOREIGN KEY (`instructor_id`) REFERENCES `staff` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Course schedules';
