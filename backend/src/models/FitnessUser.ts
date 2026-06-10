import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface UserAttributes {
  id: string;
  phone: string;
  password_hash: string;
  name: string;
  role: 'user' | 'monitor' | 'admin';
  level?: number;
  xp?: number;
  coins?: number;
  reputation?: number;
  credit_score?: number;
  skill_points?: number;
  skills?: any;
  achievements?: any;
  login_days?: number;
  consecutive_failures?: number;
  comeback_count?: number;
  created_at?: Date;
  last_login?: Date;
}

export interface UserCreationAttributes extends Optional<UserAttributes, 'id'> {}

export class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: string;
  public phone!: string;
  public password_hash!: string;
  public name!: string;
  public role!: 'user' | 'monitor' | 'admin';
  public level?: number;
  public xp?: number;
  public coins?: number;
  public reputation?: number;
  public credit_score?: number;
  public skill_points?: number;
  public skills?: any;
  public achievements?: any;
  public login_days?: number;
  public consecutive_failures?: number;
  public comeback_count?: number;
  public created_at?: Date;
  public last_login?: Date;

  // Add toJSON method to exclude password_hash from JSON output
  public toJSON() {
    const values = Object.assign({}, this.get());
    delete (values as any).password_hash;
    return values;
  }
}

User.init(
  {
    id: {
      type: DataTypes.STRING(32),
      primaryKey: true,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
      },
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    role: {
      type: DataTypes.ENUM('user', 'monitor', 'admin'),
      allowNull: false,
      defaultValue: 'user',
    },
    level: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 1,
    },
    xp: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
    },
    coins: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
    },
    reputation: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
    },
    credit_score: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 100,
    },
    skill_points: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
    },
    skills: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    achievements: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    login_days: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
    },
    consecutive_failures: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
    },
    comeback_count: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'created_at',
    },
    last_login: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'last_login',
    },
  },
  {
    sequelize,
    modelName: 'FitnessUser',
    tableName: 'fitness_users',
    timestamps: false,
    underscored: true,
  }
);

export default User;
