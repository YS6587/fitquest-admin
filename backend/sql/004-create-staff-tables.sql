-- FitQuest Admin Backend - Staff Management Tables
-- Created: 2025-01-20
-- Description: Create staff and staff_schedules tables

-- Drop tables if they exist (for development only)
DROP TABLE IF EXISTS `staff_schedules`;
DROP TABLE IF EXISTS `staff`;

-- Create staff table
CREATE TABLE `staff` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL COMMENT 'Staff name',
  `phone` VARCHAR(20) DEFAULT NULL COMMENT 'Phone number',
  `gender` ENUM('male', 'female', 'other') DEFAULT NULL COMMENT 'Gender',
  `birthday` DATE DEFAULT NULL COMMENT 'Birthday',
  `position` VARCHAR(50) NOT NULL COMMENT 'Position: coach, reception, etc.',
  `hire_date` DATE NOT NULL COMMENT 'Hire date',
  `status` ENUM('active', 'resigned') NOT NULL DEFAULT 'active' COMMENT 'Staff status',
  `user_id` INT DEFAULT NULL COMMENT 'Foreign key to users (for login)',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_phone` (`phone`),
  INDEX `idx_position` (`position`),
  INDEX `idx_status` (`status`),
  INDEX `idx_user_id` (`user_id`),
  CONSTRAINT `fk_staff_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Gym staff';

-- Create staff_schedules table
CREATE TABLE `staff_schedules` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `staff_id` INT NOT NULL COMMENT 'Foreign key to staff',
  `work_date` DATE NOT NULL COMMENT 'Work date',
  `start_time` TIME NOT NULL COMMENT 'Start time',
  `end_time` TIME NOT NULL COMMENT 'End time',
  `status` ENUM('scheduled', 'completed', 'cancelled') NOT NULL DEFAULT 'scheduled' COMMENT 'Schedule status',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_staff_id` (`staff_id`),
  INDEX `idx_work_date` (`work_date`),
  INDEX `idx_status` (`status`),
  UNIQUE KEY `uk_staff_date` (`staff_id`, `work_date`),
  CONSTRAINT `fk_staff_schedules_staff_id` FOREIGN KEY (`staff_id`) REFERENCES `staff` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Staff work schedules';

-- Insert default staff data
INSERT INTO `staff` (`name`, `phone`, `gender`, `position`, `hire_date`, `status`) VALUES
  ('教练A', '13800000001', 'male', 'coach', '2024-01-15', 'active'),
  ('教练B', '13800000002', 'female', 'coach', '2024-03-01', 'active'),
  ('前台A', '13800000003', 'female', 'reception', '2024-02-01', 'active');
