-- 插入成就管理权限
-- 注意：请根据实际情况修改UUID生成方式
INSERT INTO permissions (id, code, name, description, created_at)
VALUES
  (REPLACE(UUID(), '-', ''), 'achievement:create', '创建成就', '创建新成就的权限', NOW()),
  (REPLACE(UUID(), '-', ''), 'achievement:read', '查看成就', '查看成就列表和详情的权限', NOW()),
  (REPLACE(UUID(), '-', ''), 'achievement:update', '更新成就', '编辑成就信息的权限', NOW()),
  (REPLACE(UUID(), '-', ''), 'achievement:delete', '删除成就', '删除成就的权限', NOW());

-- 获取新插入的权限ID并分配给admin角色
-- 使用子查询获取admin角色的ID（假设admin角色的名称为'admin'）
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'admin'
  AND p.code IN ('achievement:create', 'achievement:read', 'achievement:update', 'achievement:delete');
