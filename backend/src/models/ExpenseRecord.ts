import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface ExpenseRecordAttributes {
  id: number;
  amount: number;
  paymentMethod: string | null;
  description: string | null;
  category: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ExpenseRecordCreationAttributes
  extends Optional<ExpenseRecordAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class ExpenseRecord
  extends Model<ExpenseRecordAttributes, ExpenseRecordCreationAttributes>
  implements ExpenseRecordAttributes
{
  public id!: number;
  public amount!: number;
  public paymentMethod!: string | null;
  public description!: string | null;
  public category!: string | null;
  public createdAt!: Date;
  public updatedAt!: Date;
}

ExpenseRecord.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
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
    modelName: 'ExpenseRecord',
    tableName: 'expense_records',
    timestamps: true,
    underscored: true,
  }
);

export default ExpenseRecord;
