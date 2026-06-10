import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';
import { MemberCardType } from './MemberCardType.js';
import { Transaction } from './Transaction.js';

export interface MemberAttributes {
  id: number;
  name: string;
  phone: string;
  gender?: 'male' | 'female' | 'other';
  birthday?: Date;
  address?: string;
  memberCardTypeId?: number;
  cardExpireDate?: Date;
  status: 'active' | 'expired' | 'frozen';
  createdAt: Date;
  updatedAt: Date;
}

export interface MemberCreationAttributes
  extends Optional<MemberAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class Member
  extends Model<MemberAttributes, MemberCreationAttributes>
  implements MemberAttributes
{
  public id!: number;
  public name!: string;
  public phone!: string;
  public gender?: 'male' | 'female' | 'other';
  public birthday?: Date;
  public address?: string;
  public memberCardTypeId?: number;
  public cardExpireDate?: Date;
  public status!: 'active' | 'expired' | 'frozen';
  public createdAt!: Date;
  public updatedAt!: Date;

  // Association methods
  public getMemberCardType!: () => Promise<MemberCardType>;
  public getTransactions!: () => Promise<Transaction[]>;
}

Member.init(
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
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    gender: {
      type: DataTypes.ENUM('male', 'female', 'other'),
      allowNull: true,
    },
    birthday: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    address: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    memberCardTypeId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'member_card_type_id',
      references: {
        model: 'member_card_types',
        key: 'id',
      },
    },
    cardExpireDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'card_expire_date',
    },
    status: {
      type: DataTypes.ENUM('active', 'expired', 'frozen'),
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
    modelName: 'Member',
    tableName: 'gym_members',
    timestamps: true,
    underscored: true,
  }
);

export default Member;
