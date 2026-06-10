import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface StaffAttributes {
  id: number;
  name: string;
  phone?: string;
  gender?: 'male' | 'female' | 'other';
  birthday?: Date;
  position: string;
  hireDate: Date;
  status: 'active' | 'resigned';
  userId?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface StaffCreationAttributes
  extends Optional<StaffAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class Staff
  extends Model<StaffAttributes, StaffCreationAttributes>
  implements StaffAttributes
{
  public id!: number;
  public name!: string;
  public phone?: string;
  public gender?: 'male' | 'female' | 'other';
  public birthday?: Date;
  public position!: string;
  public hireDate!: Date;
  public status!: 'active' | 'resigned';
  public userId?: number;
  public createdAt!: Date;
  public updatedAt!: Date;

  // Association methods
  public getSchedules!: () => Promise<any[]>;
  public getUser!: () => Promise<any>;
}

Staff.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    gender: {
      type: DataTypes.ENUM('male', 'female', 'other'),
      allowNull: true,
    },
    birthday: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    position: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    hireDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'hire_date',
    },
    status: {
      type: DataTypes.ENUM('active', 'resigned'),
      allowNull: false,
      defaultValue: 'active',
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'user_id',
      references: {
        model: 'admin_users',
        key: 'id',
      },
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
    modelName: 'Staff',
    tableName: 'staff',
    timestamps: true,
    underscored: true,
  }
);

export default Staff;
