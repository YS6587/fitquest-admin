import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

/**
 * FitQuest 任务模型
 * 对齐数据库 fitness_gamification.tasks 表结构
 */
export interface TaskAttributes {
  id: string;
  name: string;
  title: string;
  icon: string | null;
  desc: string;
  description: string;
  type: 'one_time' | 'daily' | 'weekly' | 'milestone';
  category: string | null;
  difficulty: number;
  xp: number;
  coins: number;
  maxPerDay: number;
  estimatedTime: string | null;
  steps: string | null;
  tips: string | null;
  requirements: string | null;
  verificationType: string;
  verificationConfig: string | null;
  status: 'active' | 'inactive';
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TaskCreationAttributes
  extends Optional<TaskAttributes, 'id'> {}

export class Task
  extends Model<TaskAttributes, TaskCreationAttributes>
  implements TaskAttributes {
  public id!: string;
  public name!: string;
  public title!: string;
  public icon!: string | null;
  public desc!: string;
  public description!: string;
  public type!: 'one_time' | 'daily' | 'weekly' | 'milestone';
  public category!: string | null;
  public difficulty!: number;
  public xp!: number;
  public coins!: number;
  public maxPerDay!: number;
  public estimatedTime!: string | null;
  public steps!: string | null;
  public tips!: string | null;
  public requirements!: string | null;
  public verificationType!: string;
  public verificationConfig!: string | null;
  public status!: 'active' | 'inactive';
  public isActive!: boolean;
  public createdAt!: Date;
  public updatedAt!: Date;
}

Task.init(
  {
    id: {
      type: DataTypes.STRING(32),
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    icon: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    desc: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    type: {
      type: DataTypes.ENUM('one_time', 'daily', 'weekly', 'milestone'),
      allowNull: false,
      defaultValue: 'daily',
    },
    category: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    difficulty: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 1,
    },
    xp: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 10,
      field: 'xp_reward',
    },
    coins: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 5,
      field: 'coin_reward',
    },
    maxPerDay: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 1,
      field: 'max_per_day',
    },
    estimatedTime: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: '10分钟',
      field: 'estimated_time',
    },
    steps: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    tips: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    requirements: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    verificationType: {
      type: DataTypes.ENUM(
        'self_report', 'photo_upload', 'call_log',
        'customer_confirm', 'manager_approve',
        'system_record', 'system_calculation', 'system_ranking'
      ),
      allowNull: true,
      defaultValue: 'self_report',
      field: 'verification_type',
    },
    verificationConfig: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'verification_config',
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      allowNull: true,
      defaultValue: 'active',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: true,
      field: 'is_active',
    },
  },
  {
    sequelize,
    modelName: 'Task',
    tableName: 'tasks',
    timestamps: true,
    underscored: true,
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',
  }
);

export default Task;
