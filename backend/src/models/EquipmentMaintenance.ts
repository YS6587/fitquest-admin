import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';
import { Equipment } from './Equipment.js';

export interface EquipmentMaintenanceAttributes {
  id: number;
  equipmentId: number;
  maintenanceDate: Date;
  description: string;
  cost?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface EquipmentMaintenanceCreationAttributes
  extends Optional<EquipmentMaintenanceAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class EquipmentMaintenance
  extends Model<EquipmentMaintenanceAttributes, EquipmentMaintenanceCreationAttributes>
  implements EquipmentMaintenanceAttributes
{
  public id!: number;
  public equipmentId!: number;
  public maintenanceDate!: Date;
  public description!: string;
  public cost?: number;
  public createdAt!: Date;
  public updatedAt!: Date;

  // Association methods
  public getEquipment!: () => Promise<Equipment>;
}

EquipmentMaintenance.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    equipmentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'equipment_id',
      references: {
        model: 'equipment',
        key: 'id',
      },
    },
    maintenanceDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'maintenance_date',
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    cost: {
      type: DataTypes.DECIMAL(10, 2),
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
    modelName: 'EquipmentMaintenance',
    tableName: 'equipment_maintenance',
    timestamps: true,
    underscored: true,
  }
);

export default EquipmentMaintenance;
