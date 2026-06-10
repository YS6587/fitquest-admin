import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface NotificationAttributes {
  id: number;
  title: string;
  content: string;
  type: 'system' | 'marketing' | 'reminder' | 'alert';
  targetType: 'all' | 'member' | 'staff' | 'role';
  targetId?: number;
  senderId: number;
  isRead: boolean;
  readTime?: Date;
  sendTime: Date;
  status: 'draft' | 'scheduled' | 'sent' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

export interface NotificationCreationAttributes
  extends Optional<NotificationAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class Notification
  extends Model<NotificationAttributes, NotificationCreationAttributes>
  implements NotificationAttributes
{
  public id!: number;
  public title!: string;
  public content!: string;
  public type!: 'system' | 'marketing' | 'reminder' | 'alert';
  public targetType!: 'all' | 'member' | 'staff' | 'role';
  public targetId!: number;
  public senderId!: number;
  public isRead!: boolean;
  public readTime!: Date;
  public sendTime!: Date;
  public status!: 'draft' | 'scheduled' | 'sent' | 'cancelled';
  public createdAt!: Date;
  public updatedAt!: Date;

  // Association methods
  public getSender!: () => Promise<any>;
}

Notification.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    type: {
      type: DataTypes.ENUM('system', 'marketing', 'reminder', 'alert'),
      allowNull: false,
      defaultValue: 'system',
    },
    targetType: {
      type: DataTypes.ENUM('all', 'member', 'staff', 'role'),
      allowNull: false,
      defaultValue: 'all',
    },
    targetId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'target_id',
    },
    senderId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'sender_id',
      references: {
        model: 'admin_users',
        key: 'id',
      },
    },
    isRead: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_read',
    },
    readTime: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'read_time',
    },
    sendTime: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'send_time',
    },
    status: {
      type: DataTypes.ENUM('draft', 'scheduled', 'sent', 'cancelled'),
      allowNull: false,
      defaultValue: 'draft',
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
    modelName: 'Notification',
    tableName: 'notifications',
    timestamps: true,
    underscored: true,
  }
);

export default Notification;