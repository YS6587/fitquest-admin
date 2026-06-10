import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';
import { Member } from './Member.js';

export interface IncomeRecordAttributes {
  id: number;
  memberId: number | null;
  amount: number;
  paymentMethod: string | null;
  description: string | null;
  category: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IncomeRecordCreationAttributes
  extends Optional<IncomeRecordAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class IncomeRecord
  extends Model<IncomeRecordAttributes, IncomeRecordCreationAttributes>
  implements IncomeRecordAttributes
{
  public id!: number;
  public memberId!: number | null;
  public amount!: number;
  public paymentMethod!: string | null;
  public description!: string | null;
  public category!: string | null;
  public createdAt!: Date;
  public updatedAt!: Date;

  // Association methods
  public getMember!: () => Promise<Member | null>;
}

IncomeRecord.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    memberId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'member_id',
      references: {
        model: 'gym_members',
        key: 'id',
      },
      onDelete: 'SET NULL',
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0.01,
      },
    },
    paymentMethod: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'payment_method',
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: true,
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
    modelName: 'IncomeRecord',
    tableName: 'income_records',
    timestamps: true,
    underscored: true,
  }
);

export default IncomeRecord;
