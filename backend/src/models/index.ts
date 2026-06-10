import User from './User.js';
import Role from './Role.js';
import Permission from './Permission.js';
import RolePermission from './RolePermission.js';
import Member from './Member.js';
import MemberCardType from './MemberCardType.js';
import Transaction from './Transaction.js';
import CourseType from './CourseType.js';
import Course from './Course.js';
import CourseBooking from './CourseBooking.js';
import Staff from './Staff.js';
import StaffSchedule from './StaffSchedule.js';
import Checkin from './Checkin.js';
import Equipment from './Equipment.js';
import EquipmentMaintenance from './EquipmentMaintenance.js';
import IncomeRecord from './IncomeRecord.js';
import ExpenseRecord from './ExpenseRecord.js';
import Invitation from './Invitation.js';
import MemberTag from './MemberTag.js';
import MemberTagRelation from './MemberTagRelation.js';
import Notification from './Notification.js';
import GymSetting from './GymSetting.js';
// Define associations

// User <-> Role (many-to-one)
User.belongsTo(Role, {
  foreignKey: 'role_id',
  as: 'role',
});
Role.hasMany(User, {
  foreignKey: 'role_id',
  as: 'users',
});

// Role <-> Permission (many-to-many through RolePermission)
Role.belongsToMany(Permission, {
  through: RolePermission,
  foreignKey: 'role_id',
  otherKey: 'permission_id',
  as: 'permissions',
});
Permission.belongsToMany(Role, {
  through: RolePermission,
  foreignKey: 'permission_id',
  otherKey: 'role_id',
  as: 'roles',
});

// Member <-> MemberCardType (many-to-one)
Member.belongsTo(MemberCardType, {
  foreignKey: 'member_card_type_id',
  as: 'memberCardType',
});
MemberCardType.hasMany(Member, {
  foreignKey: 'member_card_type_id',
  as: 'members',
});

// Member <-> Transaction (one-to-many)
Member.hasMany(Transaction, {
  foreignKey: 'member_id',
  as: 'transactions',
});
Transaction.belongsTo(Member, {
  foreignKey: 'member_id',
  as: 'member',
});

// CourseType <-> Course (one-to-many)
CourseType.hasMany(Course, {
  foreignKey: 'course_type_id',
  as: 'courses',
});
Course.belongsTo(CourseType, {
  foreignKey: 'course_type_id',
  as: 'courseType',
});

// Course <-> Staff/Coach (many-to-one) - Course belongs to Staff (coach)
Course.belongsTo(Staff, {
  foreignKey: 'coach_id',
  as: 'coach',
});

// Course <-> CourseBooking (one-to-many)
Course.hasMany(CourseBooking, {
  foreignKey: 'course_id',
  as: 'bookings',
});
CourseBooking.belongsTo(Course, {
  foreignKey: 'course_id',
  as: 'course',
});

// CourseBooking <-> Member (many-to-one)
CourseBooking.belongsTo(Member, {
  foreignKey: 'member_id',
  as: 'member',
});
Member.hasMany(CourseBooking, {
  foreignKey: 'member_id',
  as: 'bookings',
});

// IncomeRecord <-> Member (many-to-one)
IncomeRecord.belongsTo(Member, {
  foreignKey: 'member_id',
  as: 'member',
});
Member.hasMany(IncomeRecord, {
  foreignKey: 'member_id',
  as: 'incomeRecords',
});

// Staff <-> User (many-to-one) - Staff belongs to User (for login)
Staff.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

// Staff <-> StaffSchedule (one-to-many)
Staff.hasMany(StaffSchedule, {
  foreignKey: 'staff_id',
  as: 'schedules',
});
StaffSchedule.belongsTo(Staff, {
  foreignKey: 'staff_id',
  as: 'staff',
});

// Checkin <-> Member (many-to-one)
Checkin.belongsTo(Member, {
  foreignKey: 'member_id',
  as: 'member',
});
Member.hasMany(Checkin, {
  foreignKey: 'member_id',
  as: 'checkins',
});

// Member <-> MemberTag (many-to-many through MemberTagRelation)
Member.belongsToMany(MemberTag, {
  through: MemberTagRelation,
  foreignKey: 'member_id',
  otherKey: 'tag_id',
  as: 'tags',
});
MemberTag.belongsToMany(Member, {
  through: MemberTagRelation,
  foreignKey: 'tag_id',
  otherKey: 'member_id',
  as: 'members',
});

// Equipment <-> EquipmentMaintenance (one-to-many)
Equipment.hasMany(EquipmentMaintenance, {
  foreignKey: 'equipment_id',
  as: 'maintenanceRecords',
});
EquipmentMaintenance.belongsTo(Equipment, {
  foreignKey: 'equipment_id',
  as: 'equipment',
});

// Export all models
export {
  User,
  Role,
  Permission,
  RolePermission,
  Member,
  MemberCardType,
  Transaction,
  CourseType,
  Course,
  CourseBooking,
  Staff,
  StaffSchedule,
  Checkin,
  Equipment,
  EquipmentMaintenance,
  IncomeRecord,
  ExpenseRecord,
  Invitation,
  MemberTag,
  MemberTagRelation,
  Notification,
  GymSetting,
};

// Export default object with all models (for compatibility)
export default {
  User,
  Role,
  Permission,
  RolePermission,
  Member,
  MemberCardType,
  Transaction,
  CourseType,
  Course,
  CourseBooking,
  Staff,
  StaffSchedule,
  Checkin,
  Equipment,
  EquipmentMaintenance,
  IncomeRecord,
  ExpenseRecord,
  Invitation,
  MemberTag,
  MemberTagRelation,
  Notification,
  GymSetting,
};
