import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface CourseTypeAttributes {
  id: number;
  name: string;
  durationMinutes: number;
  maxParticipants: number;
  description?: string;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

export interface CourseTypeCreationAttributes
  extends Optional<CourseTypeAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class CourseType
  extends Model<CourseTypeAttributes, CourseTypeCreationAttributes>
  implements CourseTypeAttributes
{
  public id!: number;
  public name!: string;
  public durationMinutes!: number;
  public maxParticipants!: number;
  public description?: string;
  public status!: 'active' | 'inactive';
  public createdAt!: Date;
  public updatedAt!: Date;

  // Association methods
  public getCourses!: () => Promise<any[]>;
}

CourseType.init(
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
    durationMinutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'duration_minutes',
      validate: {
        min: 1,
      },
    },
    maxParticipants: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'max_participants',
      validate: {
        min: 1,
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      allowNull: false,
      defaultValue: 'active',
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
    modelName: 'CourseType',
    tableName: 'course_types',
    timestamps: true,
    underscored: true,
  }
);

export default CourseType;
