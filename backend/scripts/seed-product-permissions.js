import { sequelize } from '../src/config/database.js';
import { Permission } from '../src/models/Permission.js';
import { RolePermission } from '../src/models/RolePermission.js';

async function seedProductPermissions() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    // Check if product permissions already exist
    const existingPermissions = await Permission.findAll({
      where: {
        code: ['product:create', 'product:read', 'product:update', 'product:delete']
      }
    });

    if (existingPermissions.length > 0) {
      console.log('Product permissions already exist, skipping...');
      return;
    }

    // Insert product permissions
    const permissions = await Permission.bulkCreate([
      {
        id: 'perm_product_create',
        code: 'product:create',
        name: '创建商品',
        description: '创建新商品',
        module: 'product',
        action: 'create'
      },
      {
        id: 'perm_product_read',
        code: 'product:read',
        name: '查看商品',
        description: '查看商品列表和详情',
        module: 'product',
        action: 'read'
      },
      {
        id: 'perm_product_update',
        code: 'product:update',
        name: '更新商品',
        description: '编辑商品信息',
        module: 'product',
        action: 'update'
      },
      {
        id: 'perm_product_delete',
        code: 'product:delete',
        name: '删除商品',
        description: '删除商品',
        module: 'product',
        action: 'delete'
      }
    ]);

    console.log('Product permissions inserted successfully.');

    // Find admin role
    const [adminRole] = await sequelize.query(
      "SELECT id FROM roles WHERE name = 'admin' LIMIT 1"
    );

    if (adminRole.length === 0) {
      console.log('Admin role not found, skipping role permission assignment...');
      return;
    }

    const adminRoleId = adminRole[0].id;

    // Assign product permissions to admin role
    const rolePermissions = permissions.map(permission => ({
      role_id: adminRoleId,
      permission_id: permission.id
    }));

    await RolePermission.bulkCreate(rolePermissions, {
      ignoreDuplicates: true
    });

    console.log('Product permissions assigned to admin role successfully.');
  } catch (error) {
    console.error('Error seeding product permissions:', error);
  } finally {
    await sequelize.close();
  }
}

seedProductPermissions();
