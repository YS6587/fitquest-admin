import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface RolePermissionAttributes {
  roleId: number;
  permissionId: number;
  createdAt: Date;
}

export class RolePermission
  extends Model<RolePermissionAttributes>
  implements RolePermissionAttributes
{
  public roleId!: number;
  public permissionId!: number;
  public createdAt!: Date;
}

RolePermission.init(
  {
    roleId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      field: 'role_id',
      references: {
        model: 'roles',
        key: 'id',
      },
    },
    permissionId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      field: 'permission_id',
      references: {
        model: 'permissions',
        key: 'id',
      },
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'created_at',
    },
  },
  {
    sequelize,
    modelName: 'RolePermission',
    tableName: 'role_permissions',
    timestamps: false,
    underscored: true,
  }
);

export default RolePermission;
