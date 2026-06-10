import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface AchievementAttributes {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  conditionType: string;
  conditionValue: number;
  xpReward?: number;
  coinReward?: number;
  isActive?: boolean;
  createdAt?: Date;
}

export interface AchievementCreationAttributes
  extends Optional<AchievementAttributes, 'id' | 'createdAt'> {}

export class Achievement
  extends Model<AchievementAttributes, AchievementCreationAttributes>
  implements AchievementAttributes
{
  public id!: string;
  public name!: string;
  public description?: string;
  public icon?: string;
  public conditionType!: string;
  public conditionValue!: number;
  public xpReward?: number;
  public coinReward?: number;
  public isActive?: boolean;
  public createdAt?: Date;
}

Achievement.init(
  {
    id: {
      type: DataTypes.STRING(32),
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    icon: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    conditionType: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'condition_type',
      validate: {
        notEmpty: true,
      },
    },
    conditionValue: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'condition_value',
      validate: {
        min: 0,
      },
    },
    xpReward: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'xp_reward',
      validate: {
        min: 0,
      },
    },
    coinReward: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'coin_reward',
      validate: {
        min: 0,
      },
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      field: 'is_active',
      defaultValue: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'created_at',
    },
  },
  {
    sequelize,
    modelName: 'Achievement',
    tableName: 'achievements',
    timestamps: false,
    underscored: true,
  }
);

export default Achievement;
