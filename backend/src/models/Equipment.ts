import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';
import { EquipmentMaintenance } from './EquipmentMaintenance.js';

export interface EquipmentAttributes {
  id: number;
  name: string;
  type: string;
  serialNumber?: string;
  purchaseDate?: Date;
  status: 'active' | 'maintenance' | 'retired';
  location?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EquipmentCreationAttributes
  extends Optional<EquipmentAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class Equipment
  extends Model<EquipmentAttributes, EquipmentCreationAttributes>
  implements EquipmentAttributes
{
  public id!: number;
  public name!: string;
  public type!: string;
  public serialNumber?: string;
  public purchaseDate?: Date;
  public status!: 'active' | 'maintenance' | 'retired';
  public location?: string;
  public notes?: string;
  public createdAt!: Date;
  public updatedAt!: Date;

  // Association methods
  public getMaintenanceRecords!: () => Promise<EquipmentMaintenance[]>;
}

Equipment.init(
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
    type: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    serialNumber: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'serial_number',
    },
    purchaseDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'purchase_date',
    },
    status: {
      type: DataTypes.ENUM('active', 'maintenance', 'retired'),
      allowNull: false,
      defaultValue: 'active',
    },
    location: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    notes: {
      type: DataTypes.TEXT,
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
    modelName: 'Equipment',
    tableName: 'equipment',
    timestamps: true,
    underscored: true,
  }
);

export default Equipment;
