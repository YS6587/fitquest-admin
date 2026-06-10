-- Insert user permissions
INSERT INTO permissions (code, description, created_at, updated_at) VALUES
('user:create', '创建用户', NOW(), NOW()),
('user:read', '查看用户', NOW(), NOW()),
('user:update', '更新用户', NOW(), NOW()),
('user:delete', '删除用户', NOW(), NOW())
ON DUPLICATE KEY UPDATE description = VALUES(description), updated_at = NOW();

-- Assign user permissions to admin role
INSERT INTO role_permissions (role_id, permission_id, created_at)
SELECT r.id, p.id, NOW()
FROM roles r, permissions p
WHERE r.name = 'admin'
  AND p.code IN ('user:create', 'user:read', 'user:update', 'user:delete')
ON DUPLICATE KEY UPDATE role_id = role_id;
