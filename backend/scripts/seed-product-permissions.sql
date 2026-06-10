-- 创建role_permissions表（如果不存在）
CREATE TABLE IF NOT EXISTS role_permissions (
  role_id INT NOT NULL,
  permission_id INT NOT NULL,
  created_at DATETIME NOT NULL,
  PRIMARY KEY (role_id, permission_id),
  FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
  FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);

-- 插入商品管理权限
INSERT IGNORE INTO permissions (code, description, created_at, updated_at) VALUES
('product:create', '创建商品', NOW(), NOW()),
('product:read', '查看商品', NOW(), NOW()),
('product:update', '更新商品', NOW(), NOW()),
('product:delete', '删除商品', NOW(), NOW());

-- 获取admin角色的ID
SELECT @admin_role_id := id FROM roles WHERE name = 'admin' LIMIT 1;

-- 如果admin角色存在，则分配权限
INSERT IGNORE INTO role_permissions (role_id, permission_id, created_at)
SELECT @admin_role_id, id, NOW()
FROM permissions
WHERE code IN ('product:create', 'product:read', 'product:update', 'product:delete')
AND @admin_role_id IS NOT NULL;
