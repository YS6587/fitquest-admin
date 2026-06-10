import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';
import { Member } from './Member.js';

export interface CheckinAttributes {
  id: number;
  memberId: number;
  checkinTime: Date;
  checkinType: 'face' | 'qrcode' | 'manual';
  notes?: string;
  createdAt: Date;
}

export interface CheckinCreationAttributes
  extends Optional<CheckinAttributes, 'id' | 'createdAt'> {}

export class Checkin
  extends Model<CheckinAttributes, CheckinCreationAttributes>
  implements CheckinAttributes
{
  public id!: number;
  public memberId!: number;
  public checkinTime!: Date;
  public checkinType!: 'face' | 'qrcode' | 'manual';
  public notes?: string;
  public createdAt!: Date;

  // Association methods
  public getMember!: () => Promise<Member>;
}

Checkin.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    memberId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'member_id',
      references: {
        model: 'gym_members',
        key: 'id',
      },
    },
    checkinTime: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'checkin_time',
    },
    checkinType: {
      type: DataTypes.ENUM('face', 'qrcode', 'manual'),
      allowNull: false,
      defaultValue: 'manual',
      field: 'checkin_type',
    },
    notes: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'created_at',
    },
  },
  {
    sequelize,
    modelName: 'Checkin',
    tableName: 'checkins',
    timestamps: false,
    underscored: true,
  }
);

export default Checkin;
