-- FitQuest - Add WeChat login support to users table
-- Migration: Add wechat_open_id and wechat_union_id columns
-- Date: 2026-06-01

ALTER TABLE `users`
  ADD COLUMN `wechat_open_id` VARCHAR(128) DEFAULT NULL COMMENT 'WeChat OpenID' AFTER `staff_id`,
  ADD COLUMN `wechat_union_id` VARCHAR(128) DEFAULT NULL COMMENT 'WeChat UnionID' AFTER `wechat_open_id`,
  ADD UNIQUE INDEX `idx_wechat_open_id` (`wechat_open_id`);

-- Also add login_attempts and lock_until columns if not exists (for account lock feature)
ALTER TABLE `users`
  ADD COLUMN `login_attempts` INT NOT NULL DEFAULT 0 COMMENT 'Failed login attempts count' AFTER `last_login_at`,
  ADD COLUMN `lock_until` DATETIME DEFAULT NULL COMMENT 'Account locked until' AFTER `login_attempts`;
