import { sequelize } from '../config/database.js';

// Permission codes to insert
const permissions = [
  { code: 'team:create', name: '创建团队', description: '创建新团队', module: 'team' },
  { code: 'team:read', name: '查看团队', description: '查看团队列表和详情', module: 'team' },
  { code: 'team:update', name: '更新团队', description: '编辑团队信息', module: 'team' },
  { code: 'team:delete', name: '删除团队', description: '删除团队', module: 'team' },
];

async function seedPermissions() {
  try {
    // Check if permissions table exists
    const [tables] = await sequelize.query(
      "SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = 'fitness_gamification' AND TABLE_NAME = 'permissions'"
    );

    if (!tables || (tables as any[]).length === 0) {
      console.log('Permissions table does not exist. Please create it first.');
      return;
    }

    // Insert permissions
    for (const perm of permissions) {
      const [existing] = await sequelize.query(
        'SELECT id FROM permissions WHERE code = ?',
        { replacements: [perm.code] }
      );

      if ((existing as any[]).length === 0) {
        await sequelize.query(
          'INSERT INTO permissions (id, code, name, description, module, created_at, updated_at) VALUES (UUID(), ?, ?, ?, ?, NOW(), NOW())',
          { replacements: [perm.code, perm.name, perm.description, perm.module] }
        );
        console.log(`Created permission: ${perm.code}`);
      } else {
        console.log(`Permission already exists: ${perm.code}`);
      }
    }

    // Assign permissions to admin role
    const [adminRole] = await sequelize.query(
      'SELECT id FROM roles WHERE code = ?',
      { replacements: ['admin'] }
    );

    if ((adminRole as any[]).length > 0) {
      const adminRoleId = (adminRole as any[])[0].id;

      for (const perm of permissions) {
        const [permRecord] = await sequelize.query(
          'SELECT id FROM permissions WHERE code = ?',
          { replacements: [perm.code] }
        );

        if ((permRecord as any[]).length > 0) {
          const permId = (permRecord as any[])[0].id;

          const [existingRolePerm] = await sequelize.query(
            'SELECT * FROM role_permissions WHERE role_id = ? AND permission_id = ?',
            { replacements: [adminRoleId, permId] }
          );

          if ((existingRolePerm as any[]).length === 0) {
            await sequelize.query(
              'INSERT INTO role_permissions (role_id, permission_id, created_at, updated_at) VALUES (?, ?, NOW(), NOW())',
              { replacements: [adminRoleId, permId] }
            );
            console.log(`Assigned permission ${perm.code} to admin role`);
          } else {
            console.log(`Permission ${perm.code} already assigned to admin role`);
          }
        }
      }
    } else {
      console.log('Admin role not found');
    }

    console.log('Permissions seeding completed!');
  } catch (error) {
    console.error('Error seeding permissions:', error);
  } finally {
    await sequelize.close();
  }
}

seedPermissions();
