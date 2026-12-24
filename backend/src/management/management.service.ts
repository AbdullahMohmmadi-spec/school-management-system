import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { RecordStatus, UserRoleName, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSchoolDto } from './dto/create-school.dto';
import { CreateSchoolManagerDto } from './dto/create-school-manager.dto';

@Injectable()
export class ManagementService {
  constructor(private readonly prisma: PrismaService) {}

  listPlans() {
    return this.prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      select: { id: true, name: true, description: true, features: true },
      orderBy: { name: 'asc' },
    });
  }

  async getSchoolSummary(schoolId?: string | null) {
    if (!schoolId) throw new ForbiddenException('This account is not linked to a school.');
    const school = await this.prisma.school.findUnique({
      where: { id: schoolId },
      select: { id: true, name: true, slug: true, province: true, district: true, status: true, plan: { select: { name: true } } },
    });
    if (!school) throw new NotFoundException('School not found.');

    const [students, teachers, classes] = await Promise.all([
      this.prisma.student.count({ where: { schoolId, status: RecordStatus.ACTIVE } }),
      this.prisma.teacher.count({ where: { schoolId, status: RecordStatus.ACTIVE } }),
      this.prisma.schoolClass.count({ where: { schoolId, status: RecordStatus.ACTIVE } }),
    ]);
    return { school, counts: { students, teachers, classes } };
  }

  async createSchool(dto: CreateSchoolDto, actorId: string) {
    try {
      return await this.prisma.$transaction(async (transaction) => {
        if (dto.planId) {
          const plan = await transaction.subscriptionPlan.findFirst({ where: { id: dto.planId, isActive: true }, select: { id: true } });
          if (!plan) throw new NotFoundException('Selected subscription plan was not found or is inactive.');
        }
        const school = await transaction.school.create({
          data: {
            name: dto.name.trim(), slug: dto.slug.trim().toLowerCase(), address: dto.address, province: dto.province,
            district: dto.district, phone: dto.phone, email: dto.email, responsibleName: dto.responsibleName, planId: dto.planId,
          },
        });
        await transaction.auditLog.create({
          data: {
            schoolId: school.id,
            actorId,
            action: 'SCHOOL_CREATED',
            entity: 'School',
            entityId: school.id,
            afterData: {
              id: school.id,
              name: school.name,
              slug: school.slug,
              address: school.address,
              province: school.province,
              district: school.district,
              phone: school.phone,
              email: school.email,
              responsibleName: school.responsibleName,
              planId: school.planId,
            },
          },
        });
        return school;
      });
    } catch (error) {
      if ((error as { code?: string }).code === 'P2002') throw new ConflictException('A school with this slug already exists.');
      throw error;
    }
  }

  async createSchoolManager(schoolId: string, dto: CreateSchoolManagerDto, actorId: string) {
    const school = await this.prisma.school.findUnique({ where: { id: schoolId } });
    if (!school) throw new NotFoundException('School not found.');
    if (school.status !== 'ACTIVE') throw new ConflictException('A manager cannot be created for an inactive school.');

    const managerRole = await this.prisma.role.findFirst({ where: { schoolId: null, name: UserRoleName.SCHOOL_MANAGER } });
    if (!managerRole) throw new NotFoundException('School Manager role is not seeded.');
    const passwordHash = await bcrypt.hash(dto.password, 12);

    try {
      const user = await this.prisma.$transaction(async (transaction) => {
        const created = await transaction.user.create({ data: { schoolId, username: dto.username.trim(), email: dto.email, phone: dto.phone, passwordHash, status: UserStatus.ACTIVE } });
        await transaction.userRole.create({ data: { userId: created.id, roleId: managerRole.id, assignedBy: actorId } });
        await transaction.auditLog.create({ data: { schoolId, actorId, action: 'SCHOOL_MANAGER_CREATED', entity: 'User', entityId: created.id, afterData: { username: created.username, role: UserRoleName.SCHOOL_MANAGER } } });
        return created;
      });
      return { id: user.id, username: user.username, email: user.email, schoolId, role: UserRoleName.SCHOOL_MANAGER };
    } catch (error) {
      if ((error as { code?: string }).code === 'P2002') throw new ConflictException('Username or email already exists.');
      throw error;
    }
  }
}
