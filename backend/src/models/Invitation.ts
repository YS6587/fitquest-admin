import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface InvitationAttributes {
  id: string;
  userId?: string;
  customerPhone?: string;
  customerName?: string;
  status: 'pending' | 'confirmed' | 'arrived' | 'rejected' | 'expired';
  createdAt?: Date;
  confirmedAt?: Date;
}

export interface InvitationCreationAttributes
  extends Optional<InvitationAttributes, 'id' | 'createdAt' | 'confirmedAt'> {}

export class Invitation
  extends Model<InvitationAttributes, InvitationCreationAttributes>
  implements InvitationAttributes
{
  public id!: string;
  public userId?: string;
  public customerPhone?: string;
  public customerName?: string;
  public status!: 'pending' | 'confirmed' | 'arrived' | 'rejected' | 'expired';
  public createdAt?: Date;
  public confirmedAt?: Date;
}

Invitation.init(
  {
    id: {
      type: DataTypes.STRING(32),
      primaryKey: true,
    },
    userId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'user_id',
    },
    customerPhone: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'customer_phone',
    },
    customerName: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'customer_name',
    },
    status: {
      type: DataTypes.ENUM('pending', 'confirmed', 'arrived', 'rejected', 'expired'),
      allowNull: true,
      defaultValue: 'pending',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'created_at',
    },
    confirmedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'confirmed_at',
    },
  },
  {
    sequelize,
    modelName: 'Invitation',
    tableName: 'invitations',
    timestamps: false,
    underscored: true,
  }
);

export default Invitation;
