-- Fix tasks table charset to support emoji and Chinese characters
ALTER TABLE tasks CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE tasks MODIFY name VARCHAR(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL;
ALTER TABLE tasks MODIFY icon VARCHAR(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '📋';
ALTER TABLE tasks MODIFY `desc` TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL;
ALTER TABLE tasks MODIFY estimated_time VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '10分钟';
ALTER TABLE tasks MODIFY steps TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE tasks MODIFY tips TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE tasks MODIFY requirements TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Delete the corrupted test task
DELETE FROM tasks WHERE name LIKE '%◆%' OR name LIKE '%?%';
