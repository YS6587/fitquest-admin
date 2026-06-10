import { DataTypes, Model, Optional, BelongsToGetAssociationMixin } from 'sequelize';
import bcrypt from 'bcrypt';
import { sequelize } from '../config/database.js';
import { Role } from './Role.js';

export interface UserAttributes {
  id: number;
  username: string;
  passwordHash: string;
  roleId: number;
  staffId?: number | null;
  wechatOpenId?: string | null;
  wechatUnionId?: string | null;
  lastLoginAt?: Date;
  loginAttempts: number;
  lockUntil?: Date | null;
  status: 'active' | 'locked';
  createdAt: Date;
  updatedAt: Date;
}

export interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: number;
  public username!: string;
  public passwordHash!: string;
  public roleId!: number;
  public staffId!: number | null;
  public wechatOpenId!: string | null;
  public wechatUnionId!: string | null;
  public lastLoginAt!: Date;
  public loginAttempts!: number;
  public lockUntil!: Date | null;
  public status!: 'active' | 'locked';
  public createdAt!: Date;
  public updatedAt!: Date;

  // Association mixins
  public getRole!: BelongsToGetAssociationMixin<Role>;

  // Instance methods
  public async validatePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.passwordHash);
  }

  // Check if account is locked
  public isLocked(): boolean {
    if (!this.lockUntil) return false;
    return this.lockUntil > new Date();
  }

  // Reset login attempts (on successful login)
  public async resetLoginAttempts(): Promise<void> {
    await this.update({
      loginAttempts: 0,
      lockUntil: null as any,
    });
  }

  // Increment login attempts (on failed login)
  public async incrementLoginAttempts(): Promise<void> {
    const MAX_ATTEMPTS = 5;
    const LOCK_TIME = 30 * 60 * 1000; // 30 minutes

    let newAttempts = this.loginAttempts + 1;
    let newLockUntil = this.lockUntil;

    if (newAttempts >= MAX_ATTEMPTS) {
      newLockUntil = new Date(Date.now() + LOCK_TIME);
    }

    await this.update({
      loginAttempts: newAttempts,
      lockUntil: newLockUntil as any,
    });
  }
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    passwordHash: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'password_hash',
    },
    roleId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'role_id',
      references: {
        model: 'roles',
        key: 'id',
      },
    },
    staffId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'staff_id',
    },
    wechatOpenId: {
      type: DataTypes.STRING(128),
      allowNull: true,
      unique: true,
      field: 'wechat_open_id',
    },
    wechatUnionId: {
      type: DataTypes.STRING(128),
      allowNull: true,
      field: 'wechat_union_id',
    },
    lastLoginAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'last_login_at',
    },
    loginAttempts: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'login_attempts',
    },
    lockUntil: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'lock_until',
    },
    status: {
      type: DataTypes.ENUM('active', 'locked'),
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
    modelName: 'User',
    tableName: 'admin_users',
    timestamps: true,
    underscored: true,
  }
);

export default User;
