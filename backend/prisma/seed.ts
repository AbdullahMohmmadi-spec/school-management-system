import { PrismaClient, UserRoleName, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const roleDisplayNames: Record<UserRoleName, string> = {
  SUPER_ADMIN: 'Super Administrator',
  SCHOOL_MANAGER: 'School Manager',
  HEAD_TEACHER: 'Head Teacher',
  EXECUTIVE_MANAGER: 'Executive Manager',
  ACADEMIC_MANAGER: 'Academic Manager',
  TEACHER: 'Teacher',
  STUDENT: 'Student',
  PARENT: 'Parent',
  LIBRARIAN: 'Librarian',
  FINANCE_OFFICER: 'Finance Officer',
};

const permissionCatalog = [
  ['schools.create', 'Create schools'],
  ['schools.update', 'Update school settings'],
  ['schools.activate', 'Activate or deactivate schools'],
  ['users.create', 'Create user accounts'],
  ['users.update', 'Update user accounts'],
  ['users.assign_roles', 'Assign user roles'],
  ['students.manage', 'Manage students'],
  ['teachers.manage', 'Manage teachers'],
  ['classes.manage', 'Manage classes and subjects'],
  ['attendance.manage', 'Manage attendance'],
  ['grades.manage', 'Enter and update grades'],
  ['grades.approve', 'Approve grades'],
  ['homework.manage', 'Manage homework'],
  ['finance.manage', 'Manage finance records'],
  ['library.manage', 'Manage library records'],
  ['transport.manage', 'Manage transport records'],
  ['reports.view', 'View reports'],
  ['notifications.manage', 'Manage notifications'],
  ['settings.manage', 'Manage system settings'],
  ['audit.view', 'View audit history'],
] as const;

const allPermissionKeys = permissionCatalog.map(([key]) => key);
const rolePermissionKeys: Record<UserRoleName, string[]> = {
  SUPER_ADMIN: allPermissionKeys,
  SCHOOL_MANAGER: ['users.create', 'users.update', 'users.assign_roles', 'students.manage', 'teachers.manage', 'classes.manage', 'attendance.manage', 'grades.manage', 'reports.view', 'notifications.manage'],
  HEAD_TEACHER: ['attendance.manage', 'grades.manage', 'grades.approve', 'classes.manage', 'reports.view', 'notifications.manage'],
  EXECUTIVE_MANAGER: ['users.update', 'attendance.manage', 'notifications.manage', 'reports.view'],
  ACADEMIC_MANAGER: ['attendance.manage', 'grades.approve', 'classes.manage', 'reports.view', 'notifications.manage'],
  TEACHER: ['attendance.manage', 'grades.manage', 'homework.manage', 'reports.view', 'notifications.manage'],
  STUDENT: ['reports.view', 'notifications.manage'],
  PARENT: ['reports.view', 'notifications.manage'],
  LIBRARIAN: ['library.manage', 'reports.view', 'notifications.manage'],
  FINANCE_OFFICER: ['finance.manage', 'reports.view', 'notifications.manage'],
};

const subscriptionPlans = [
  { name: 'Basic', description: 'Basic school plan', features: ['students', 'teachers', 'attendance', 'reports'] },
  { name: 'Standard', description: 'Standard school plan', features: ['students', 'teachers', 'attendance', 'grades', 'finance', 'reports'] },
  { name: 'Advanced', description: 'Advanced school plan', features: ['students', 'teachers', 'attendance', 'grades', 'finance', 'library', 'transport', 'reports'] },
];

async function main() {
  const username = process.env.SEED_ADMIN_USERNAME ?? 'superadmin';
  const email = process.env.SEED_ADMIN_EMAIL ?? 'admin@school.local';
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!password || password.length < 12) {
    throw new Error('Set SEED_ADMIN_PASSWORD to a password of at least 12 characters before seeding.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  for (const plan of subscriptionPlans) {
    await prisma.subscriptionPlan.upsert({
      where: { name: plan.name },
      update: { description: plan.description, features: plan.features, isActive: true },
      create: { name: plan.name, description: plan.description, features: plan.features },
    });
  }
  const permissions = new Map<string, string>();
  for (const [key, description] of permissionCatalog) {
    const permission = await prisma.permission.upsert({
      where: { key },
      update: { description },
      create: { key, description },
    });
    permissions.set(key, permission.id);
  }

  const roles = new Map<UserRoleName, string>();
  for (const name of Object.values(UserRoleName)) {
    const existingRole = await prisma.role.findFirst({ where: { schoolId: null, name } });
    const role = existingRole
      ? await prisma.role.update({ where: { id: existingRole.id }, data: { displayName: roleDisplayNames[name] } })
      : await prisma.role.create({ data: { name, displayName: roleDisplayNames[name] } });
    roles.set(name, role.id);
    for (const permissionKey of rolePermissionKeys[name]) {
      const permissionId = permissions.get(permissionKey);
      if (permissionId) {
        await prisma.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: role.id, permissionId } },
          update: {},
          create: { roleId: role.id, permissionId },
        });
      }
    }
  }

  const roleId = roles.get(UserRoleName.SUPER_ADMIN);
  if (!roleId) throw new Error('SUPER_ADMIN role was not created.');
  const user = await prisma.user.upsert({
    where: { username },
    update: { email, passwordHash, status: UserStatus.ACTIVE },
    create: {
      username,
      email,
      passwordHash,
      status: UserStatus.ACTIVE,
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: user.id, roleId } },
    update: {},
    create: { userId: user.id, roleId },
  });

  console.log(`Development administrator ready: ${username}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
