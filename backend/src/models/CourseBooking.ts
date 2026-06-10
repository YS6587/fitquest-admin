import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface CourseBookingAttributes {
  id: number;
  courseId: number;
  memberId: number;
  bookingTime: Date;
  status: 'booked' | 'cancelled' | 'attended';
  checkinTime?: Date;
  createdAt: Date;
}

export interface CourseBookingCreationAttributes
  extends Optional<CourseBookingAttributes, 'id' | 'createdAt'> {}

export class CourseBooking
  extends Model<CourseBookingAttributes, CourseBookingCreationAttributes>
  implements CourseBookingAttributes
{
  public id!: number;
  public courseId!: number;
  public memberId!: number;
  public bookingTime!: Date;
  public status!: 'booked' | 'cancelled' | 'attended';
  public checkinTime?: Date;
  public createdAt!: Date;

  // Association methods
  public getCourse!: () => Promise<any>;
  public getMember!: () => Promise<any>;
}

CourseBooking.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    courseId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'course_id',
      references: {
        model: 'courses',
        key: 'id',
      },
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
    bookingTime: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'booking_time',
    },
    status: {
      type: DataTypes.ENUM('booked', 'cancelled', 'attended'),
      allowNull: false,
      defaultValue: 'booked',
    },
    checkinTime: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'checkin_time',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'created_at',
    },
  },
  {
    sequelize,
    modelName: 'CourseBooking',
    tableName: 'course_bookings',
    timestamps: false,
    underscored: true,
  }
);

export default CourseBooking;
