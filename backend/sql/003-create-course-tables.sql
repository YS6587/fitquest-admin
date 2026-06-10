-- FitQuest Admin Backend - Course Management Tables
-- Created: 2025-01-20
-- Description: Create course_types, courses, and course_bookings tables

-- Drop tables if they exist (for development only)
DROP TABLE IF EXISTS `course_bookings`;
DROP TABLE IF EXISTS `courses`;
DROP TABLE IF EXISTS `course_types`;

-- Create course_types table
CREATE TABLE `course_types` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL COMMENT 'Course type name: yoga, pilates, etc.',
  `duration_minutes` INT NOT NULL COMMENT 'Course duration in minutes',
  `max_participants` INT NOT NULL DEFAULT 20 COMMENT 'Maximum participants',
  `description` TEXT DEFAULT NULL COMMENT 'Course type description',
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT 'Course type status',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Course types';

-- Create courses table
CREATE TABLE `courses` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `course_type_id` INT NOT NULL COMMENT 'Foreign key to course_types',
  `coach_id` INT NOT NULL COMMENT 'Foreign key to staff (coach)',
  `start_time` DATETIME NOT NULL COMMENT 'Course start time',
  `end_time` DATETIME NOT NULL COMMENT 'Course end time',
  `current_participants` INT NOT NULL DEFAULT 0 COMMENT 'Current number of participants',
  `status` ENUM('scheduled', 'ongoing', 'completed', 'cancelled') NOT NULL DEFAULT 'scheduled' COMMENT 'Course status',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_course_type_id` (`course_type_id`),
  INDEX `idx_coach_id` (`coach_id`),
  INDEX `idx_start_time` (`start_time`),
  INDEX `idx_status` (`status`),
  CONSTRAINT `fk_courses_course_type_id` FOREIGN KEY (`course_type_id`) REFERENCES `course_types` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_courses_coach_id` FOREIGN KEY (`coach_id`) REFERENCES `staff` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Course schedules';

-- Create course_bookings table
CREATE TABLE `course_bookings` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `course_id` INT NOT NULL COMMENT 'Foreign key to courses',
  `member_id` INT NOT NULL COMMENT 'Foreign key to members',
  `booking_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Booking time',
  `status` ENUM('booked', 'cancelled', 'attended') NOT NULL DEFAULT 'booked' COMMENT 'Booking status',
  `checkin_time` DATETIME DEFAULT NULL COMMENT 'Check-in time',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_course_id` (`course_id`),
  INDEX `idx_member_id` (`member_id`),
  INDEX `idx_status` (`status`),
  UNIQUE KEY `uk_course_member` (`course_id`, `member_id`),
  CONSTRAINT `fk_course_bookings_course_id` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_course_bookings_member_id` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Course bookings';

-- Insert default course types
INSERT INTO `course_types` (`name`, `duration_minutes`, `max_participants`, `description`) VALUES
  ('瑜伽', 60, 15, '舒缓瑜伽课程，适合所有级别'),
  ('普拉提', 45, 10, '核心力量训练，塑形效果好'),
  ('动感单车', 45, 20, '高强度有氧课程，燃脂效果好'),
  ('搏击操', 60, 12, '释放压力，提升协调性'),
  ('拉伸放松', 30, 15, '课程后拉伸，缓解肌肉紧张');
