-- FitQuest Admin Backend - Authentication Tables
-- Created: 2025-01-20
-- Description: Create users, roles, permissions, and role_permissions tables

-- Drop tables if they exist (for development only)
DROP TABLE IF EXISTS `role_permissions`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `roles`;
DROP TABLE IF EXISTS `permissions`;

-- Create roles table
CREATE TABLE `roles` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(50) NOT NULL UNIQUE COMMENT 'Role name: owner, coach, reception',
  `description` VARCHAR(255) DEFAULT NULL COMMENT 'Role description',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='User roles';

-- Create permissions table
CREATE TABLE `permissions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(100) NOT NULL UNIQUE COMMENT 'Permission code: member:create, course:read, etc.',
  `description` VARCHAR(255) DEFAULT NULL COMMENT 'Permission description',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Permissions';

-- Create users table
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(100) NOT NULL UNIQUE COMMENT 'Username (phone or email)',
  `password_hash` VARCHAR(255) NOT NULL COMMENT 'Bcrypt hashed password',
  `role_id` INT NOT NULL COMMENT 'Foreign key to roles table',
  `staff_id` INT DEFAULT NULL COMMENT 'Foreign key to staff table (optional)',
  `last_login_at` DATETIME DEFAULT NULL COMMENT 'Last login timestamp',
  `status` ENUM('active', 'locked') NOT NULL DEFAULT 'active' COMMENT 'User status',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_username` (`username`),
  INDEX `idx_role_id` (`role_id`),
  INDEX `idx_staff_id` (`staff_id`),
  CONSTRAINT `fk_users_role_id` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_users_staff_id` FOREIGN KEY (`staff_id`) REFERENCES `staff` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Backend users for authentication';

-- Create role_permissions table (many-to-many)
CREATE TABLE `role_permissions` (
  `role_id` INT NOT NULL,
  `permission_id` INT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`role_id`, `permission_id`),
  INDEX `idx_permission_id` (`permission_id`),
  CONSTRAINT `fk_role_permissions_role_id` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_role_permissions_permission_id` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Role-Permission mapping';

-- Insert default roles
INSERT INTO `roles` (`name`, `description`) VALUES
  ('owner', '店长 - Full access to all features'),
  ('coach', '教练 - Can view schedules and check-ins'),
  ('reception', '前台 - Can manage members and check-ins');

-- Insert default permissions
INSERT INTO `permissions` (`code`, `description`) VALUES
  -- Dashboard
  ('dashboard:read', 'View dashboard'),

  -- Member management
  ('member:create', 'Create new member'),
  ('member:read', 'View member list and details'),
  ('member:update', 'Update member information'),
  ('member:delete', 'Delete member'),

  -- Course management
  ('course:create', 'Create course schedule'),
  ('course:read', 'View course schedules'),
  ('course:update', 'Update course schedule'),
  ('course:delete', 'Delete/cancel course schedule'),

  -- Staff management
  ('staff:create', 'Create staff record'),
  ('staff:read', 'View staff list'),
  ('staff:update', 'Update staff information'),
  ('staff:delete', 'Delete staff record'),

  -- Check-in management
  ('checkin:create', 'Create check-in record'),
  ('checkin:read', 'View check-in records'),
  ('checkin:update', 'Update check-in record'),

  -- Finance management
  ('finance:create', 'Create income/expense record'),
  ('finance:read', 'View financial records'),
  ('finance:update', 'Update financial record'),
  ('finance:delete', 'Delete financial record'),
  ('finance:report', 'View financial reports'),

  -- Equipment management
  ('equipment:create', 'Create equipment record'),
  ('equipment:read', 'View equipment list'),
  ('equipment:update', 'Update equipment information'),
  ('equipment:delete', 'Delete equipment record'),

  -- Report management
  ('report:read', 'View reports and charts'),

  -- System management
  ('system:settings', 'Manage system settings'),
  ('system:logs', 'View system logs');

-- Assign permissions to roles

-- Owner: all permissions
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT r.id, p.id
FROM `roles` r, `permissions` p
WHERE r.name = 'owner';

-- Coach: limited permissions
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT r.id, p.id
FROM `roles` r, `permissions` p
WHERE r.name = 'coach'
  AND p.code IN (
    'dashboard:read',
    'course:read',
    'checkin:create',
    'checkin:read',
    'checkin:update',
    'report:read'
  );

-- Reception: member and check-in management
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT r.id, p.id
FROM `roles` r, `permissions` p
WHERE r.name = 'reception'
  AND p.code IN (
    'dashboard:read',
    'member:create',
    'member:read',
    'member:update',
    'checkin:create',
    'checkin:read',
    'checkin:update',
    'report:read'
  );

-- Create default admin user (password: admin123)
-- Note: password_hash is generated with bcrypt saltRounds=10
-- In production, change this password immediately
INSERT INTO `users` (`username`, `password_hash`, `role_id`, `status`)
VALUES (
  'admin',
  '$2b$10$YourBcryptHashHere',  -- Placeholder - will be updated by setup script
  1,  -- owner role
  'active'
);
