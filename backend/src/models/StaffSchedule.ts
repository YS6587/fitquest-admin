import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface StaffScheduleAttributes {
  id: number;
  staffId: number;
  workDate: Date;
  startTime: string;
  endTime: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

export interface StaffScheduleCreationAttributes
  extends Optional<StaffScheduleAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class StaffSchedule
  extends Model<StaffScheduleAttributes, StaffScheduleCreationAttributes>
  implements StaffScheduleAttributes
{
  public id!: number;
  public staffId!: number;
  public workDate!: Date;
  public startTime!: string;
  public endTime!: string;
  public status!: 'scheduled' | 'completed' | 'cancelled';
  public createdAt!: Date;
  public updatedAt!: Date;

  // Association methods
  public getStaff!: () => Promise<any>;
}

StaffSchedule.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    staffId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'staff_id',
      references: {
        model: 'staff',
        key: 'id',
      },
    },
    workDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'work_date',
    },
    startTime: {
      type: DataTypes.TIME,
      allowNull: false,
      field: 'start_time',
    },
    endTime: {
      type: DataTypes.TIME,
      allowNull: false,
      field: 'end_time',
    },
    status: {
      type: DataTypes.ENUM('scheduled', 'completed', 'cancelled'),
      allowNull: false,
      defaultValue: 'scheduled',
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
    modelName: 'StaffSchedule',
    tableName: 'staff_schedules',
    timestamps: true,
    underscored: true,
  }
);

export default StaffSchedule;
