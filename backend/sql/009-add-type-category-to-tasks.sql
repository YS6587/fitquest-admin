-- SQL 脚本：为 tasks 表添加 type 和 category 列
-- 用途：修复 taskController.ts 中的列名错误
-- 日期：2026-05-29

-- 1. 添加 type 列（任务类型：daily, weekly, challenge 等）
ALTER TABLE tasks 
ADD COLUMN type VARCHAR(20) DEFAULT 'daily' COMMENT 'Task type: daily, weekly, challenge, etc.' 
AFTER desc;

-- 2. 添加 category 列（任务分类：general, fitness, nutrition 等）
ALTER TABLE tasks 
ADD COLUMN category VARCHAR(20) DEFAULT 'general' COMMENT 'Task category: general, fitness, nutrition, etc.' 
AFTER type;

-- 3. 为 type 和 category 列创建索引（可选，提升查询性能）
CREATE INDEX idx_tasks_type ON tasks(type);
CREATE INDEX idx_tasks_category ON tasks(category);

-- 4. 更新现有数据：为已存在的任务设置默认的 type 和 category
UPDATE tasks SET type = 'daily' WHERE type IS NULL;
UPDATE tasks SET category = 'general' WHERE category IS NULL;

-- 完成
SELECT 'Migration completed successfully' AS result;
