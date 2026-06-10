import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface TransactionAttributes {
  id: number;
  memberId: number;
  type: 'income' | 'expense';
  amount: number;
  paymentMethod?: string;
  description?: string;
  createdAt: Date;
}

export interface TransactionCreationAttributes
  extends Optional<TransactionAttributes, 'id' | 'createdAt'> {}

export class Transaction
  extends Model<TransactionAttributes, TransactionCreationAttributes>
  implements TransactionAttributes
{
  public id!: number;
  public memberId!: number;
  public type!: 'income' | 'expense';
  public amount!: number;
  public paymentMethod?: string;
  public description?: string;
  public createdAt!: Date;

  // Association methods
  public getMember!: () => Promise<any>;
}

Transaction.init(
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
    },
    type: {
      type: DataTypes.ENUM('income', 'expense'),
      allowNull: false,
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0,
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
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'created_at',
    },
  },
  {
    sequelize,
    modelName: 'Transaction',
    tableName: 'transactions',
    timestamps: false,
    underscored: true,
  }
);

export default Transaction;
