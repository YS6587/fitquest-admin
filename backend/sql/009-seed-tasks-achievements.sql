-- FitQuest 任务和成就种子数据（按 GDD 设计）
-- 角色映射：summoner=召唤师(前台)、trainer=战斗导师(教练)、guardian=基地守护者(店长)
-- 适用角色：all=全员, summoner=前台, trainer=教练, guardian=店长, multiple=多人协作

USE fitness_gamification;

-- ============================================
-- 1. 日常任务（按 GDD 6.2 节）
-- ============================================
DELETE FROM tasks;
INSERT INTO tasks (id, title, description, type, category, difficulty, xp_reward, coin_reward, max_per_day, icon, verification_type, is_active) VALUES

-- 开店准备（GDD 任务001-002）
('task_daily_01', '基地唤醒仪式', '开店：开灯、开空调、开启设备', 'daily', '开店准备', 'easy', 10, 5, 1, '☀️', 'self_report', true),
('task_daily_02', '气候调节仪式', '调整场馆温度至舒适范围', 'daily', '开店准备', 'easy', 10, 5, 1, '🌡️', 'self_report', true),
('task_daily_03', '设备晨检', '检查所有健身设备运行状态，确保安全可用', 'daily', '设备维护', 'easy', 20, 10, 1, '🔧', 'self_report', true),

-- 接待服务（GDD 任务004-005）
('task_daily_04', '召唤冒险者', '邀约顾客到店体验（抖音团购/电话邀约）', 'daily', '邀约', 'medium', 30, 15, 10, '📞', 'call_log', true),
('task_daily_05', '新手引导', '接待到店新顾客，完成信息登记和场馆介绍', 'daily', '接待', 'medium', 40, 20, 5, '👋', 'self_report', true),

-- 训练指导（GDD 任务006-008）
('task_daily_06', '冒险者体检', '为顾客进行体测评估（体脂、围度、体态）', 'daily', '训练', 'hard', 50, 25, 3, '📊', 'self_report', true),
('task_daily_07', '制定冒险计划', '根据体检结果为顾客制定个性化训练计划', 'daily', '训练', 'hard', 50, 25, 3, '📝', 'self_report', true),
('task_daily_08', '战斗训练', '指导顾客完成一次私教课程', 'daily', '训练', 'hard', 60, 30, 5, '🏋️', 'self_report', true),

-- 私教转化（GDD 任务009）
('task_daily_09', '职业引导', '转化体验课顾客购买私教课程', 'daily', '销售', 'expert', 80, 40, 3, '💎', 'customer_confirm', true),

-- 清洁消毒（GDD 任务010）
('task_daily_10', '净化结界', '对器械区域进行清洁消毒', 'daily', '清洁', 'easy', 15, 8, 1, '🧹', 'self_report', true),
('task_daily_11', '更衣室净化', '检查和清洁更衣室、淋浴间', 'daily', '清洁', 'easy', 15, 8, 1, '🚿', 'self_report', true),

-- 设备维护（GDD 任务011）
('task_daily_12', '设备巡检', '巡查所有设备状态，记录异常', 'daily', '设备维护', 'medium', 25, 12, 1, '🔍', 'self_report', true),

-- 打烊准备（GDD 任务012）
('task_daily_13', '基地休整', '关闭设备、断电、锁门等打烊工作', 'daily', '打烊', 'easy', 10, 5, 1, '🌙', 'self_report', true),

-- 会员服务
('task_daily_14', '满意度回访', '对3名会员进行满意度电话回访', 'daily', '服务', 'medium', 30, 15, 3, '📞', 'call_log', true),
('task_daily_15', '会员关怀', '向过生日的会员发送祝福', 'daily', '服务', 'easy', 20, 10, 1, '🎂', 'self_report', true);

-- ============================================
-- 2. 周常任务（GDD 6.3 节）
-- ============================================
INSERT INTO tasks (id, title, description, type, category, difficulty, xp_reward, coin_reward, max_per_day, icon, verification_type, is_active) VALUES

('task_weekly_01', '团队征服计划', '本周团队总邀约到店人数达到目标值', 'weekly', '团队协作', 'hard', 100, 50, 1, '👥', 'manager_approve', true),
('task_weekly_02', '私教转化挑战', '本周私教课程转化率提升20%', 'weekly', '销售', 'expert', 150, 75, 1, '🎯', 'system_calculation', true),
('task_weekly_03', '设备全面体检', '对所有设备进行一次全面维护保养', 'weekly', '设备维护', 'hard', 80, 40, 1, '🔧', 'self_report', true),
('task_weekly_04', '团队训练课', '组织并带领一次团队训练课程', 'weekly', '训练', 'hard', 100, 50, 1, '🏋️', 'self_report', true),
('task_weekly_05', '环境大扫除', '全场深度清洁消毒', 'weekly', '清洁', 'medium', 60, 30, 1, '🧹', 'self_report', true);

