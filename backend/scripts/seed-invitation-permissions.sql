-- 插入邀约管理权限
INSERT INTO permissions (code, description, created_at, updated_at) VALUES
('invitation:read', '查看邀约', NOW(), NOW()),
('invitation:update', '更新邀约状态', NOW(), NOW()),
('invitation:delete', '删除邀约', NOW(), NOW())
ON DUPLICATE KEY UPDATE description = VALUES(description), updated_at = NOW();

-- 获取admin角色的ID并分配权限
INSERT INTO role_permissions (role_id, permission_id, created_at)
SELECT r.id, p.id, NOW()
FROM roles r, permissions p
WHERE r.name = 'admin'
  AND p.code IN ('invitation:read', 'invitation:update', 'invitation:delete')
ON DUPLICATE KEY UPDATE role_id = role_id;
