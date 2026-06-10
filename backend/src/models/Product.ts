import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface ProductAttributes {
  id: string;
  name: string;
  description?: string;
  price: number;
  category?: string;
  icon?: string;
  stock?: number;
  redeemInfo?: string;
  isActive?: boolean;
  createdAt?: Date;
}

export interface ProductCreationAttributes
  extends Optional<ProductAttributes, 'id' | 'createdAt'> {}

export class Product
  extends Model<ProductAttributes, ProductCreationAttributes>
  implements ProductAttributes
{
  public id!: string;
  public name!: string;
  public description?: string;
  public price!: number;
  public category?: string;
  public icon?: string;
  public stock?: number;
  public redeemInfo?: string;
  public isActive?: boolean;
  public createdAt?: Date;
}

Product.init(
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
    price: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 0,
      },
    },
    category: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    icon: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    stock: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 0,
      },
    },
    redeemInfo: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'redeem_info',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      field: 'is_active',
      defaultValue: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'created_at',
    },
  },
  {
    sequelize,
    modelName: 'Product',
    tableName: 'products',
    timestamps: false,
    underscored: true,
  }
);

export default Product;