-- ============================================
-- 3. 里程碑/一次性任务
-- ============================================
INSERT INTO tasks (id, title, description, type, category, difficulty, xp_reward, coin_reward, max_per_day, icon, verification_type, is_active) VALUES
('task_milestone_01', '新人入职指南', '完成新员工入职培训全部流程', 'milestone', '成长', 'medium', 200, 100, 1, '📋', 'manager_approve', true),
('task_milestone_02', '技能进阶', '将任意一项技能升至满级', 'milestone', '成长', 'hard', 500, 250, 1, '🚀', 'system_record', true),
('task_milestone_03', '团队领袖', '成功组建并带领一支5人团队', 'milestone', '团队', 'expert', 300, 150, 1, '🏆', 'system_record', true);

-- ============================================
-- 4. 成就系统（按 GDD 6.4 节）
-- ============================================
DELETE FROM achievements;
INSERT INTO achievements (id, name, description, icon, condition_type, condition_value, xp_reward, coin_reward, is_active) VALUES

-- 里程碑成就
('ach_001', '初次冒险', '完成第一个任务', '🎖️', 'complete_first_task', 1, 50, 0, true),
('ach_002', '十连斩', '连续完成10个任务不中断', '⚔️', 'consecutive_tasks', 10, 200, 50, true),
('ach_003', '百人斩', '累计完成100个任务', '🏆', 'total_tasks', 100, 500, 100, true),
('ach_004', '千人斩', '累计完成1000个任务', '👑', 'total_tasks', 1000, 2000, 500, true),

-- 登录成就
('ach_005', '初来乍到', '累计登录7天', '⭐', 'login_days', 7, 100, 20, true),
('ach_006', '勤勉之星', '累计登录30天', '🌟', 'login_days', 30, 300, 80, true),
('ach_007', '铁杆勇者', '累计登录100天', '💫', 'login_days', 100, 1000, 300, true),

-- 邀约成就
('ach_008', '召唤新星', '累计邀约10名顾客到店', '📞', 'invitation_count', 10, 100, 30, true),
('ach_009', '召唤专家', '累计邀约50名顾客到店', '🎯', 'invitation_count', 50, 500, 150, true),
('ach_010', '召唤大师', '累计邀约100名顾客到店', '🏅', 'invitation_count', 100, 1000, 300, true),

-- 训练成就
('ach_011', '训练达人', '累计完成50次训练指导', '💪', 'training_count', 50, 300, 80, true),
('ach_012', '战斗传奇', '累计完成200次训练指导', '⚔️', 'training_count', 200, 1000, 300, true),

-- 销售成就
('ach_013', '初露锋芒', '成功转化第1位私教学员', '🎯', 'sale_count', 1, 100, 30, true),
('ach_014', '销售精英', '累计转化10位私教学员', '💎', 'sale_count', 10, 500, 150, true),
('ach_015', '传奇转化者', '累计转化50位私教学员', '👑', 'sale_count', 50, 2000, 500, true),

-- 社交成就
('ach_016', '团队之星', '参与10次团队任务', '👥', 'team_tasks', 10, 300, 80, true),
('ach_017', '人气王', '获得100个队友点赞', '🌟', 'reputation', 100, 500, 150, true),

-- 挑战成就
('ach_018', '极限挑战', '单日完成全部日常任务', '🔥', 'daily_all_complete', 1, 500, 150, true),
('ach_019', '完美周', '一周内完成所有日常+周常任务', '💯', 'weekly_perfect', 1, 1000, 300, true),
('ach_020', '无懈可击', '连续30天无顾客投诉', '🛡️', 'no_complaint_days', 30, 2000, 500, true),

-- 等级成就
('ach_021', '勇者之路', '达到5级', '🌟', 'player_level', 5, 200, 50, true),
('ach_022', '精英勇者', '达到10级', '💫', 'player_level', 10, 500, 150, true),
('ach_023', '传奇勇者', '达到20级', '👑', 'player_level', 20, 2000, 500, true),

-- 隐藏成就
('ach_024', '黎明之光', '在凌晨5点前完成一个任务', '🌅', 'early_bird', 1, 120, 30, true),
('ach_025', '夜猫子', '在晚上10点后完成一个任务', '🌙', 'night_owl', 1, 120, 30, true);

-- 验证
SELECT 'tasks' as type, COUNT(*) as count FROM tasks
UNION ALL SELECT 'achievements', COUNT(*) FROM achievements;
