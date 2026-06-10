import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface PermissionAttributes {
  id: number;
  code: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PermissionCreationAttributes
  extends Optional<PermissionAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class Permission
  extends Model<PermissionAttributes, PermissionCreationAttributes>
  implements PermissionAttributes
{
  public id!: number;
  public code!: string;
  public description?: string;
  public createdAt!: Date;
  public updatedAt!: Date;

  // Association methods
  public getRoles!: () => Promise<any[]>;
}

Permission.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    code: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
      },
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'updated_at',
    },
  },
  {
    sequelize,
    modelName: 'Permission',
    tableName: 'permissions',
    timestamps: true,
    underscored: true,
  }
);

export default Permission;
