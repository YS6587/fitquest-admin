import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface MemberCardTypeAttributes {
  id: number;
  name: string;
  durationDays: number;
  price: number;
  description?: string;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

export interface MemberCardTypeCreationAttributes
  extends Optional<MemberCardTypeAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class MemberCardType
  extends Model<MemberCardTypeAttributes, MemberCardTypeCreationAttributes>
  implements MemberCardTypeAttributes
{
  public id!: number;
  public name!: string;
  public durationDays!: number;
  public price!: number;
  public description?: string;
  public status!: 'active' | 'inactive';
  public createdAt!: Date;
  public updatedAt!: Date;

  // Association methods
  public getMembers!: () => Promise<any[]>;
}

MemberCardType.init(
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
    durationDays: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'duration_days',
      validate: {
        min: 1,
      },
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0,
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
    modelName: 'MemberCardType',
    tableName: 'member_card_types',
    timestamps: true,
    underscored: true,
  }
);

export default MemberCardType;
