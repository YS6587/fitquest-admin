-- ============================================
-- 010: 添加审核字段到 user_tasks 表
-- ============================================
USE fitness_gamification;

-- 检查并添加 reviewed_by 字段
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'fitness_gamification' AND TABLE_NAME = 'user_tasks' AND COLUMN_NAME = 'reviewed_by');
SET @sql = IF(@col_exists = 0, 'ALTER TABLE user_tasks ADD COLUMN reviewed_by VARCHAR(32) COMMENT "审核人ID（店长）" AFTER verified_by', 'SELECT "reviewed_by 已存在" AS info');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 检查并添加 reviewed_at 字段
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'fitness_gamification' AND TABLE_NAME = 'user_tasks' AND COLUMN_NAME = 'reviewed_at');
SET @sql = IF(@col_exists = 0, 'ALTER TABLE user_tasks ADD COLUMN reviewed_at TIMESTAMP NULL COMMENT "审核时间" AFTER reviewed_by', 'SELECT "reviewed_at 已存在" AS info');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 检查并添加 review_note 字段
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'fitness_gamification' AND TABLE_NAME = 'user_tasks' AND COLUMN_NAME = 'review_note');
SET @sql = IF(@col_exists = 0, 'ALTER TABLE user_tasks ADD COLUMN review_note VARCHAR(500) COMMENT "审核备注/理由" AFTER reviewed_at', 'SELECT "review_note 已存在" AS info');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SELECT '010: user_tasks 审核字段添加完成' AS result;
