import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface MemberTagAttributes {
  id: number;
  name: string;
  color: string;
  description?: string;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

export interface MemberTagCreationAttributes
  extends Optional<MemberTagAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class MemberTag
  extends Model<MemberTagAttributes, MemberTagCreationAttributes>
  implements MemberTagAttributes
{
  public id!: number;
  public name!: string;
  public color!: string;
  public description!: string;
  public status!: 'active' | 'inactive';
  public createdAt!: Date;
  public updatedAt!: Date;
}

MemberTag.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    color: {
      type: DataTypes.STRING(7),
      allowNull: false,
      defaultValue: '#409EFF',
      validate: {
        is: /^#[0-9A-F]{6}$/i,
      },
    },
    description: {
      type: DataTypes.STRING(255),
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
    modelName: 'MemberTag',
    tableName: 'member_tags',
    timestamps: true,
    underscored: true,
  }
);

export default MemberTag;
