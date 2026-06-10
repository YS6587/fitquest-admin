import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface MemberTagRelationAttributes {
  id: number;
  memberId: number;
  tagId: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface MemberTagRelationCreationAttributes
  extends Optional<MemberTagRelationAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class MemberTagRelation
  extends Model<MemberTagRelationAttributes, MemberTagRelationCreationAttributes>
  implements MemberTagRelationAttributes
{
  public id!: number;
  public memberId!: number;
  public tagId!: number;
  public createdAt!: Date;
  public updatedAt!: Date;
}

MemberTagRelation.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    memberId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'member_id',
      references: {
        model: 'gym_members',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    tagId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'tag_id',
      references: {
        model: 'member_tags',
        key: 'id',
      },
      onDelete: 'CASCADE',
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
    modelName: 'MemberTagRelation',
    tableName: 'member_tag_relations',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['member_id', 'tag_id'],
      },
    ],
  }
);

export default MemberTagRelation;
