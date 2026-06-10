import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface GymSettingAttributes {
  id: string;
  gymName: string;
  logoUrl: string;
  contactPhone?: string;
  address?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface GymSettingCreationAttributes
  extends Optional<GymSettingAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class GymSetting
  extends Model<GymSettingAttributes, GymSettingCreationAttributes>
  implements GymSettingAttributes
{
  public id!: string;
  public gymName!: string;
  public logoUrl!: string;
  public contactPhone?: string;
  public address?: string;
  public createdAt!: Date;
  public updatedAt!: Date;
}

GymSetting.init(
  {
    id: {
      type: DataTypes.STRING(32),
      primaryKey: true,
    },
    gymName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: 'FitQuest',
      field: 'gym_name',
      validate: {
        notEmpty: true,
      },
    },
    logoUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'logo_url',
    },
    contactPhone: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'contact_phone',
    },
    address: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'address',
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
    modelName: 'GymSetting',
    tableName: 'gym_settings',
    timestamps: true,
    underscored: true,
  }
);

export default GymSetting;
