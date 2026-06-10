-- ====================================================
-- 数据库统一迁移脚本
-- 将 fitness_gamification_admin 的数据迁移到 fitness_gamification
-- 执行前请备份两个数据库！
-- ====================================================

USE fitness_gamification;

-- Step 1: 迁移管理后台的 users 表 → admin_users
-- 如果 admin_users 表不存在，先创建并迁移数据
CREATE TABLE IF NOT EXISTS admin_users LIKE fitness_gamification_admin.users;

-- 复制数据（如果目标表为空）
INSERT IGNORE INTO admin_users
SELECT * FROM fitness_gamification_admin.users;

-- Step 2: 迁移管理后台的 members 表 → gym_members
CREATE TABLE IF NOT EXISTS gym_members LIKE fitness_gamification_admin.members;

INSERT IGNORE INTO gym_members
SELECT * FROM fitness_gamification_admin.members;

-- Step 3: 迁移管理后台独有表（直接创建并复制数据）
-- roles
CREATE TABLE IF NOT EXISTS roles LIKE fitness_gamification_admin.roles;
INSERT IGNORE INTO roles SELECT * FROM fitness_gamification_admin.roles;

-- permissions
CREATE TABLE IF NOT EXISTS permissions LIKE fitness_gamification_admin.permissions;
INSERT IGNORE INTO permissions SELECT * FROM fitness_gamification_admin.permissions;

-- role_permissions
CREATE TABLE IF NOT EXISTS role_permissions LIKE fitness_gamification_admin.role_permissions;
INSERT IGNORE INTO role_permissions SELECT * FROM fitness_gamification_admin.role_permissions;

-- member_card_types
CREATE TABLE IF NOT EXISTS member_card_types LIKE fitness_gamification_admin.member_card_types;
INSERT IGNORE INTO member_card_types SELECT * FROM fitness_gamification_admin.member_card_types;

-- transactions
CREATE TABLE IF NOT EXISTS transactions LIKE fitness_gamification_admin.transactions;
INSERT IGNORE INTO transactions SELECT * FROM fitness_gamification_admin.transactions;

-- course_types
CREATE TABLE IF NOT EXISTS course_types LIKE fitness_gamification_admin.course_types;
INSERT IGNORE INTO course_types SELECT * FROM fitness_gamification_admin.course_types;

-- courses
CREATE TABLE IF NOT EXISTS courses LIKE fitness_gamification_admin.courses;
INSERT IGNORE INTO courses SELECT * FROM fitness_gamification_admin.courses;

-- course_bookings
CREATE TABLE IF NOT EXISTS course_bookings LIKE fitness_gamification_admin.course_bookings;
INSERT IGNORE INTO course_bookings SELECT * FROM fitness_gamification_admin.course_bookings;

-- staff
CREATE TABLE IF NOT EXISTS staff LIKE fitness_gamification_admin.staff;
INSERT IGNORE INTO staff SELECT * FROM fitness_gamification_admin.staff;

-- staff_schedules
CREATE TABLE IF NOT EXISTS staff_schedules LIKE fitness_gamification_admin.staff_schedules;
INSERT IGNORE INTO staff_schedules SELECT * FROM fitness_gamification_admin.staff_schedules;

-- checkins
CREATE TABLE IF NOT EXISTS checkins LIKE fitness_gamification_admin.checkins;
INSERT IGNORE INTO checkins SELECT * FROM fitness_gamification_admin.checkins;

-- equipment
CREATE TABLE IF NOT EXISTS equipment LIKE fitness_gamification_admin.equipment;
INSERT IGNORE INTO equipment SELECT * FROM fitness_gamification_admin.equipment;

-- equipment_maintenance
CREATE TABLE IF NOT EXISTS equipment_maintenance LIKE fitness_gamification_admin.equipment_maintenance;
INSERT IGNORE INTO equipment_maintenance SELECT * FROM fitness_gamification_admin.equipment_maintenance;

-- income_records
CREATE TABLE IF NOT EXISTS income_records LIKE fitness_gamification_admin.income_records;
INSERT IGNORE INTO income_records SELECT * FROM fitness_gamification_admin.income_records;

-- expense_records
CREATE TABLE IF NOT EXISTS expense_records LIKE fitness_gamification_admin.expense_records;
INSERT IGNORE INTO expense_records SELECT * FROM fitness_gamification_admin.expense_records;

-- member_tags
CREATE TABLE IF NOT EXISTS member_tags LIKE fitness_gamification_admin.member_tags;
INSERT IGNORE INTO member_tags SELECT * FROM fitness_gamification_admin.member_tags;

-- member_tag_relations
CREATE TABLE IF NOT EXISTS member_tag_relations LIKE fitness_gamification_admin.member_tag_relations;
INSERT IGNORE INTO member_tag_relations SELECT * FROM fitness_gamification_admin.member_tag_relations;

-- notifications
CREATE TABLE IF NOT EXISTS notifications LIKE fitness_gamification_admin.notifications;
INSERT IGNORE INTO notifications SELECT * FROM fitness_gamification_admin.notifications;

-- gym_settings
CREATE TABLE IF NOT EXISTS gym_settings LIKE fitness_gamification_admin.gym_settings;
INSERT IGNORE INTO gym_settings SELECT * FROM fitness_gamification_admin.gym_settings;

-- Step 4: 合并共享表（结构高度一致的表，确保数据不丢失）
-- tasks 表 - 如果管理后台有而小程序没有的列，会失败，需要单独处理
-- 小程序后端的 tasks 表已经存在且结构不同，保留小程序的结构
-- 管理后台的 tasks 数据暂不迁移（结构不同）

-- achievements 表 - 结构一致，直接合并
-- 小程序的 achievements 表已存在，只插入不重复的数据
INSERT IGNORE INTO achievements (id, name, description, icon, condition_type, condition_value, xp_reward, coin_reward, is_active, created_at)
SELECT id, name, description, '', condition_type, condition_value, xp_reward, coin_reward, is_active, created_at
FROM fitness_gamification_admin.achievements;

-- products 表 - 结构一致，直接合并
INSERT IGNORE INTO products (id, name, description, price, category, icon, stock, is_active, created_at)
SELECT id, name, description, price, category, icon, stock, is_active, created_at
FROM fitness_gamification_admin.products;

-- teams 表 - 结构一致，直接合并
INSERT IGNORE INTO teams (id, name, description, trainer_id, trainer_name, members, max_members, status, total_workouts, total_xp, created_at)
SELECT id, name, description, trainer_id, trainer_name, members, max_members, status, total_workouts, total_xp, created_at
FROM fitness_gamification_admin.teams;

-- invitations 表 - 结构一致，直接合并
INSERT IGNORE INTO invitations (id, user_id, customer_phone, customer_name, status, created_at, confirmed_at)
SELECT id, user_id, customer_phone, customer_name, status, created_at, confirmed_at
FROM fitness_gamification_admin.invitations;

-- ====================================================
-- 迁移完成！验证SQL:
-- SELECT COUNT(*) FROM admin_users;
-- SELECT COUNT(*) FROM gym_members;
-- ====================================================
