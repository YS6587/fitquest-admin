import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface TeamAttributes {
  id: string;
  name: string;
  description?: string;
  trainerId?: string;
  trainerName?: string;
  members?: string; // JSON string array of member IDs
  maxMembers?: number;
  status: 'active' | 'inactive';
  totalWorkouts?: number;
  totalXp?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TeamCreationAttributes
  extends Optional<TeamAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class Team
  extends Model<TeamAttributes, TeamCreationAttributes>
  implements TeamAttributes
{
  public id!: string;
  public name!: string;
  public description?: string;
  public trainerId?: string;
  public trainerName?: string;
  public members?: string;
  public maxMembers?: number;
  public status!: 'active' | 'inactive';
  public totalWorkouts?: number;
  public totalXp?: number;
  public createdAt!: Date;
  public updatedAt!: Date;
}

Team.init(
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
    trainerId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'trainer_id',
    },
    trainerName: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'trainer_name',
    },
    members: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    maxMembers: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'max_members',
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      allowNull: false,
      defaultValue: 'active',
    },
    totalWorkouts: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'total_workouts',
    },
    totalXp: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'total_xp',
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
    modelName: 'Team',
    tableName: 'teams',
    timestamps: true,
    underscored: true,
  }
);

export default Team;
