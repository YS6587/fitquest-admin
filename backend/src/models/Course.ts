import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface CourseAttributes {
  id: number;
  courseTypeId: number;
  coachId: number;
  startTime: Date;
  endTime: Date;
  currentParticipants: number;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

export interface CourseCreationAttributes
  extends Optional<CourseAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class Course
  extends Model<CourseAttributes, CourseCreationAttributes>
  implements CourseAttributes
{
  public id!: number;
  public courseTypeId!: number;
  public coachId!: number;
  public startTime!: Date;
  public endTime!: Date;
  public currentParticipants!: number;
  public status!: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  public createdAt!: Date;
  public updatedAt!: Date;

  // Association methods
  public getCourseType!: () => Promise<any>;
  public getCoach!: () => Promise<any>;
  public getBookings!: () => Promise<any[]>;
}

Course.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    courseTypeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'course_type_id',
      references: {
        model: 'course_types',
        key: 'id',
      },
    },
    coachId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'coach_id',
      references: {
        model: 'staff',
        key: 'id',
      },
    },
    startTime: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'start_time',
    },
    endTime: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'end_time',
    },
    currentParticipants: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'current_participants',
    },
    status: {
      type: DataTypes.ENUM('scheduled', 'ongoing', 'completed', 'cancelled'),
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
    modelName: 'Course',
    tableName: 'courses',
    timestamps: true,
    underscored: true,
  }
);

export default Course;
