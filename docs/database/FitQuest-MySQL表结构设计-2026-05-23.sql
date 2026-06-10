-- FitQuest MySQL 数据库表结构设计
-- 版本: v2.0
-- 日期: 2026-05-23
-- 设计者: AI助手

-- ============================================
-- 1. 用户表 (users)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(32) PRIMARY KEY COMMENT '用户ID',
  phone VARCHAR(20) UNIQUE NOT NULL COMMENT '手机号',
  password_hash VARCHAR(255) NOT NULL COMMENT '密码哈希',
  name VARCHAR(50) NOT NULL COMMENT '姓名',
  role ENUM('user', 'monitor', 'admin') DEFAULT 'user' COMMENT '角色',
  level INT DEFAULT 1 COMMENT '等级',
  xp INT DEFAULT 0 COMMENT '经验值',
  coins INT DEFAULT 100 COMMENT '金币',
  reputation INT DEFAULT 0 COMMENT '信誉分',
  skill_points INT DEFAULT 0 COMMENT '技能点',
  skills JSON COMMENT '技能等级 {summon: 0, communication: 0, management: 0}',
  achievements JSON COMMENT '已解锁成就ID数组',
  login_days INT DEFAULT 0 COMMENT '累计登录天数',
  consecutive_failures INT DEFAULT 0 COMMENT '连续失败次数',
  comeback_count INT DEFAULT 0 COMMENT '失败后坚持次数',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  last_login TIMESTAMP NULL COMMENT '最后登录时间',
  INDEX idx_phone (phone),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- ============================================
