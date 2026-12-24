import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { UserRoleName } from '@prisma/client';
import { Permissions, Roles } from '../auth/decorators/access.decorator';
import { AuthenticatedRequest } from '../auth/auth.types';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { CreateSchoolDto } from './dto/create-school.dto';
import { CreateSchoolManagerDto } from './dto/create-school-manager.dto';
import { ManagementService } from './management.service';

@Controller('management')
@UseGuards(AccessTokenGuard, PermissionGuard)
export class ManagementController {
  constructor(private readonly management: ManagementService) {}

  @Get('plans')
  @Roles(UserRoleName.SUPER_ADMIN)
  @Permissions('schools.create')
  listPlans() {
    return this.management.listPlans();
  }

  @Get('my-school/summary')
  @Roles(UserRoleName.SCHOOL_MANAGER)
  @Permissions('reports.view')
  getMySchoolSummary(@Req() request: AuthenticatedRequest) {
    return this.management.getSchoolSummary(request.user.schoolId);
  }

  @Post('schools')
  @Roles(UserRoleName.SUPER_ADMIN)
  @Permissions('schools.create')
  createSchool(@Body() dto: CreateSchoolDto, @Req() request: AuthenticatedRequest) {
    return this.management.createSchool(dto, request.user.sub);
  }

  @Post('schools/:schoolId/managers')
  @Roles(UserRoleName.SUPER_ADMIN)
  @Permissions('users.create')
  createSchoolManager(@Param('schoolId') schoolId: string, @Body() dto: CreateSchoolManagerDto, @Req() request: AuthenticatedRequest) {
    return this.management.createSchoolManager(schoolId, dto, request.user.sub);
  }
}
