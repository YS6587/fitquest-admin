-- Task management tables
-- Created for Task Module
-- Database: fitness_gamification_admin

-- Drop table if exists (for re-run safety)
DROP TABLE IF EXISTS tasks;

-- Create tasks table
CREATE TABLE tasks (
  id VARCHAR(32) PRIMARY KEY COMMENT 'Task ID (e.g. T1700000000000)',
  name VARCHAR(100) NOT NULL COMMENT 'Task name',
  icon VARCHAR(10) COMMENT 'Emoji icon',
  `desc` TEXT NOT NULL COMMENT 'Task description',
  difficulty INT DEFAULT 1 COMMENT 'Difficulty: 1=easy, 2=medium, 3=hard, 4=expert',
  xp INT DEFAULT 10 COMMENT 'XP reward',
  coins INT DEFAULT 5 COMMENT 'Coins reward',
  estimated_time VARCHAR(20) DEFAULT '10分钟' COMMENT 'Estimated time to complete',
  steps TEXT COMMENT 'Task steps (JSON array)',
  tips TEXT COMMENT 'Tips (JSON array)',
  requirements TEXT COMMENT 'Requirements (JSON)',
  status ENUM('active', 'inactive') DEFAULT 'active' COMMENT 'Task status',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tasks table';

-- Create index
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_created_at ON tasks(created_at);

-- Insert sample tasks (5 tasks)
INSERT INTO tasks (id, name, icon, `desc`, difficulty, xp, coins, estimated_time, steps, tips, requirements, status) VALUES
('T001', '每日签到', '📅', '每天到店签到，养成良好习惯', 1, 10, 5, '1分钟', '["打开小程序", "点击签到按钮", "完成签到"]', '["建议每天早上签到", "签到可获得额外奖励"]', NULL, 'active'),
('T002', '完成一节私教课', '💪', '完成一节私教课程，提升健身效果', 2, 30, 15, '1小时', '["预约课程", "到店上课", "完成训练", "教练确认"]', '["提前10分钟到店热身", "带好运动装备"]', NULL, 'active'),
('T003', '邀请好友体验', '🤝', '邀请好友到店体验，拓展人脉', 2, 50, 25, '30分钟', '["分享邀请链接", "好友点击链接", "好友到店体验"]', '["可以邀请微信好友", "体验课程免费"]', NULL, 'active'),
('T004', '连续打卡7天', '🔥', '连续7天签到，获得额外奖励', 3, 100, 50, '7天', '["第1天签到", "第2天签到", "第3天签到", "第4天签到", "第5天签到", "第6天签到", "第7天签到"]', '["设置闹钟提醒", "连续签到奖励翻倍"]', NULL, 'active'),
('T005', '完成月度挑战', '🏆', '完成本月所有挑战任务，成为健身达人', 4, 500, 200, '30天', '["完成所有日常任务", "完成所有周常任务", "达成月度目标"]', '["需要坚持和毅力", "可寻求教练指导"]', NULL, 'active');