-- 2. 任务定义表 (tasks)
-- ============================================
CREATE TABLE IF NOT EXISTS tasks (
  id VARCHAR(32) PRIMARY KEY COMMENT '任务ID',
  title VARCHAR(100) NOT NULL COMMENT '任务标题',
  description TEXT COMMENT '任务描述',
  type ENUM('one_time', 'daily', 'weekly', 'milestone') NOT NULL COMMENT '任务类型',
  category VARCHAR(50) COMMENT '任务分类',
  difficulty ENUM('easy', 'medium', 'hard', 'expert') DEFAULT 'easy' COMMENT '难度',
  xp_reward INT DEFAULT 0 COMMENT '经验奖励',
  coin_reward INT DEFAULT 0 COMMENT '金币奖励',
  max_per_day INT DEFAULT 1 COMMENT '每日最大完成次数',
  icon VARCHAR(10) COMMENT '图标emoji',
  
  -- 新增字段：步骤、技巧、验证配置
  steps JSON COMMENT '任务步骤数组 [{step: 1, title: "...", description: "..."}]',
  tips JSON COMMENT '技巧提示数组 ["提示1", "提示2"]',
  verification_type ENUM(
    'self_report',      -- 自主申报（旧逻辑）
    'photo_upload',     -- 拍照上传
    'call_log',         -- 通话记录
    'customer_confirm',  -- 客户确认
    'manager_approve',  -- 管理员审核
    'system_record',    -- 系统记录
    'system_calculation', -- 系统计算
    'system_ranking'    -- 系统排名
  ) DEFAULT 'self_report' COMMENT '验证方式',
  verification_config JSON COMMENT '验证配置（JSON格式）',
  
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX idx_type (type),
  INDEX idx_category (category),
  INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='任务定义表';

-- ============================================
-- 3. 用户任务记录表 (user_tasks)
-- ============================================
CREATE TABLE IF NOT EXISTS user_tasks (
  id VARCHAR(32) PRIMARY KEY COMMENT '记录ID',
  user_id VARCHAR(32) NOT NULL COMMENT '用户ID',
  task_id VARCHAR(32) NOT NULL COMMENT '任务ID',
  status ENUM('pending', 'in_progress', 'pending_verification', 'completed', 'rejected', 'failed') DEFAULT 'pending' COMMENT '任务状态',
  progress INT DEFAULT 0 COMMENT '进度(0-100)',
  
  -- 验证相关字段
  verification_data JSON COMMENT '验证数据（照片URL、通话记录等）',
  verified_by VARCHAR(32) COMMENT '审核人ID',
  verified_at TIMESTAMP NULL COMMENT '审核时间',
  reject_reason VARCHAR(255) COMMENT '拒绝原因',
  
  -- 时间字段
  started_at TIMESTAMP NULL COMMENT '开始时间',
  completed_at TIMESTAMP NULL COMMENT '完成时间',
  failed_at TIMESTAMP NULL COMMENT '失败时间',
  fail_reason VARCHAR(255) COMMENT '失败原因',
  
  -- 奖励字段
  rewards_claimed BOOLEAN DEFAULT FALSE COMMENT '奖励是否已领取',
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_task_id (task_id),
  INDEX idx_status (status),
  UNIQUE KEY uk_user_task_active (user_id, task_id, status) -- 防止同一任务有多个进行中记录
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户任务记录表';

-- ============================================
-- 4. 商品表 (products)
-- ============================================
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(32) PRIMARY KEY COMMENT '商品ID',
  name VARCHAR(100) NOT NULL COMMENT '商品名称',
  description TEXT COMMENT '商品描述',
  price INT NOT NULL COMMENT '价格(金币)',
  category VARCHAR(50) COMMENT '商品分类',
  icon VARCHAR(10) COMMENT '图标emoji',
  stock INT DEFAULT -1 COMMENT '库存(-1表示无限)',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否上架',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX idx_category (category),
  INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品表';

-- ============================================
-- 5. 购买记录表 (purchases)
-- ============================================
CREATE TABLE IF NOT EXISTS purchases (
  id VARCHAR(32) PRIMARY KEY COMMENT '购买记录ID',
  user_id VARCHAR(32) NOT NULL COMMENT '用户ID',
  product_id VARCHAR(32) NOT NULL COMMENT '商品ID',
  quantity INT DEFAULT 1 COMMENT '购买数量',
  total_price INT NOT NULL COMMENT '总价(金币)',
  status ENUM('pending', 'completed', 'cancelled') DEFAULT 'completed' COMMENT '状态',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='购买记录表';

-- ============================================
-- 6. 成就定义表 (achievements)
-- ============================================
CREATE TABLE IF NOT EXISTS achievements (
  id VARCHAR(32) PRIMARY KEY COMMENT '成就ID',
  name VARCHAR(100) NOT NULL COMMENT '成就名称',
  description TEXT COMMENT '成就描述',
  icon VARCHAR(10) COMMENT '图标emoji',
  condition_type VARCHAR(50) NOT NULL COMMENT '条件类型',
  condition_value INT NOT NULL COMMENT '条件值',
  xp_reward INT DEFAULT 0 COMMENT '经验奖励',
  coin_reward INT DEFAULT 0 COMMENT '金币奖励',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='成就定义表';

-- ============================================
-- 7. 用户成就记录表 (user_achievements)
-- ============================================
CREATE TABLE IF NOT EXISTS user_achievements (
  id VARCHAR(32) PRIMARY KEY COMMENT '记录ID',
  user_id VARCHAR(32) NOT NULL COMMENT '用户ID',
  achievement_id VARCHAR(32) NOT NULL COMMENT '成就ID',
  unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '解锁时间',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (achievement_id) REFERENCES achievements(id) ON DELETE CASCADE,
  UNIQUE KEY uk_user_achievement (user_id, achievement_id),
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户成就记录表';

-- ============================================
-- 8. 团队表 (teams)
-- ============================================
CREATE TABLE IF NOT EXISTS teams (
  id VARCHAR(32) PRIMARY KEY COMMENT '团队ID',
  name VARCHAR(100) NOT NULL COMMENT '团队名称',
  description TEXT COMMENT '团队描述',
  leader_id VARCHAR(32) NOT NULL COMMENT '队长ID',
  member_ids JSON COMMENT '成员ID数组',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (leader_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='团队表';

-- ============================================
-- 9. 邀约表 (invitations)
-- ============================================
CREATE TABLE IF NOT EXISTS invitations (
  id VARCHAR(32) PRIMARY KEY COMMENT '邀约ID',
  inviter_id VARCHAR(32) NOT NULL COMMENT '邀约人ID',
  invitee_phone VARCHAR(20) COMMENT '被邀约人手机号',
  invitee_name VARCHAR(50) COMMENT '被邀约人姓名',
  status ENUM('pending', 'accepted', 'rejected', 'expired') DEFAULT 'pending' COMMENT '状态',
  invited_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '邀约时间',
  responded_at TIMESTAMP NULL COMMENT '响应时间',
  FOREIGN KEY (inviter_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_inviter_id (inviter_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='邀约表';

-- ============================================
-- 10. 会员表 (members)
-- ============================================
CREATE TABLE IF NOT EXISTS members (
  id VARCHAR(32) PRIMARY KEY COMMENT '会员ID',
  user_id VARCHAR(32) COMMENT '关联用户ID',
  name VARCHAR(100) NOT NULL COMMENT '会员姓名',
  phone VARCHAR(20) COMMENT '手机号',
  email VARCHAR(100) COMMENT '邮箱',
  membership_type VARCHAR(50) COMMENT '会员类型',
  start_date DATE COMMENT '开始日期',
  end_date DATE COMMENT '结束日期',
  status ENUM('active', 'expired', 'suspended') DEFAULT 'active' COMMENT '状态',
  service_records JSON COMMENT '服务记录数组',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_phone (phone),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会员表';

-- ============================================
-- 初始数据：插入11个任务
-- ============================================

-- T001: 基地启动仪式
INSERT INTO tasks (id, title, description, type, category, difficulty, xp_reward, coin_reward, max_per_day, icon, steps, tips, verification_type, verification_config, is_active) VALUES
('T001', '基地启动仪式', '开启工作环境，确保场馆以最佳状态迎接会员。这是你作为场馆守护者的每日仪式。', 'one_time', '运营', 'medium', 100, 30, 1, '🏟️',
'[{"step": 1, "title": "开灯仪式", "description": "打开场馆所有照明设备，确保亮度充足"}, {"step": 2, "title": "温度调节", "description": "检查空调温度，调整至22-24℃舒适区间"}, {"step": 3, "title": "设备巡检", "description": "依次检查跑步机、力量器械、自由重量区的设备状态"}, {"step": 4, "title": "更衣室检查", "description": "检查lockers、淋浴间、卫生间清洁度"}, {"step": 5, "title": "音响WiFi测试", "description": "播放测试音乐，确认WiFi覆盖无死角"}, {"step": 6, "title": "拍照记录", "description": "对5个关键区域各拍1张照片"}, {"step": 7, "title": "上传证据", "description": "在系统中上传照片，提交审核"}]',
'["💡 拍照时注意光线，避免逆光或阴影", "💡 更衣室镜子要擦亮，这是会员第一印象", "💡 音响音量控制在60-70%，既有力又不扰人"]',
'photo_upload',
'{"required_photos": 5, "photo_labels": ["前台", "训练区", "更衣室", "卫生间", "休息区"], "auto_approve": false, "reviewed_by": "monitor"}',
TRUE);

-- T002: 新手村引导
INSERT INTO tasks (id, title, description, type, category, difficulty, xp_reward, coin_reward, max_per_day, icon, steps, tips, verification_type, verification_config, is_active) VALUES
('T002', '新手村引导', '接待你的第一位新会员，完成从陌生到信任的破冰之旅。这是你职业生涯的重要起点。', 'one_time', '全员', 'medium', 150, 50, 1, '🎯',
'[{"step": 1, "title": "主动问候", "description": "微笑说"欢迎来到[场馆名]"，目光接触，身体前倾15°"}, {"step": 2, "title": "破冰对话", "description": "询问"您之前有健身习惯吗？"，倾听并记录关键信息"}, {"step": 3, "title": "设施导览", "description": "依次介绍：前台→训练区→更衣室→团课室→休息区（每区停留2-3分钟）"}, {"step": 4, "title": "需求挖掘", "description": "用开放式问题了解目标："您最想改善身体哪个部位？""}, {"step": 5, "title": "引导至对应区域", "description": "根据需求，引荐给对应教练或自助区域"}, {"step": 6, "title": "生成确认码", "description": "在系统中生成二维码，请会员扫码确认服务完成"}]',
'["💡 记住会员名字，全程使用"X先生/女士"称呼", "💡 导览时走在会员左侧前方，用手掌示意方向（不要用手指）", "💡 结束时说"很高兴认识您，期待下次见"，并添加微信"]',
'customer_confirm',
'{"confirm_method": "qrcode", "min_rating": 4, "required_steps": 5, "confirm_deadline_minutes": 30}',
TRUE);

-- T003: 召唤行动
INSERT INTO tasks (id, title, description, type, category, difficulty, xp_reward, coin_reward, max_per_day, icon, steps, tips, verification_type, verification_config, is_active) VALUES
('T003', '召唤行动', '主动邀约潜在客户到店体验，用你的专业和热情"召唤"他们迈出改变的第一步。', 'daily', '前台', 'medium', 50, 15, 3, '📞',
'[{"step": 1, "title": "准备名单", "description": "从系统中导出7天未到店会员名单"}, {"step": 2, "title": "拨打邀约电话", "description": "使用标准话术："您好X先生/女士，我是[场馆名]的[你的名字]...""}, {"step": 3, "title": "记录反馈", "description": "在系统中记录客户回复（感兴趣/考虑中/拒绝）"}, {"step": 4, "title": "发送提醒短信", "description": "如果客户说"会到店"，发送短信："期待明天见到您！地址：...""}, {"step": 5, "title": "等待客户确认", "description": "客户到店后，在小程序中确认"邀约有效""}]',
'["💡 最佳邀约时间：周二/周四 10:00-11:00, 14:00-15:00", "💡 话术模板："最近天气转凉，正好适合室内运动，我们这周有免费体验课..."" , "💡 如果被拒绝，说"没关系，我加您微信，有活动第一时间通知您""}]',
'call_log',
'{"require_call_record": true, "customer_confirm_required": true, "confirm_deadline_hours": 24, "max_per_day": 3}',
TRUE);

-- T004: 体检仪式
INSERT INTO tasks (id, title, description, type, category, difficulty, xp_reward, coin_reward, max_per_day, icon, steps, tips, verification_type, verification_config, is_active) VALUES
('T004', '体检仪式', '为新会员完成专业体测，用数据开启他们的健身之旅。你的每一次测量，都在为客户建立健康档案。', 'daily', '教练', 'hard', 80, 25, 999, '📊',
'[{"step": 1, "title": "预约确认", "description": "和客户确认体测时间（建议体验课后或单独预约）"}, {"step": 2, "title": "设备准备", "description": "校准体测仪，准备消毒湿巾"}, {"step": 3, "title": "测量身高体重", "description": "让客户脱鞋，站立在体测仪上"}, {"step": 4, "title": "测量体脂", "description": "手握电极，保持静止15秒"}, {"step": 5, "title": "记录数据", "description": "在系统中录入：身高、体重、体脂率、肌肉量、基础代谢"}, {"step": 6, "title": "解读报告", "description": "用通俗语言解释数据："您的体脂率略高，但肌肉量很不错...""}, {"step": 7, "title": "生成方案", "description": "基于数据，推荐1-2个训练方向"}, {"step": 8, "title": "客户确认", "description": "生成二维码，客户扫码确认体测完成"}]',
'["💡 体测前让客户禁食2小时、禁水1小时，数据更准确", "💡 解读时先说优点，再说可改善项，避免打击信心", "💡 对比行业平均值，让客户有参照系"]',
'customer_confirm',
'{"confirm_method": "qrcode", "required_data_fields": ["height", "weight", "bodyFat", "muscleMass", "bmr"], "min_rating": 3}',
TRUE);

-- T005: 训练指导
INSERT INTO tasks (id, title, description, type, category, difficulty, xp_reward, coin_reward, max_per_day, icon, steps, tips, verification_type, verification_config, is_active) VALUES
('T005', '训练指导', '为会员提供专业训练指导，纠正动作、预防伤害、提升效果。你的每一次指导，都在积累专业声誉。', 'daily', '教练', 'hard', 80, 25, 999, '💪',
'[{"step": 1, "title": "了解需求", "description": "询问客户今日训练目标（增肌/减脂/康复）"}, {"step": 2, "title": "制定计划", "description": "在系统中快速生成训练计划（或调用AI生成）"}, {"step": 3, "title": "热身指导", "description": "带领客户完成5-10分钟动态热身"}, {"step": 4, "title": "动作教学", "description": "演示→客户模仿→纠正→再演示（循环直到标准）"}, {"step": 5, "title": "训练执行", "description": "陪伴训练，及时纠正动作（至少3次纠正）"}, {"step": 6, "title": "拉伸放松", "description": "训练后带领静态拉伸5-10分钟"}, {"step": 7, "title": "反馈记录", "description": "在系统中记录：训练内容、客户表现、下次建议"}, {"step": 8, "title": "客户确认", "description": "生成二维码，客户扫码确认指导完成"}]',
'["💡 纠正动作时，先肯定再建议："深蹲幅度很好，如果能把膝盖再向外打开一点就完美了"" , "💡 用"三明治法则"：肯定→建议→鼓励", "💡 记录客户表现时，用数据说话："今天硬拉完成5组，最后一组重量提升了10kg""}]',
'customer_confirm',
'{"confirm_method": "qrcode", "min_duration_minutes": 30, "min_corrections": 3, "required_feedback": true}',
TRUE);

-- T006: 场地净化
INSERT INTO tasks (id, title, description, type, category, difficulty, xp_reward, coin_reward, max_per_day, icon, steps, tips, verification_type, verification_config, is_active) VALUES
('T006', '场地净化', '保持场馆整洁，为会员提供舒适环境。洁净的场地是你专业态度的体现。', 'daily', '运营', 'easy', 30, 10, 1, '🧹',
'[{"step": 1, "title": "选择区域", "description": "从系统任务列表中选择待清洁区域（前台/训练区/更衣室/卫生间/休息区）"}, {"step": 2, "title": "准备工具", "description": "取清洁车（含：消毒喷雾、湿巾、拖把、垃圾袋）"}, {"step": 3, "title": "清洁操作", "description": "按"从上到下、从里到外"顺序清洁"}, {"step": 4, "title": "拍照记录", "description": "清洁完成后，拍摄1张区域照片"}, {"step": 5, "title": "上传证据", "description": "在系统中上传照片，标记"已完成""}]',
'["💡 更衣室清洁重点：镜子、洗手台、地面水渍", "💡 训练区清洁重点：器械把手、座椅、地面汗渍", "💡 使用消毒喷雾后，等待30秒再擦拭，杀菌效果更佳"]',
'photo_upload',
'{"required_photos": 1, "auto_approve": false, "reviewed_by": "monitor", "max_per_day": 1}',
TRUE);

-- T007: 安全巡逻
INSERT INTO tasks (id, title, description, type, category, difficulty, xp_reward, coin_reward, max_per_day, icon, steps, tips, verification_type, verification_config, is_active) VALUES
('T007', '安全巡逻', '巡查场馆安全，排查隐患，确保会员训练安全。你是场馆安全的守护者。', 'daily', '运营', 'medium', 40, 12, 1, '🔍',
'[{"step": 1, "title": "领取巡查表", "description": "在系统中打开"安全巡逻"任务，查看检查清单"}, {"step": 2, "title": "逐区检查", "description": "按清单逐项检查：消防通道/灭火器/紧急按钮/地面/器械螺丝"}, {"step": 3, "title": "拍照记录", "description": "对检查过程或发现的问题拍照"}, {"step": 4, "title": "提交报告", "description": "在系统中勾选所有检查项，上传照片，提交报告"}]',
'["💡 发现隐患立即处理，无法处理的上报管理员", "💡 检查灭火器时，轻摇瓶身，防止干粉结块", "💡 地面水渍要在5分钟内清理完毕，防止滑倒事故"]',
'photo_upload',
'{"required_photos": 1, "checklist_items": ["消防通道无堵塞", "灭火器压力正常", "紧急停止按钮正常", "地面无积水异物", "器械螺丝无松动"], "auto_approve": true}',
TRUE);

-- T008: 职业进阶·青铜
INSERT INTO tasks (id, title, description, type, category, difficulty, xp_reward, coin_reward, max_per_day, icon, steps, tips, verification_type, verification_config, is_active) VALUES
('T008', '职业进阶·青铜', '完成你的第一单私教体验课转化，正式踏入职业教练行列。这是你从"工作人员"到"专业教练"的蜕变时刻。', 'milestone', '全员', 'hard', 200, 60, 1, '🥉',
'[{"step": 1, "title": "识别意向客户", "description": "从体验课学员中筛选有购买意向的客户"}, {"step": 2, "title": "需求深挖", "description": "用FAB法则介绍课程：Feature→Advantage→Benefit"}, {"step": 3, "title": "方案呈现", "description": "在系统中生成个性化训练方案（调用AI辅助）"}, {"step": 4, "title": "处理异议", "description": "常见异议："太贵了"→"算下来每节课XX元...""}, {"step": 5, "title": "促成订单", "description": "使用"假设成交法"："您希望每周几次课？我帮您安排时间""}, {"step": 6, "title": "系统录单", "description": "在系统中创建订单，标记"已转化""}, {"step": 7, "title": "庆祝时刻", "description": "和系统一起庆祝你的第一单！🎉"}]',
'["💡 转化黄金时间：体验课结束后10分钟内", "💡 用"损失厌恶"心理："这个优惠只到今天，明天就恢复了"" , "💡 第一单不重要，重要的是建立信心，后续会越来越顺"]',
'system_record',
'{"required_order_type": "personal_training", "min_customer_rating": 4, "auto_approve": true}',
TRUE);

-- T009: 职业进阶·白银
INSERT INTO tasks (id, title, description, type, category, difficulty, xp_reward, coin_reward, max_per_day, icon, steps, tips, verification_type, verification_config, is_active) VALUES
('T009', '职业进阶·白银', '你的私教转化率突破30%，证明你已掌握专业销售和技术能力。白银教练，是团队的中坚力量。', 'milestone', '全员', 'expert', 500, 150, 1, '🥈',
'[]',
'["💡 转化率30%是行业平均水平，突破它需要：更好的体验课设计+更专业的销售话术", "💡 记录每位的拒绝原因，分析共性问题，针对性改进", "💡 和转化率高的同事学习，观察他们的沟通方式"]',
'system_calculation',
'{"calculation_formula": "conversion_rate >= 0.3", "calculation_period": "monthly", "auto_approve": true}',
TRUE);

-- T010: 职业进阶·黄金
INSERT INTO tasks (id, title, description, type, category, difficulty, xp_reward, coin_reward, max_per_day, icon, steps, tips, verification_type, verification_config, is_active) VALUES
('T010', '职业进阶·黄金', '你的私教转化率突破50%，进入行业顶尖水平。黄金教练，是你的专业能力和个人魅力的完美结合。', 'milestone', '全员', 'expert', 1000, 300, 1, '🥇',
'[]',
'["💡 转化率50%以上，说明你已建立个人品牌，客户信任你胜过信任产品", "💡 这时你应该开始"筛选客户"，而不是"说服客户"" , "💡 把成功案例整理成故事，用于后续销售"]',
'system_calculation',
'{"calculation_formula": "conversion_rate >= 0.5", "calculation_period": "monthly", "auto_approve": true}',
TRUE);

-- T011: 职业进阶·王者
INSERT INTO tasks (id, title, description, type, category, difficulty, xp_reward, coin_reward, max_per_day, icon, steps, tips, verification_type, verification_config, is_active) VALUES
('T011', '职业进阶·王者', '月度业绩排名TOP3，你是场馆的MVP。王者教练，不仅专业技术过硬，更能带动团队氛围，成为所有人学习的榜样。', 'milestone', '全员', 'expert', 2000, 600, 1, '👑',
'[]',
'["💡 王者不是一个月炼成的，需要持续3-6个月的高性能表现", "💡 业绩≠能力，还要看客户满意度、续费率、转介绍率", "💡 成为王者后，考虑带新人，把经验传承下去"]',
'system_ranking',
'{"ranking_metric": "monthly_revenue", "ranking_threshold": 3, "calculation_period": "monthly", "auto_approve": true}',
TRUE);

-- ============================================
-- 提交事务
-- ============================================
COMMIT;
