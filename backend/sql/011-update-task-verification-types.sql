-- ============================================
-- 011: 更新任务的验证方式分配
-- 按任务类型合理分配验证方式，防止员工绕过审核
-- ============================================

USE fitness_gamification;

-- 邀约类任务 → 通话记录验证（需上传截图，店长审核）
UPDATE tasks SET verification_type = 'call_log' WHERE id IN ('task_daily_04', 'task_daily_14');

-- 销售/转化类任务 → 客户确认（需生成确认码，客户验证）
UPDATE tasks SET verification_type = 'customer_confirm' WHERE id IN ('task_daily_09');

-- 接待服务 → 拍照验证（上传接待照片）
UPDATE tasks SET verification_type = 'photo_upload' WHERE id IN ('task_daily_05');

-- 训练指导 → 拍照验证（上传训练照片）
UPDATE tasks SET verification_type = 'photo_upload' WHERE id IN ('task_daily_08');

-- 清洁消毒 → 拍照验证（上传清洁前后对比照）
UPDATE tasks SET verification_type = 'photo_upload' WHERE id IN ('task_daily_10', 'task_daily_11');

-- 设备维护 → 拍照验证（上传设备状态照）
UPDATE tasks SET verification_type = 'photo_upload' WHERE id IN ('task_daily_03', 'task_daily_12');

-- 开店/打烊 → 保留自主申报（日常例行工作，无需审核）
-- task_daily_01, task_daily_02, task_daily_13 保持 self_report

-- 会员服务 → 保留自主申报
-- task_daily_15 保持 self_report

-- 周常任务已正确设置：
-- task_weekly_01 → manager_approve（团队目标，需店长审核）
-- task_weekly_02 → system_calculation（系统计算，自动完成）
-- task_weekly_03 → self_report（设备维护，自行申报）
-- task_weekly_04 → self_report（团队训练课）
-- task_weekly_05 → self_report（环境大扫除）

-- 里程碑任务已正确设置：
-- task_milestone_01 → manager_approve（新人入职，需店长审核）
-- task_milestone_02 → system_record（技能满级，系统记录）

-- 显示更新后的验证方式分布
SELECT 
  verification_type,
  COUNT(*) as count,
  GROUP_CONCAT(title ORDER BY id SEPARATOR ', ') as tasks
FROM tasks 
WHERE is_active = 1
GROUP BY verification_type
ORDER BY count DESC;

SELECT '011: 任务验证方式更新完成' AS result;
